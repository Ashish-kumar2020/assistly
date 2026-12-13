import type { Request, Response } from "express";

import ollama from "ollama";

const chatHistory = [
  { role: "system", content: "You are a helpful, concise assistant" },
];

export const getMessageController = async (req: Request, res: Response) => {
  try {
    const { message } = req.body;
    // console.log(message)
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

    const response = await ollama.chat({
      model: process.env.OLLAMA_MODEL || "qwen3:1.7b",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant. Always respond strictly in English.",
        },
        ...chatHistory
       
      ],
      stream: true,
      
      think: false,
    });

    let fullReply = "";
    for await (const part of response) {
      const chunk = part.message?.content;
      if (chunk) {
        fullReply += chunk;
        console.log(chunk);
        res.write(`event: message\ndata: ${JSON.stringify({ chunk })}\n\n`);
      }
    }

    chatHistory.push({ role: "assistant", content: fullReply });
    console.log(fullReply);

    res.write(`event: done\ndata: ${JSON.stringify({ success: true })}\n\n`);
    res.end();
  } catch (error: unknown) {
    console.error("Ollama streaming error:", error);

    if (res.headersSent) {
      const payload = JSON.stringify({
        message: "Something went wrong while generating the response.",
        fatal: true,
      });

      if (!res.writableEnded) {
        res.write(`event: server-error\ndata: ${payload}\n\n`);
        res.end();
      }
    } else {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  }
};
