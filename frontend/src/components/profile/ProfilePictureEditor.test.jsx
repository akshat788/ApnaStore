// @vitest-environment jsdom

import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";

import {
  render,
  screen,
  fireEvent,
  waitFor,
  within,
  cleanup,
  act,
} from "@testing-library/react";

import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";

import ProfilePictureEditor from "./ProfilePictureEditor";

import authReducer, {
  setUser,
} from "../../features/auth/authSlice";

import {
  updateUserProfile,
} from "../../features/auth/authThunks";

import authService from "../../services/authService";

import {
  prepareProfilePicture,
} from "../../utils/profilePicture";

import en from "../../locales/en.json";
import hi from "../../locales/hi.json";

// Use translation keys for predictable test assertions.
vi.mock("react-i18next", async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual,
    useTranslation: () => ({
      t: (key) => key,
    }),
  };
});

// Mock browser image compression.
vi.mock("../../utils/profilePicture", async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual,
    prepareProfilePicture: vi.fn(),
  };
});

const OLD_PICTURE =
  "data:image/webp;base64,AAAA";

const NEW_PICTURE =
  "data:image/webp;base64,BBBB";

const user = {
  _id: "test-user-1",
  name: "Test Owner",
  username: "test-owner",
  role: "owner",
  status: "active",
};

const renderEditor = (
  picture = "",
  { profileBusy = false } = {}
) => {
  const store = configureStore({
    reducer: {
      auth: authReducer,
    },
  });

  store.dispatch(
    setUser({
      ...user,
      profilePicture: picture,
    })
  );

  if (profileBusy) {
    store.dispatch(
      updateUserProfile.pending(
        "profile-request-1",
        { name: "Updated Owner" }
      )
    );
  }

  render(
    <Provider store={store}>
      <ProfilePictureEditor />
    </Provider>
  );

  return store;
};

const openEditor = async (hasPicture = false) => {
  fireEvent.click(
    screen.getByRole("button", {
      name: hasPicture
        ? "profile.picture.change"
        : "profile.picture.add",
    })
  );

  return screen.findByRole("dialog", {
    name: "profile.picture.title",
  });
};

const selectFile = (dialog, type = "image/png") => {
  const file = new File(
    ["test image bytes"],
    "profile.png",
    { type }
  );

  const input = within(dialog).getByLabelText(
    "profile.picture.choose"
  );

  fireEvent.change(input, {
    target: {
      files: [file],
    },
  });

  return file;
};

beforeEach(() => {
  vi.mocked(prepareProfilePicture).mockReset();

  vi.mocked(prepareProfilePicture)
    .mockResolvedValue(NEW_PICTURE);

  // No real backend requests during UI tests.
  vi.spyOn(authService, "updateProfilePicture")
    .mockResolvedValue({
      _id: user._id,
      profilePicture: NEW_PICTURE,
    });

  vi.spyOn(authService, "removeProfilePicture")
    .mockResolvedValue({
      _id: user._id,
      profilePicture: "",
    });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("ProfilePictureEditor", () => {
  // Test 1
  it("Displays Add photo when no picture exists", () => {
    renderEditor();

    expect(
      screen.getByRole("button", {
        name: "profile.picture.add",
      })
    ).toBeTruthy();
  });

  // Test 2
  it("Displays Change photo when a picture exists", () => {
    renderEditor(OLD_PICTURE);

    expect(
      screen.getByRole("button", {
        name: "profile.picture.change",
      })
    ).toBeTruthy();
  });

  // Test 3
  it("Disables saving before selecting an image", async () => {
    renderEditor();

    const dialog = await openEditor();

    const saveButton = within(dialog).getByRole(
      "button",
      {
        name: "profile.picture.save",
      }
    );

    expect(saveButton.disabled).toBe(true);
  });

  // Test 4
  it("Prepares an image preview before uploading", async () => {
    renderEditor();

    const dialog = await openEditor();

    const file = selectFile(dialog);

    expect(
      await within(dialog).findByText(
        "profile.picture.ready"
      )
    ).toBeTruthy();

    expect(
      prepareProfilePicture
    ).toHaveBeenCalledWith(file);

    expect(
      authService.updateProfilePicture
    ).not.toHaveBeenCalled();
  });

  // Test 5
  it("Uploads a picture and updates Redux state", async () => {
    const store = renderEditor();

    const dialog = await openEditor();

    selectFile(dialog);

    await within(dialog).findByText(
      "profile.picture.ready"
    );

    fireEvent.click(
      within(dialog).getByRole("button", {
        name: "profile.picture.save",
      })
    );

    await waitFor(() => {
      expect(
        store.getState().auth.user.profilePicture
      ).toBe(NEW_PICTURE);
    });

    expect(
      authService.updateProfilePicture
    ).toHaveBeenCalledWith(NEW_PICTURE);

    expect(
      await screen.findByText(
        "profile.picture.saved"
      )
    ).toBeTruthy();
  });

  // Test 6
  it("Discards preview without changing the saved picture", async () => {
    const store = renderEditor(OLD_PICTURE);

    const dialog = await openEditor(true);

    selectFile(dialog);

    await within(dialog).findByText(
      "profile.picture.ready"
    );

    fireEvent.click(
      within(dialog).getByRole("button", {
        name: "profile.picture.discard",
      })
    );

    expect(
      store.getState().auth.user.profilePicture
    ).toBe(OLD_PICTURE);

    expect(
      within(dialog).getByRole("button", {
        name: "profile.picture.save",
      }).disabled
    ).toBe(true);

    expect(
      authService.updateProfilePicture
    ).not.toHaveBeenCalled();
  });

  // Test 7
  it("Displays an error for an invalid image", async () => {
    vi.mocked(prepareProfilePicture)
      .mockRejectedValueOnce({
        code: "invalidType",
      });

    renderEditor();

    const dialog = await openEditor();

    selectFile(dialog, "image/gif");

    expect(
      await within(dialog).findByText(
        "profile.picture.errors.invalidType"
      )
    ).toBeTruthy();

    expect(
      authService.updateProfilePicture
    ).not.toHaveBeenCalled();
  });

  // Test 8
  it("Preserves the old picture when uploading fails", async () => {
    vi.mocked(authService.updateProfilePicture)
      .mockRejectedValueOnce(
        new Error("Upload failed")
      );

    const store = renderEditor(OLD_PICTURE);

    const dialog = await openEditor(true);

    selectFile(dialog);

    await within(dialog).findByText(
      "profile.picture.ready"
    );

    fireEvent.click(
      within(dialog).getByRole("button", {
        name: "profile.picture.save",
      })
    );

    expect(
      await within(dialog).findByText(
        "profile.picture.uploadFailed"
      )
    ).toBeTruthy();

    expect(
      store.getState().auth.user.profilePicture
    ).toBe(OLD_PICTURE);

    expect(
      store.getState().auth.pictureLoading
    ).toBe(false);
  });

  // Test 9
  it("Requires confirmation before removing a picture", async () => {
    const store = renderEditor(OLD_PICTURE);

    const dialog = await openEditor(true);

    fireEvent.click(
      within(dialog).getByRole("button", {
        name: "profile.picture.remove",
      })
    );

    expect(
      within(dialog).getByText(
        "profile.picture.removeConfirm"
      )
    ).toBeTruthy();

    expect(
      authService.removeProfilePicture
    ).not.toHaveBeenCalled();

    fireEvent.click(
      within(dialog).getByRole("button", {
        name: "profile.picture.remove",
      })
    );

    await waitFor(() => {
      expect(
        store.getState().auth.user.profilePicture
      ).toBe("");
    });

    expect(
      authService.removeProfilePicture
    ).toHaveBeenCalledOnce();
  });

  // Test 10
  it("Cancels picture removal safely", async () => {
    const store = renderEditor(OLD_PICTURE);

    const dialog = await openEditor(true);

    fireEvent.click(
      within(dialog).getByRole("button", {
        name: "profile.picture.remove",
      })
    );

    fireEvent.click(
      within(dialog).getByRole("button", {
        name: "profile.picture.cancel",
      })
    );

    expect(
      store.getState().auth.user.profilePicture
    ).toBe(OLD_PICTURE);

    expect(
      authService.removeProfilePicture
    ).not.toHaveBeenCalled();
  });

  // Test 11
  it("Preserves the picture when removal fails", async () => {
    vi.mocked(authService.removeProfilePicture)
      .mockRejectedValueOnce(
        new Error("Removal failed")
      );

    const store = renderEditor(OLD_PICTURE);

    const dialog = await openEditor(true);

    fireEvent.click(
      within(dialog).getByRole("button", {
        name: "profile.picture.remove",
      })
    );

    fireEvent.click(
      within(dialog).getByRole("button", {
        name: "profile.picture.remove",
      })
    );

    expect(
      await within(dialog).findByText(
        "profile.picture.removeFailed"
      )
    ).toBeTruthy();

    expect(
      store.getState().auth.user.profilePicture
    ).toBe(OLD_PICTURE);
  });

  // Test 12
  it("Prevents repeated saving while an upload is pending", async () => {
    let resolveUpload;

    const pendingUpload = new Promise((resolve) => {
      resolveUpload = resolve;
    });

    vi.mocked(authService.updateProfilePicture)
      .mockReturnValueOnce(pendingUpload);

    const store = renderEditor();

    const dialog = await openEditor();

    selectFile(dialog);

    await within(dialog).findByText(
      "profile.picture.ready"
    );

    fireEvent.click(
      within(dialog).getByRole("button", {
        name: "profile.picture.save",
      })
    );

    const uploadingButton =
      await within(dialog).findByRole("button", {
        name: "profile.picture.uploading",
      });

    expect(uploadingButton.disabled).toBe(true);

    fireEvent.click(uploadingButton);

    expect(
      authService.updateProfilePicture
    ).toHaveBeenCalledOnce();

    await act(async () => {
      resolveUpload({
        _id: user._id,
        profilePicture: NEW_PICTURE,
      });
    });

    await waitFor(() => {
      expect(
        store.getState().auth.user.profilePicture
      ).toBe(NEW_PICTURE);
    });
  });

  // Test 13
  it("Disables picture editing during profile updates", () => {
    renderEditor("", {
      profileBusy: true,
    });

    expect(
      screen.getByRole("button", {
        name: "profile.picture.add",
      }).disabled
    ).toBe(true);
  });

  // Test 14
  it("Closes the editor without saving changes", async () => {
    const store = renderEditor(OLD_PICTURE);

    const dialog = await openEditor(true);

    fireEvent.click(
      within(dialog).getByRole("button", {
        name: "profile.picture.close",
      })
    );

    await waitFor(() => {
      expect(
        screen.queryByRole("dialog")
      ).toBeNull();
    });

    expect(
      store.getState().auth.user.profilePicture
    ).toBe(OLD_PICTURE);

    expect(
      authService.updateProfilePicture
    ).not.toHaveBeenCalled();
  });

  // Test 15
  it("Provides matching English and Hindi translation keys", () => {
    expect(
      Object.keys(en.profile.picture).sort()
    ).toEqual(
      Object.keys(hi.profile.picture).sort()
    );

    expect(
      Object.keys(en.profile.picture.errors).sort()
    ).toEqual(
      Object.keys(hi.profile.picture.errors).sort()
    );

    for (const key of Object.keys(en.profile.picture)) {
      if (key === "errors") continue;

      expect(
        typeof en.profile.picture[key]
      ).toBe("string");

      expect(
        typeof hi.profile.picture[key]
      ).toBe("string");

      expect(
        hi.profile.picture[key].trim().length
      ).toBeGreaterThan(0);
    }
  });
});