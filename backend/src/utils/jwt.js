
import jwt from "jsonwebtoken";

const JWT_ISSUER = "apnastore-api";
const JWT_AUDIENCE = "apnastore-client";

export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      storeId: user.storeId.toString(),
      role: user.role,
      type: "access",
    },
    process.env.JWT_SECRET,
    {
      subject: user._id.toString(),
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
      algorithm: "HS256",
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    }
  );
};

export const verifyAccessToken = (token) => {
  const decoded = jwt.verify(
    token,
    process.env.JWT_SECRET,
    {
      algorithms: ["HS256"],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    }
  );

  if (
    typeof decoded !== "object" ||
    decoded.type !== "access" ||
    !decoded.sub ||
    !decoded.storeId
  ) {
    throw new jwt.JsonWebTokenError(
      "Invalid access token"
    );
  }

  return decoded;
};
