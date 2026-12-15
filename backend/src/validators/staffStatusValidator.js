
import ApiError from "../utils/ApiError.js";

import {
  USER_STATUS,
} from "../utils/constants.js";

export const validateStaffStatus = (req, res, next) => {
  const body = req.body;

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return next(
      new ApiError(400, "Invalid request body")
    );
  }

  const fields = Object.keys(body);

  if (
    fields.length !== 1 ||
    !Object.hasOwn(body, "status")
  ) {
    return next(
      new ApiError(
        400,
        "Only the status field is allowed"
      )
    );
  }

  if (
    !Object.values(USER_STATUS).includes(body.status)
  ) {
    return next(
      new ApiError(
        400,
        "Status must be active or inactive"
      )
    );
  }

  req.body = {
    status: body.status,
  };

  next();
};
