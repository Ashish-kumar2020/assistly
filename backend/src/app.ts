import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import promptRoute from "./route/getPrompt.route.js";
import conversationRoute from "./route/conversation.route.js";
import chatRoute from "./route/chats.route.js";
import cookieParser from 'cookie-parser';
import profileRoute from "./route/profile.route.js";
import { authMiddleware } from "./middleware/auth.middleware.js";
import userRoute from "./route/user.route.js";
import fileRouter from "./route/file.route.js";
import { errorHandler } from "./middleware/multer.error.middleware.js";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(cookieParser());

app.use(express.json());
app.use("/user-prompt", authMiddleware, promptRoute);
app.use("/conversation", authMiddleware, conversationRoute);
app.use("/chats", authMiddleware, chatRoute);
app.use("/settings", authMiddleware, profileRoute);
app.use("/user",userRoute);
app.use("/file", authMiddleware,fileRouter);
app.use(errorHandler);


app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "AI Chat API is running",
  });
});

export default app;