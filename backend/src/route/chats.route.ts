
import express from "express";
import { getAllUserAssistantChatController, saveUserAssistantChatController, updateAssistantMessageController } from "../controller/chat.controller.js";

const chatRoute = express.Router();

chatRoute.get("/:conversation_id", getAllUserAssistantChatController);
chatRoute.post("/:conversation_id", saveUserAssistantChatController);
chatRoute.patch("/:id", updateAssistantMessageController);
export default chatRoute;