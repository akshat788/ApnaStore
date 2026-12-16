// @vitest-environment jsdom

import {
  describe,
  it,
  expect,
  vi,
  afterEach,
} from "vitest";

import { configureStore } from "@reduxjs/toolkit";

import authReducer, {
  setUser,
  logout,
} from "./authSlice";

import {
  saveUserProfilePicture,
  updateUserProfile,
} from "./authThunks";

import authService from "../../services/authService";

const OLD_PICTURE =
  "data:image/webp;base64,AAAA";

const NEW_PICTURE =
  "data:image/webp;base64,BBBB";

const user = {
  _id: "user-1",
  name: "Test Owner",
  role: "owner",
  profilePicture: OLD_PICTURE,
};

const createStore = () => {
  const store = configureStore({
    reducer: {
      auth: authReducer,
    },
  });

  store.dispatch(setUser(user));

  return store;
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Profile picture Redux management", () => {
  it("Sets picture loading while uploading", () => {
    const store = createStore();

    store.dispatch(
      saveUserProfilePicture.pending(
        "request-1",
        NEW_PICTURE
      )
    );

    expect(
      store.getState().auth.pictureLoading
    ).toBe(true);
  });

  it("Updates the picture after success", () => {
    const store = createStore();

    store.dispatch(
      saveUserProfilePicture.pending(
        "request-1",
        NEW_PICTURE
      )
    );

    store.dispatch(
      saveUserProfilePicture.fulfilled(
        {
          _id: user._id,
          profilePicture: NEW_PICTURE,
        },
        "request-1",
        NEW_PICTURE
      )
    );

    expect(
      store.getState().auth.user.profilePicture
    ).toBe(NEW_PICTURE);

    expect(
      store.getState().auth.user.name
    ).toBe(user.name);

    expect(
      store.getState().auth.pictureLoading
    ).toBe(false);
  });

  it("Removes the profile picture", () => {
    const store = createStore();

    store.dispatch(
      saveUserProfilePicture.pending(
        "request-1",
        null
      )
    );

    store.dispatch(
      saveUserProfilePicture.fulfilled(
        {
          _id: user._id,
          profilePicture: "",
        },
        "request-1",
        null
      )
    );

    expect(
      store.getState().auth.user.profilePicture
    ).toBe("");
  });

  it("Preserves the previous picture after failure", () => {
    const store = createStore();

    store.dispatch(
      saveUserProfilePicture.pending(
        "request-1",
        NEW_PICTURE
      )
    );

    store.dispatch(
      saveUserProfilePicture.rejected(
        new Error("Upload failed"),
        "request-1",
        NEW_PICTURE
      )
    );

    expect(
      store.getState().auth.user.profilePicture
    ).toBe(OLD_PICTURE);

    expect(
      store.getState().auth.pictureLoading
    ).toBe(false);
  });

  it("Ignores outdated requests", () => {
    const store = createStore();

    store.dispatch(
      saveUserProfilePicture.pending(
        "request-2",
        NEW_PICTURE
      )
    );

    store.dispatch(
      saveUserProfilePicture.fulfilled(
        {
          _id: user._id,
          profilePicture: NEW_PICTURE,
        },
        "request-1",
        NEW_PICTURE
      )
    );

    expect(
      store.getState().auth.user.profilePicture
    ).toBe(OLD_PICTURE);
  });

  it("Ignores picture responses after logout", () => {
    const store = createStore();

    store.dispatch(
      saveUserProfilePicture.pending(
        "request-1",
        NEW_PICTURE
      )
    );

    store.dispatch(logout());

    store.dispatch(
      saveUserProfilePicture.fulfilled(
        {
          _id: user._id,
          profilePicture: NEW_PICTURE,
        },
        "request-1",
        NEW_PICTURE
      )
    );

    expect(store.getState().auth.user).toBeNull();

    expect(
      store.getState().auth.pictureLoading
    ).toBe(false);
  });

  it("Rejects picture responses for another account", () => {
    const store = createStore();

    store.dispatch(
      saveUserProfilePicture.pending(
        "request-1",
        NEW_PICTURE
      )
    );

    store.dispatch(
      saveUserProfilePicture.fulfilled(
        {
          _id: "another-user",
          profilePicture: NEW_PICTURE,
        },
        "request-1",
        NEW_PICTURE
      )
    );

    expect(
      store.getState().auth.user.profilePicture
    ).toBe(OLD_PICTURE);
  });

  it("Preserves the picture during normal profile updates", () => {
    const store = createStore();

    store.dispatch(
      updateUserProfile.pending(
        "profile-1",
        { name: "Updated Name" }
      )
    );

    store.dispatch(
      updateUserProfile.fulfilled(
        {
          name: "Updated Name",
          profilePicture: "",
        },
        "profile-1",
        { name: "Updated Name" }
      )
    );

    expect(
      store.getState().auth.user.name
    ).toBe("Updated Name");

    expect(
      store.getState().auth.user.profilePicture
    ).toBe(OLD_PICTURE);
  });

  it("Calls the upload API", async () => {
    const store = createStore();

    const upload = vi
      .spyOn(authService, "updateProfilePicture")
      .mockResolvedValue({
        _id: user._id,
        profilePicture: NEW_PICTURE,
      });

    await store.dispatch(
      saveUserProfilePicture(NEW_PICTURE)
    ).unwrap();

    expect(upload).toHaveBeenCalledWith(NEW_PICTURE);

    expect(
      store.getState().auth.user.profilePicture
    ).toBe(NEW_PICTURE);
  });

  it("Calls the remove API", async () => {
    const store = createStore();

    const remove = vi
      .spyOn(authService, "removeProfilePicture")
      .mockResolvedValue({
        _id: user._id,
        profilePicture: "",
      });

    await store.dispatch(
      saveUserProfilePicture(null)
    ).unwrap();

    expect(remove).toHaveBeenCalledOnce();

    expect(
      store.getState().auth.user.profilePicture
    ).toBe("");
  });

  it("Prevents duplicate upload requests", async () => {
    const store = createStore();

    const upload = vi.spyOn(
      authService,
      "updateProfilePicture"
    );

    store.dispatch(
      saveUserProfilePicture.pending(
        "request-1",
        NEW_PICTURE
      )
    );

    const result = await store.dispatch(
      saveUserProfilePicture(NEW_PICTURE)
    );

    expect(result.meta.condition).toBe(true);

    expect(upload).not.toHaveBeenCalled();
  });

  it("Prevents unauthenticated uploads", async () => {
    const store = createStore();

    store.dispatch(logout());

    const upload = vi.spyOn(
      authService,
      "updateProfilePicture"
    );

    const result = await store.dispatch(
      saveUserProfilePicture(NEW_PICTURE)
    );

    expect(result.meta.condition).toBe(true);

    expect(upload).not.toHaveBeenCalled();
  });
});