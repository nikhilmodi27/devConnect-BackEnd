import { Response, NextFunction } from "express";

import jwt, { JwtPayload } from "jsonwebtoken";
import { User } from "../models/user";
import { AuthRequest } from "../types/AuthRequest";

interface DecodedToken extends JwtPayload {
  _id: string;
}

export const userAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res
        .status(401)
        .json({ message: "Authentication required. Please login." });
    }

    const decodedObj = jwt.verify(
      token,
      process.env.JWT_SECRET!,
    ) as DecodedToken;

    if (!decodedObj?._id) {
      return res.status(401).json({ message: "Invalid token." });
    }

    const user = await User.findById(decodedObj._id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Authentication error:", error);
    res.status(401).json({ message: "Invalid or expired token." });
  }
};
