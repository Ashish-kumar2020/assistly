import express from "express";
import { createConversationController, deleteUserConversationController, editUserConversationController, getAllConversationController } from "../controller/conversation.controller.js";


const conversationRoute = express.Router();

conversationRoute.post("/",createConversationController);
conversationRoute.get("/", getAllConversationController)
conversationRoute.patch("/:id", editUserConversationController)
conversationRoute.delete("/:id", deleteUserConversationController)
export default conversationRoute;