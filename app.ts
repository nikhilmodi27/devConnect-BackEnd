import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import http from "http";
import dotenv from "dotenv";
import helmet from "helmet";
import { connectDB } from "./src/config/database";
import authRouter from "./src/routes/auth";
import profileRouter from "./src/routes/profile";
import requestRouter from "./src/routes/request";
import userRouter from "./src/routes/user";
import chatRouter from "./src/routes/chat";
import { initializeSocket } from "./src/utils/socket";
import { allowedOrigins } from "./src/utils/constants";

dotenv.config();
const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(helmet());
app.use(cookieParser());

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

app.use("/auth", authRouter);
app.use("/profile", profileRouter);
app.use("/request", requestRouter);
app.use("/user", userRouter);
app.use("/chat", chatRouter);

const server = http.createServer(app);

initializeSocket(server);

connectDB()
  .then(() => {
    console.log("Database connection established...");
    server.listen(PORT, () => {
      console.log(`Server is successfully listening on port ${PORT}...`);
    });
  })
  .catch((err) => {
    console.error(`Database cannot be connected!!: ${err.message}`);
  });
