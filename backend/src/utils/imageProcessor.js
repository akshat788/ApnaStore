import sharp from "sharp";
import ApiError from "./ApiError.js";

export const IMAGE_LIMITS = Object.freeze({
  MAX_INPUT_BYTES: 256 * 1024,
  MAX_OUTPUT_BYTES: 100 * 1024,
  MAX_INPUT_PIXELS: 4_000_000,
  WIDTH: 256,
  HEIGHT: 256,
});

export const processProfilePicture = async (imageData) => {
  if (typeof imageData !== "string") {
    throw new ApiError(400, "Invalid image data");
  }

  const maxEncodedLength =
    24 + 4 * Math.ceil(IMAGE_LIMITS.MAX_INPUT_BYTES / 3);

  if (imageData.length > maxEncodedLength) {
    throw new ApiError(413, "Image is too large");
  }

  const match = imageData.match(
    /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/
  );

  if (!match || match[0] !== imageData) {
    throw new ApiError(
      400,
      "Only JPEG, PNG and WebP images are supported"
    );
  }

  const [, format, encoded] = match;

  const input = Buffer.from(encoded, "base64");

  if (
    input.length === 0 ||
    input.toString("base64") !== encoded
  ) {
    throw new ApiError(400, "Invalid Base64 image");
  }

  if (input.length > IMAGE_LIMITS.MAX_INPUT_BYTES) {
    throw new ApiError(413, "Image is too large");
  }

  // Verify the actual file signature.
  const signatures = {
    jpeg: () =>
      input.length >= 3 &&
      input[0] === 0xff &&
      input[1] === 0xd8 &&
      input[2] === 0xff,

    png: () =>
      input.length >= 8 &&
      input.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      ),

    webp: () =>
      input.length >= 12 &&
      input.toString("ascii", 0, 4) === "RIFF" &&
      input.toString("ascii", 8, 12) === "WEBP",
  };

  if (!signatures[format]()) {
    throw new ApiError(400, "Invalid image format");
  }

  const options = {
    failOn: "warning",
    limitInputPixels: IMAGE_LIMITS.MAX_INPUT_PIXELS,
  };

  try {
    const metadata = await sharp(input, options).metadata();

    if (
      metadata.format !== format ||
      !metadata.width ||
      !metadata.height ||
      metadata.width * metadata.height >
        IMAGE_LIMITS.MAX_INPUT_PIXELS
    ) {
      throw new ApiError(400, "Invalid image dimensions or format");
    }

    if (metadata.pages && metadata.pages > 1) {
      throw new ApiError(
        400,
        "Animated images are not supported"
      );
    }

    for (const quality of [85, 70, 55, 40]) {
      const output = await sharp(input, options)
        .rotate()
        .resize(
          IMAGE_LIMITS.WIDTH,
          IMAGE_LIMITS.HEIGHT,
          {
            fit: "cover",
            position: "centre",
          }
        )
        .webp({ quality })
        .toBuffer();

      if (output.length <= IMAGE_LIMITS.MAX_OUTPUT_BYTES) {
        return `data:image/webp;base64,${output.toString("base64")}`;
      }
    }

    throw new ApiError(
      400,
      "Unable to compress the image"
    );
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(
      400,
      "The image is damaged or invalid"
    );
  }
};