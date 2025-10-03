import express, { Response } from "express";
import { userAuth } from "../middlewares/auth";
import { Chat } from "../models/chat";
import { AuthRequest } from "../types/AuthRequest";

const router = express.Router();

router.get(
  "/:targetUserId",
  userAuth,
  async (req: AuthRequest, res: Response) => {
    const { targetUserId } = req.params;
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!targetUserId || userId.toString() === targetUserId) {
      return res.status(400).json({ error: "Invalid target user ID" });
    }

    try {
      let chat = await Chat.findOne({
        participants: { $all: [userId, targetUserId] },
      }).populate({
        path: "messages.senderId",
        select: "firstName lastName",
      });

      if (!chat) {
        chat = new Chat({
          participants: [userId, targetUserId],
          messages: [],
        });
        await chat.save();
      }

      res.status(200).json({
        message: "Chat fetched successfully",
        chat,
      });
    } catch (error) {
      console.error("🚀 ~ Chat Fetch Error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },
);

export default router;
