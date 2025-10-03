import express, { Response } from "express";

import { userAuth } from "../middlewares/auth";
import { validateEditProfileData } from "../utils/validation";
import { AuthRequest } from "../types/AuthRequest";

const profileRouter = express.Router();

profileRouter.get(
  "/view",
  userAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "User not found" });
      }
      // Remove sensitive fields like password
      const { password, ...userWithoutPassword } = req.user.toObject();
      res.status(200).json({
        message: "User profile retrieved successfully",
        user: userWithoutPassword,
      });
    } catch (err) {
      console.error("Profile View Error:", err);
      res.status(500).json({ error: "Failed to retrieve user profile" });
    }
  },
);

profileRouter.patch(
  "/edit",
  userAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const validationResult = validateEditProfileData(req);
      if (!validationResult.isValid) {
        return res.status(400).json({ error: validationResult.message });
      }

      const loggedInUser = req.user;
      if (!loggedInUser) {
        return res.status(401).json({ message: "User not authenticated" });
      }

      const allowedFields: (keyof typeof req.body)[] = [
        "firstName",
        "lastName",
        "emailId",
        "photoUrl",
        "gender",
        "age",
        "about",
        "skills",
      ];

      allowedFields.forEach((field) => {
        if (req.body[field] !== undefined) {
          (loggedInUser as any)[field] = req.body[field];
        }
      });

      await loggedInUser.save();

      const { password, ...userWithoutPassword } = loggedInUser.toObject();

      res.status(200).json({
        message: `${loggedInUser.firstName}, your profile was updated successfully.`,
        user: userWithoutPassword,
      });
    } catch (err) {
      console.error("Profile Edit Error:", err);
      res.status(500).json({ error: "Failed to update user profile" });
    }
  },
);

export default profileRouter;
