import express, { Response } from "express";

import { userAuth } from "../middlewares/auth";
import ConnectionRequest from "../models/connectionRequest";
import { User } from "../models/user";
import { AuthRequest } from "../types/AuthRequest";

const requestRouter = express.Router();

// Allowed statuses
const SEND_ALLOWED_STATUSES = ["ignored", "interested"] as const;
const REVIEW_ALLOWED_STATUSES = ["accepted", "rejected"] as const;

const sendError = (res: Response, status: number, message: string) => {
  return res.status(status).json({ message });
};

requestRouter.post(
  "/send/:status/:toUserId",
  userAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      const fromUserId = req.user?._id;
      const { toUserId, status } = req.params;

      if (!fromUserId) {
        return sendError(res, 401, "Unauthorized");
      }

      if (!SEND_ALLOWED_STATUSES.includes(status as any)) {
        return sendError(res, 400, `Invalid status type: ${status}`);
      }

      const toUser = await User.findById(toUserId);
      if (!toUser) {
        return sendError(res, 404, "User not found!");
      }

      const existingConnectionRequest = await ConnectionRequest.findOne({
        $or: [
          { fromUserId, toUserId },
          { fromUserId: toUserId, toUserId: fromUserId },
        ],
      });
      if (existingConnectionRequest) {
        return sendError(res, 400, "Connection Request Already Exists!");
      }

      const connectionRequest = new ConnectionRequest({
        fromUserId,
        toUserId,
        status,
      });

      const data = await connectionRequest.save();

      return res.json({
        message: `${req.user?.firstName} is ${status} in ${toUser.firstName}`,
        data,
      });
    } catch (err: any) {
      return sendError(res, 400, "ERROR: " + err.message);
    }
  },
);

requestRouter.post(
  "/review/:status/:requestId",
  userAuth,
  async (req: AuthRequest, res) => {
    try {
      const loggedInUser = req.user;
      const { status, requestId } = req.params;

      if (!loggedInUser?._id) {
        return sendError(res, 401, "Unauthorized");
      }

      if (!REVIEW_ALLOWED_STATUSES.includes(status as any)) {
        return sendError(res, 400, "Status not allowed!");
      }

      const connectionRequest = await ConnectionRequest.findOne({
        _id: requestId,
        toUserId: loggedInUser._id,
        status: "interested",
      });

      if (!connectionRequest) {
        return sendError(res, 404, "Connection request not found");
      }

      connectionRequest.status =
        status as (typeof REVIEW_ALLOWED_STATUSES)[number];

      const data = await connectionRequest.save();

      return res.json({ message: `Connection request ${status}`, data });
    } catch (err: any) {
      return sendError(res, 400, "ERROR: " + err.message);
    }
  },
);

export default requestRouter;
