import type { Request, Response } from "express";
import { userAllConversation, userConversationService } from "../service/conversation.service.js";

export const createConversationController = async (req: Request, res: Response) => {
    try {
        const {title} = req.body;
        if(typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Chat Title is required"
            });
        };
        const conversationData = await userConversationService(title.trim())
       return res.status(201).json({
        message: "Conversation Added Successfully",
        conversationData
       })
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error"
        })
    } 
}

// Fetch ALL Conversation

export const getAllConversationController = async (req: Request, res: Response) => {
    try {
        const allConversations = await userAllConversation();
        if(allConversations.length === 0){
            return res.status(200).json({
                message: "No Conversation Found",
                "allConversations": []
            });
        }

        return res.status(200).json({
            message: "Conversation Fetched Successfully",
            allConversations
        })
        
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}