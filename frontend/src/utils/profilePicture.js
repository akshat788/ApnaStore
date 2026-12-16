export const PROFILE_PICTURE_LIMITS = Object.freeze({
  MAX_FILE_BYTES: 5 * 1024 * 1024,
  TARGET_BYTES: 50 * 1024,
  MAX_PROCESSED_BYTES: 100 * 1024,
  MAX_PIXELS: 40_000_000,
  SIZE: 256,
});

export const ALLOWED_IMAGE_TYPES = Object.freeze([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export class ProfilePictureError extends Error {
  constructor(code) {
    super(code);
    this.name = "ProfilePictureError";
    this.code = code;
  }
}

export const validateProfilePictureFile = (file) => {
  if (
    !file ||
    !Number.isFinite(file.size) ||
    file.size <= 0
  ) {
    return "invalidFile";
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "invalidType";
  }

  if (
    file.size > PROFILE_PICTURE_LIMITS.MAX_FILE_BYTES
  ) {
    return "fileTooLarge";
  }

  return null;
};

export const calculateSquareCrop = (width, height) => {
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  ) {
    throw new ProfilePictureError("invalidDimensions");
  }

  const side = Math.min(width, height);

  return {
    sx: (width - side) / 2,
    sy: (height - side) / 2,
    side,
  };
};

export const getImageDataBytes = (dataUrl) => {
  if (typeof dataUrl !== "string") {
    return Infinity;
  }

  const match = dataUrl.match(
    /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/
  );

  if (
    !match ||
    match[0] !== dataUrl ||
    match[1].length % 4 !== 0
  ) {
    return Infinity;
  }

  const encoded = match[1];

  const padding = encoded.endsWith("==")
    ? 2
    : encoded.endsWith("=")
      ? 1
      : 0;

  return (encoded.length * 3) / 4 - padding;
};

const loadImage = (url) => {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);

    image.onerror = () => {
      reject(
        new ProfilePictureError("invalidImage")
      );
    };

    image.src = url;
  });
};

export const prepareProfilePicture = async (file) => {
  const validationError =
    validateProfilePictureFile(file);

  if (validationError) {
    throw new ProfilePictureError(validationError);
  }

  let objectURL;

  try {
    objectURL = URL.createObjectURL(file);

    const image = await loadImage(objectURL);

    const width = image.naturalWidth;
    const height = image.naturalHeight;

    if (
      width * height >
      PROFILE_PICTURE_LIMITS.MAX_PIXELS
    ) {
      throw new ProfilePictureError(
        "invalidDimensions"
      );
    }

    const { sx, sy, side } =
      calculateSquareCrop(width, height);

    const size = PROFILE_PICTURE_LIMITS.SIZE;

    const canvas = document.createElement("canvas");

    canvas.width = size;
    canvas.height = size;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new ProfilePictureError(
        "processingFailed"
      );
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";

    // Keep a clean background for transparent images.
    context.fillStyle = "#FFFFFF";
    context.fillRect(0, 0, size, size);

    // Crop the centre of the image.
    context.drawImage(
      image,
      sx,
      sy,
      side,
      side,
      0,
      0,
      size,
      size
    );

    let bestImage = null;
    let bestSize = Infinity;

    const formats = [
      "image/webp",
      "image/jpeg",
    ];

    const qualities = [
      0.85,
      0.70,
      0.55,
      0.40,
      0.25,
    ];

    for (const format of formats) {
      for (const quality of qualities) {
        const result = canvas.toDataURL(
          format,
          quality
        );

        if (
          !result.startsWith(
            `data:${format};base64,`
          )
        ) {
          break;
        }

        const bytes = getImageDataBytes(result);

        if (
          bytes <= PROFILE_PICTURE_LIMITS.TARGET_BYTES
        ) {
          return result;
        }

        if (bytes < bestSize) {
          bestImage = result;
          bestSize = bytes;
        }
      }
    }

    if (
      bestImage &&
      bestSize <=
        PROFILE_PICTURE_LIMITS.MAX_PROCESSED_BYTES
    ) {
      return bestImage;
    }

    throw new ProfilePictureError(
      "compressionFailed"
    );
  } catch (error) {
    if (error instanceof ProfilePictureError) {
      throw error;
    }

    throw new ProfilePictureError(
      "processingFailed"
    );
  } finally {
    if (objectURL) {
      URL.revokeObjectURL(objectURL);
    }
  }
};