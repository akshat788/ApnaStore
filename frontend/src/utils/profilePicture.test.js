import {
  describe,
  it,
  expect,
} from "vitest";

import {
  PROFILE_PICTURE_LIMITS,
  validateProfilePictureFile,
  calculateSquareCrop,
  getImageDataBytes,
} from "./profilePicture";

describe("Profile picture validation", () => {
  it.each([
    "image/jpeg",
    "image/png",
    "image/webp",
  ])("Accepts %s images", (type) => {
    expect(
      validateProfilePictureFile({
        type,
        size: 1000,
      })
    ).toBeNull();
  });

  it("Rejects missing files", () => {
    expect(
      validateProfilePictureFile(null)
    ).toBe("invalidFile");
  });

  it("Rejects empty files", () => {
    expect(
      validateProfilePictureFile({
        type: "image/png",
        size: 0,
      })
    ).toBe("invalidFile");
  });

  it("Rejects unsupported formats", () => {
    expect(
      validateProfilePictureFile({
        type: "image/gif",
        size: 1000,
      })
    ).toBe("invalidType");
  });

  it("Rejects oversized files", () => {
    expect(
      validateProfilePictureFile({
        type: "image/jpeg",
        size:
          PROFILE_PICTURE_LIMITS.MAX_FILE_BYTES + 1,
      })
    ).toBe("fileTooLarge");
  });

  it("Accepts files at the maximum size", () => {
    expect(
      validateProfilePictureFile({
        type: "image/jpeg",
        size: PROFILE_PICTURE_LIMITS.MAX_FILE_BYTES,
      })
    ).toBeNull();
  });
});

describe("Profile picture cropping", () => {
  it("Crops landscape images from the centre", () => {
    expect(
      calculateSquareCrop(400, 300)
    ).toEqual({
      sx: 50,
      sy: 0,
      side: 300,
    });
  });

  it("Crops portrait images from the centre", () => {
    expect(
      calculateSquareCrop(300, 400)
    ).toEqual({
      sx: 0,
      sy: 50,
      side: 300,
    });
  });

  it("Preserves square images", () => {
    expect(
      calculateSquareCrop(300, 300)
    ).toEqual({
      sx: 0,
      sy: 0,
      side: 300,
    });
  });

  it("Rejects invalid dimensions", () => {
    expect(
      () => calculateSquareCrop(0, 300)
    ).toThrow("invalidDimensions");
  });
});

describe("Profile picture encoded size", () => {
  it("Calculates Base64 image size correctly", () => {
    expect(
      getImageDataBytes(
        "data:image/webp;base64,AAAA"
      )
    ).toBe(3);
  });

  it("Accounts for Base64 padding", () => {
    expect(
      getImageDataBytes(
        "data:image/webp;base64,AA=="
      )
    ).toBe(1);
  });

  it("Rejects invalid data URLs", () => {
    expect(
      getImageDataBytes("invalid")
    ).toBe(Infinity);
  });
});