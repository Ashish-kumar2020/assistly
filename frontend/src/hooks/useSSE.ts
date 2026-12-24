type API_PROP = {
  message: string;
  url: string;
  onChunk: (chunk: string) => void;
  signal: AbortSignal
  conversation_id: string
};

const sendMessage = async ({ message, url, onChunk,signal, conversation_id}: API_PROP) => {
  // const controller = new AbortController();
  // const signal = controller.signal;
  try {
    const response = await fetch(url, {
      method: "POST",
       credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message,conversation_id }),
      signal,
    });
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }
    console.log(response.body);
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) {
      throw new Error("Response stream is unavailable");
    }
    let buffer = "";
    let finalResponse = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const text = decoder.decode(value, { stream: true });
      buffer += text;
      const parts = buffer.split("\n\n");
      buffer = parts.pop() ?? "";
      for (const part of parts) {
        // console.log("Complete event :", part);
        const [eventPart, dataPart] = part.split("data:");
        const eventName = eventPart.replace("event:", "").trim();
        const data = dataPart?.trim();

        // console.log(eventName, data);

        if (eventName === "message" && data) {
          const parsedMessage = JSON.parse(data);
          // console.log(parsedMessage.chunk)
          finalResponse += parsedMessage.chunk;
          onChunk(parsedMessage.chunk);
        }
        if (eventName === "done") {
          console.log("DOne");
        }
      }
    }
    console.log(finalResponse);
  } catch (error) {
    if (error instanceof Error && error.name !== "AbortError") {
      console.log(error.message);
    }
  }
};

export default sendMessage;
