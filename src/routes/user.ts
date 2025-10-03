import express, { Response } from "express";

import { userAuth } from "../middlewares/auth";
import ConnectionRequest from "../models/connectionRequest";
import { User } from "../models/user";
import { AuthRequest } from "../types/AuthRequest";

const userRouter = express.Router();
const USER_SAFE_DATA = "firstName lastName photoUrl age gender about skills";
const MAX_PAGE_LIMIT = 50;

// Helper for sending errors
const sendError = (res: Response, status: number, message: string) => {
  return res.status(status).json({ message });
};

// Get all the pending connection request for the loggedIn user
userRouter.get(
  "/requests/received",
  userAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const loggedInUser = req.user;
      if (!loggedInUser?._id) {
        return sendError(res, 401, "Unauthorized");
      }

      const connectionRequests = await ConnectionRequest.find({
        toUserId: loggedInUser._id,
        status: "interested",
      }).populate("fromUserId", USER_SAFE_DATA);

      res.json({
        message: "Data fetched successfully",
        data: connectionRequests,
      });
    } catch (err: any) {
      return sendError(res, 400, err.message);
    }
  },
);

userRouter.get(
  "/connections",
  userAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const loggedInUser = req.user;
      if (!loggedInUser?._id) {
        return sendError(res, 401, "Unauthorized");
      }

      const connectionRequests = await ConnectionRequest.find({
        $or: [
          { toUserId: loggedInUser._id, status: "accepted" },
          { fromUserId: loggedInUser._id, status: "accepted" },
        ],
      })
        .populate("fromUserId", USER_SAFE_DATA)
        .populate("toUserId", USER_SAFE_DATA);

      const data = connectionRequests.map((row) => {
        if (row.fromUserId._id.toString() === loggedInUser._id.toString()) {
          return row.toUserId;
        }
        return row.fromUserId;
      });

      return res.json({ message: "Connections fetched successfully", data });
    } catch (err: any) {
      return sendError(res, 400, err.message);
    }
  },
);

userRouter.get("/feed", userAuth, async (req: AuthRequest, res) => {
  try {
    const loggedInUser = req.user;
    if (!loggedInUser?._id) {
      return sendError(res, 401, "Unauthorized");
    }

    const page = parseInt(req.query.page as string) || 1;
    let limit = parseInt(req.query.limit as string) || 10;

    limit = Math.min(limit, MAX_PAGE_LIMIT);
    const skip = (page - 1) * limit;

    // Find all users who are already connected/requested
    const connectionRequests = await ConnectionRequest.find({
      $or: [{ fromUserId: loggedInUser._id }, { toUserId: loggedInUser._id }],
    }).select("fromUserId toUserId");

    const hideUsersFromFeed = new Set<string>();
    connectionRequests.forEach((req) => {
      hideUsersFromFeed.add(req.fromUserId.toString());
      hideUsersFromFeed.add(req.toUserId.toString());
    });

    const users = await User.find({
      _id: { $nin: [...hideUsersFromFeed, loggedInUser._id.toString()] },
    })
      .select(USER_SAFE_DATA)
      .skip(skip)
      .limit(limit);

    return res.json({
      message: "Feed fetched successfully",
      page,
      limit,
      data: users,
    });
  } catch (err: any) {
    return sendError(res, 400, err.message);
  }
});

export default userRouter;
