import type { Request, Response } from "express";
import ollama, { type ChatResponse, type AbortableAsyncIterator } from "ollama";

import {
  getAllChatService,
  saveUserAssistantChatService,
} from "../service/chat.service.js";

import {
  getSelectedModelService,
  getInstalledModels,
} from "../service/modelSelection.service.js";

import { getUserSystemPromptService } from "../service/profile.service.js";

let usage = {
  promptTokens: 0,
  completionTokens: 0,
  totalDuration: 0,
  loadDuration: 0,
  promptEvalDuration: 0,
  evalDuration: 0,
  totalTokens: 0
};

export const getMessageController = async (req: Request, res: Response) => {
  let response: AbortableAsyncIterator<ChatResponse> | null = null;

  const controller = new AbortController();

  const abortGeneration = () => {
    if (!controller.signal.aborted) {
      controller.abort();
    }

    response?.abort();
  };

  res.on("close", () => {
    if (!res.writableEnded) {
      abortGeneration();
    }
  });

  try {
    const { message, conversation_id } = req.body;
    const userId = req.user?.id;

    // Authentication validation
    if (!userId) {
      return res.status(401).json({
        message: "User is unauthorized",
      });
    }

    // Request validation
    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        message: "Message is required",
      });
    }

    if (typeof conversation_id !== "string" || !conversation_id.trim()) {
      return res.status(400).json({
        message: "Conversation ID is required",
      });
    }
    const systemPrompt = await getUserSystemPromptService(userId);
    if (!systemPrompt || !systemPrompt.trim()) {
      return res.status(400).json({
        success: false,
        message: "System prompt is not configured",
        code: "SYSTEM_PROMPT_NOT_CONFIGURED",
      });
    }
    const trimmedMessage = message.trim();

    // Verify conversation ownership
    const existingChats = await getAllChatService(conversation_id, userId);

    if (existingChats === null) {
      return res.status(404).json({
        message: "Conversation not found",
      });
    }

    // Retrieve selected model from database
    const selectedModel = await getSelectedModelService(userId);

    if (!selectedModel) {
      return res.status(400).json({
        success: false,
        message: "No AI model selected. Please select an available model.",
        code: "MODEL_NOT_SELECTED",
      });
    }

    // Verify selected model is still installed
    const installedModels = await getInstalledModels();

    const isModelAvailable = installedModels.some(
      (model) => model.name === selectedModel,
    );

    if (!isModelAvailable) {
      return res.status(409).json({
        success: false,
        message:
          "Your selected model is no longer available. Please select another model.",
        code: "MODEL_NOT_AVAILABLE",
      });
    }


    // Fetch updated conversation history
    const conversationHistory = await getAllChatService(
      conversation_id,
      userId,
    );

    if (conversationHistory === null) {
      return res.status(404).json({
        message: "Conversation not found",
      });
    }

    // Prepare Ollama messages
    const messages = [
      {
        role: "system" as const,
        content: systemPrompt,
      },
      ...conversationHistory.map((chat) => ({
        role: chat.role as "user" | "assistant",
        content: chat.content,
      })),
    ];

    // Start SSE response
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });

    res.flushHeaders();

    // Generate response using database-selected model
    response = await ollama.chat({
      model: selectedModel,
      messages,
      stream: true,
      think: false,
      options: {
        temperature: 0.7, //Balanced creativity and consistency.
        // num_predict: 50, // Controls the maximum number of output tokens.
        // num_ctx: 2048, //Controls the context window available to the model.
      },
    });

    if (controller.signal.aborted) {
      response.abort();
      return;
    }

    let fullReply = "";

    // Stream response chunks
    for await (const part of response) {
      if (controller.signal.aborted || res.destroyed) {
        response.abort();
        return;
      }

      const chunk = part.message?.content;

      if (chunk) {
        fullReply += chunk;

        res.write(`event: message\ndata: ${JSON.stringify({ chunk })}\n\n`);
      }
      if (part.done) {
        usage.loadDuration = part.load_duration;
        usage.evalDuration = part.eval_duration;
        usage.promptEvalDuration = part.prompt_eval_duration;
        usage.promptTokens = part.prompt_eval_count;
        usage.totalDuration = part.total_duration;
        usage.completionTokens = part.eval_count;
      }
    }

    if (controller.signal.aborted || res.destroyed) {
      return;
    }


    // Persist completed assistant response
    if (fullReply.trim()) {
      usage.totalTokens = usage.promptTokens + usage.completionTokens;
      await saveUserAssistantChatService(
        fullReply,
        "assistant",
        conversation_id,
        userId,
       usage,
       selectedModel,
      );

      console.log(usage)
    }

    res.write(
      `event: done\ndata: ${JSON.stringify({
        success: true,
        usage,
        model: selectedModel,
      })}\n\n`,
    );

    res.end();
  } catch (error: unknown) {
    if (error instanceof Error && error.name === "AbortError") {
      return;
    }

    console.error("Ollama streaming error:", error);

    if (res.headersSent) {
      if (!res.destroyed && !res.writableEnded) {
        res.write(
          `event: server-error\ndata: ${JSON.stringify({
            message: "Something went wrong while generating the response.",
            fatal: true,
          })}\n\n`,
        );

        res.end();
      }
    } else if (!res.destroyed) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }
};
