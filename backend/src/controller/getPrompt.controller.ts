
import type { Request, Response } from "express";
import ollama, {
  type ChatResponse,
  type AbortableAsyncIterator,
} from "ollama";

const chatHistory = [
  { role: "system", content: "You are a helpful, concise assistant" },
];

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
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        message: "Message is required",
      });
    }

    chatHistory.push({ role: "user", content: message });

    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });

    res.flushHeaders();

    response = await ollama.chat({
      model: process.env.OLLAMA_MODEL || "qwen3:1.7b",
      messages: chatHistory,
      stream: true,
      think: false,
    });

    // Handle disconnect before Ollama returned the stream.
    if (controller.signal.aborted) {
      response.abort();
      return;
    }

    let fullReply = "";

    for await (const part of response) {
      if (controller.signal.aborted || res.destroyed) {
        response.abort();
        return;
      }

      const chunk = part.message?.content;

      if (chunk) {
        fullReply += chunk;
        console.log(chunk)
        res.write(
          `event: message\ndata: ${JSON.stringify({ chunk })}\n\n`
        );
      }
    }

    if (controller.signal.aborted || res.destroyed) {
      return;
    }

    chatHistory.push({
      role: "assistant",
      content: fullReply,
    });


    res.write(
      `event: done\ndata: ${JSON.stringify({ success: true })}\n\n`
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
          })}\n\n`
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
