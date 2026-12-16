import ApiError from "../utils/ApiError.js";

export const validateProfilePicture = (req, res, next) => {
  const data = req.body;

  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    return next(
      new ApiError(400, "Invalid profile picture data")
    );
  }

  const fields = Object.keys(data);

  if (
    fields.length !== 1 ||
    fields[0] !== "profilePicture"
  ) {
    return next(
      new ApiError(
        400,
        "Only the profilePicture field is allowed"
      )
    );
  }

  if (
    typeof data.profilePicture !== "string" ||
    data.profilePicture.length === 0
  ) {
    return next(
      new ApiError(400, "Profile picture is required")
    );
  }

  req.body = {
    profilePicture: data.profilePicture,
  };

  next();
};

export const validateRemoveProfilePicture = (req, res, next) => {
  const data = req.body;

  if (
    data !== undefined &&
    (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data) ||
      Object.keys(data).length > 0
    )
  ) {
    return next(
      new ApiError(
        400,
        "Request body must be empty"
      )
    );
  }

  next();
};