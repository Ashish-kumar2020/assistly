import express from "express";
import { createConversationController, getAllConversationController } from "../controller/conversation.controller.js";


const conversationRoute = express.Router();

conversationRoute.post("/",createConversationController);
conversationRoute.get("/", getAllConversationController)


export default conversationRoute;