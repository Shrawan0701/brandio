import jwt from "jsonwebtoken";

export const signToken = (payload) => {
  // Persistent session token: stays valid until the user explicitly logs out.
  return jwt.sign(payload, process.env.JWT_SECRET);
};

export const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};
