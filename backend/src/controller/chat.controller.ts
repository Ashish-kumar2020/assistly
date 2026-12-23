import type { Request, Response } from "express";
import { getAllChatService, saveUserAssistantChatService } from "../service/chat.service.js";

export const saveUserAssistantChatController = async (
  req: Request,
  res: Response,
) => {
  try {
    const { conversation_id } = req.params;
    const { content, role } = req.body;
    if (typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        message: "Content is required",
      });
    }

    if (role !== "user" && role !== "assistant") {
      return res.status(400).json({
        error: 'role must be either "user" or "assistant".',
      });
    }

    if (typeof conversation_id !== "string" || !conversation_id.trim()) {
      return res.status(400).json({
        message: "Conversation ID is required",
      });
    }

    const saveChatData = await saveUserAssistantChatService(
      content,
      role,
      conversation_id,
    );
    if (!saveChatData) {
      return res.status(400).json({
        message: "Failed to add the chat",
      });
    }

    return res.status(201).json({
      message: "Chat Added Successfully",
      saveChatData,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

// Fetch all messages for a conversation id

export const getAllUserAssistantChatController = async (
  req: Request,
  res: Response,
) => {
  try {
    const { conversation_id } = req.params;
     if (typeof conversation_id !== "string" || !conversation_id.trim()) {
      return res.status(400).json({
        message: "Conversation ID is required",
      });
    }

    const getAllChats = await getAllChatService(conversation_id);
    if(getAllChats.length === 0){
        return res.status(200).json({
            message: "No Conversation Found",
            getAllChats: []
        })
    };

    return res.status(200).json({
        message: "All Chats Fetched Successfully",
        getAllChats
    })
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
