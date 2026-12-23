
import express from "express";
import { getAllUserAssistantChatController, saveUserAssistantChatController } from "../controller/chat.controller.js";

const chatRoute = express.Router();

chatRoute.get("/:conversation_id", getAllUserAssistantChatController);
chatRoute.post("/:conversation_id", saveUserAssistantChatController);

export default chatRoute;