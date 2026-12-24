import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import promptRoute from "./route/getPrompt.route.js";
import conversationRoute from "./route/conversation.route.js";
import chatRoute from "./route/chats.route.js";
import cookieParser from 'cookie-parser';

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(cookieParser());

app.use(express.json());
app.use("/user-prompt",promptRoute);
app.use("/conversation", conversationRoute);
app.use("/chats", chatRoute);

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "AI Chat API is running",
  });
});

export default app;