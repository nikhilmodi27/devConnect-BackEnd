import { Socket, Server as SocketIOServer } from "socket.io";
import { Chat } from "../models/chat";
import crypto from "crypto";
import { Server as HttpServer } from "http";
import { allowedOrigins } from "./constants";
import { JoinChatPayload, SendMessagePayload } from "../types/chat";

const getSecretRoomId = (userId: string, targetUserId: string) => {
  return crypto
    .createHash("sha256")
    .update([userId, targetUserId].sort().join("$"))
    .digest("hex");
};

export const initializeSocket = (server: HttpServer) => {
  const io = new SocketIOServer(server, {
    cors: {
      origin: allowedOrigins,
    },
  });

  io.on("connect", (socket: Socket) => {
    // handle events
    socket.on(
      "joinChat",
      ({ firstName, userId, targetUserId }: JoinChatPayload) => {
        const roomId = getSecretRoomId(userId, targetUserId);
        console.log(`${firstName} joined Room : ${roomId}`);
        socket.join(roomId);
      },
    );

    socket.on("sendMessage", async (payload: SendMessagePayload) => {
      const { firstName, lastName, userId, targetUserId, text } = payload;

      const room = getSecretRoomId(userId, targetUserId);

      // Save to DB
      try {
        //TODO: check if userId && targetUserId are friends

        let chat = await Chat.findOne({
          participants: { $all: [userId, targetUserId] },
        });

        if (!chat) {
          chat = new Chat({
            participants: [userId, targetUserId],
            messages: [],
          });
        }

        chat.messages.push({ senderId: userId, text });
        await chat.save();

        io.to(room).emit("messageReceived", {
          firstName,
          lastName,
          text,
        });
      } catch (err) {
        console.error("Error saving message:", err);
      }
    });
  });
};
