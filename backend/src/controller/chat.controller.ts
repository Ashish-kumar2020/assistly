import type { Request, Response } from "express";
import {
  getAllChatService,
  saveUserAssistantChatService,
  updateExistingChatService,
} from "../service/chat.service.js";

// Add Chat To DB
export const saveUserAssistantChatController = async (
  req: Request,
  res: Response,
) => {
  try {
    const { conversation_id } = req.params;
    const { content, role } = req.body;
    const user_id = req.user?.id;

    if (typeof user_id !== "string" || !user_id.trim()) {
      return res.status(401).json({
        message: "User is unauthorized",
      });
    }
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

   

    const savedChats = await saveUserAssistantChatService(
      content,
      role,
      conversation_id,
      user_id,
    );



    if (!savedChats) {
      return res.status(404).json({
        message: "Failed to add the chat",
      });
    }

    const userChats = await getAllChatService(conversation_id, user_id);

    return res.status(201).json({
      message: "Chat Added Successfully",
      userChats,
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
    const user_id = req.user?.id;

    if (typeof user_id !== "string" || !user_id.trim()) {
      return res.status(401).json({
        message: "User is unauthorized",
      });
    }
    if (typeof conversation_id !== "string" || !conversation_id.trim()) {
      return res.status(400).json({
        message: "Conversation ID is required",
      });
    }

    const userChats = await getAllChatService(conversation_id, user_id);

    if (userChats === null) {
      return res.status(404).json({
        message: "Conversation not found",
      });
    }

    return res.status(200).json({
      message:
        userChats.length === 0
          ? "No Messages Found"
          : "All Chats Fetched Successfully",
      userChats,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

// Updating an existing message rather than creating a new one
export const updateAssistantMessageController = async (
  req: Request,
  res: Response,
) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const user_id = req.user?.id;

    if (typeof user_id !== "string" || !user_id.trim()) {
      return res.status(401).json({
        message: "User is unauthorized",
      });
    }

    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        message: "Message ID is required",
      });
    }
    if (typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        message: "Content is required",
      });
    }

    const userChats = await updateExistingChatService(
      id,
      content.trim(),
      user_id,
    );
    if (!userChats) {
      return res.status(404).json({
        message: "Message ID not found",
      });
    }

    return res.status(200).json({
      message: "Message updated successfully",
      userChats,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
