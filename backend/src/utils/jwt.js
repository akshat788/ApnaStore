
import jwt from "jsonwebtoken";

export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      storeId: user.storeId.toString(),
      role: user.role,
      type: "access",
      tokenVersion: user.tokenVersion ?? 0,
    },
    process.env.JWT_SECRET,
    {
      subject: user._id.toString(),
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
      algorithm: "HS256",
      issuer: "apnastore-api",
      audience: "apnastore-client",
    }
  );
};

export const verifyAccessToken = (token) => {
  const decoded = jwt.verify(
    token,
    process.env.JWT_SECRET,
    {
      algorithms: ["HS256"],
      issuer: "apnastore-api",
      audience: "apnastore-client",
    }
  );

  if (
    typeof decoded !== "object" ||
    decoded === null ||
    decoded.type !== "access" ||
    !decoded.sub ||
    !decoded.storeId ||
    !Number.isSafeInteger(decoded.tokenVersion) ||
    decoded.tokenVersion < 0
  ) {
    throw new jwt.JsonWebTokenError(
      "Invalid access token"
    );
  }

  return decoded;
};
