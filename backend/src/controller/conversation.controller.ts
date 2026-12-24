import type { Request, Response } from "express";
import {
  deleteUserConversationService,
  editUserConversationService,
  userAllConversation,
  userConversationService,
} from "../service/conversation.service.js";

export const createConversationController = async (
  req: Request,
  res: Response,
) => {
  try {
    const { title } = req.body;
    const userId = req.user?.id;
     if (typeof userId !== "string" || !userId.trim()) {
      return res.status(401).json({
        message: "User is unauthorized",
      });
    }
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        message: "Chat Title is required",
      });
    }
    const conversationData = await userConversationService(title.trim(),userId);
    if (!conversationData) {
      return res.status(500).json({
        message: "Failed to create conversation",
      });
    }
    const allConversations = await userAllConversation(userId);

    return res.status(201).json({
      message: "Conversation Added Successfully",
      allConversations,
      conversationData
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

// Fetch ALL Conversation

export const getAllConversationController = async (
  req: Request,
  res: Response,
) => {
  try {
    const userId = req.user?.id;
     if (typeof userId !== "string" || !userId.trim()) {
      return res.status(401).json({
        message: "User is unauthorized",
      });
    }
    const allConversations = await userAllConversation(userId);
    if (allConversations.length === 0) {
      return res.status(200).json({
        message: "No Conversation Found",
        allConversations: [],
      });
    }

    return res.status(200).json({
      message: "Conversation Fetched Successfully",
      allConversations,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

// Edit a conversation

export const editUserConversationController = async (
  req: Request,
  res: Response,
) => {
  try {
    const { title } = req.body;
    const { id } = req.params;
    const userId = req.user?.id;
     if (typeof userId !== "string" || !userId.trim()) {
      return res.status(401).json({
        message: "User is unauthorized",
      });
    }
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        message: "Chat Title is required",
      });
    }
    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        message: "Conversation ID is required",
      });
    }

    const updatedChat = await editUserConversationService(title.trim(), id,userId);
    if (!updatedChat) {
      return res.status(404).json({
        message: "No Chat Found",
      });
    }

    const allConversations = await userAllConversation(userId);

    return res.status(200).json({
      message: "Chat Updated Successfully",
      allConversations,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

// DELETE CONVERSATION
export const deleteUserConversationController = async (
  req: Request,
  res: Response,
) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
     if (typeof userId !== "string" || !userId.trim()) {
      return res.status(401).json({
        message: "User is unauthorized",
      });
    }
    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        message: "Conversation ID is required",
      });
    }
    const deletedChat = await deleteUserConversationService(id,userId);
    if (!deletedChat) {
      return res.status(404).json({
        message: "Chat not found",
      });
    }
    const allConversations = await userAllConversation(userId);

    return res.status(200).json({
      message: "Chat deleted successfully",
      allConversations,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
