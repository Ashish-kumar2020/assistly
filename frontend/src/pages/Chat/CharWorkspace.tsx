import sendMessage from "@/hooks/useSSE";
import {
  ChevronDown,
  Sparkles,
  Share2,
  MoreHorizontal,
  Square,
  RefreshCw,
  Paperclip,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import MarkdownRenderer from "./MarkdownRenderer";
import type { CHATWORKSPACE_PROP } from "@/types/chat.types";
import useChats from "@/hooks/useChat";
import useFileUploads from "@/hooks/useFileUpload";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const ChatWorkspace = ({ activeConversationId }: CHATWORKSPACE_PROP) => {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isWaitingForFirstChunk, setIsWaitingForFirstChunk] =
    useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef<boolean>(true);

  const abortControllerRef = useRef<AbortController | null>(null);

  const { chat, fetchChats, saveChats, editChats } = useChats();
  const isGenerationInProgress = useRef(false);

  const [selectedDocuments, setSelectedDocuments] = useState<File[]>([]);
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const {
    uploadFile,
    loading: isUploading,
    fileUploadData,
    error: uploadError,
  } = useFileUploads();

  const handleSendMessage = async () => {
    if (isGenerationInProgress.current) return;
    if (!message.trim()) return;
    if (!activeConversationId) return;

    isGenerationInProgress.current = true;

    setIsGenerating(true);
    setIsWaitingForFirstChunk(true);
    setError(null);

    const userMessage = message;
    let assistantContent = "";

    const userId = crypto.randomUUID();
    const assistantId = crypto.randomUUID();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setMessage("");

    try {
      // 1. Save user message
      await saveChats(userMessage, "user", activeConversationId);

      // 3. Add messages to UI
      setMessages((prev) => [
        ...prev,
        { id: userId, role: "user", content: userMessage },
        { id: assistantId, role: "assistant", content: "" },
      ]);

      // 4. Call separate prompt API
      await sendMessage({
        message: userMessage,
        conversation_id: activeConversationId,

        url: "http://localhost:4000/user-prompt/prompt",
        signal: controller.signal,

        onChunk: (chunk) => {
          assistantContent += chunk;

          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantId
                ? { ...msg, content: assistantContent }
                : msg,
            ),
          );

          setIsWaitingForFirstChunk(false);
        },
      });
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        setError(error.message);
      }
    } finally {
      if (assistantContent.trim()) {
        await saveChats(assistantContent, "assistant", activeConversationId);
      }

      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }

      setIsGenerating(false);
      setIsWaitingForFirstChunk(false);
      isGenerationInProgress.current = false;
    }
  };

  const handleStopGeneration = () => {
    abortControllerRef.current?.abort();

    setIsGenerating(false);
    setIsWaitingForFirstChunk(false);
  };

  const handleScroll = () => {
    const container = containerRef.current;
    if (!container) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    isNearBottomRef.current = distanceFromBottom <= 50;
  };

  const handleRegenerate = async (mess: ChatMessage[]) => {
    if (mess.length < 2) return;
    if (isGenerationInProgress.current) return;

    const assistantMessage = mess[mess.length - 1];
    const userMessage = mess[mess.length - 2];

    if (assistantMessage.role !== "assistant" || userMessage.role !== "user") {
      return;
    }

    isGenerationInProgress.current = true;
    abortControllerRef.current = new AbortController();
    setIsWaitingForFirstChunk(true);
    const updatedMessages = mess.map((msg) =>
      msg.id === assistantMessage.id ? { ...msg, content: "" } : msg,
    );
    setMessages(updatedMessages);
    setIsGenerating(true);
    setError(null);
    const controller = new AbortController();
    abortControllerRef.current = controller;
    try {
      let finalMessage = "";
      await sendMessage({
        message: userMessage.content,
        conversation_id: activeConversationId,
        url: "http://localhost:4000/user-prompt/prompt",
        onChunk: (chunk) => {
          finalMessage += chunk;
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessage.id
                ? { ...msg, content: msg.content + chunk }
                : msg,
            ),
          );
          setIsWaitingForFirstChunk(false);
        },
        signal: controller.signal,
      });
      const assistantData = {
        content: finalMessage,

        id: assistantMessage.id,
      };
      await editChats(assistantData.id, assistantData.content);
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        setError(error.message);
      }
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }

      setIsGenerating(false);
      setIsWaitingForFirstChunk(false);
      isGenerationInProgress.current = false;
    }
    console.log("Assistant:", assistantMessage);
    console.log("User:", userMessage);
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);

    if (files.length === 0) return;

    try {
      setError(null);

      const response = await uploadFile(files);

      if (response.status === "failed") {
        setError(response.message);
        return;
      }

      if (response.status === "partial_success") {
        setError(response.message);
        console.warn("Upload failures:", response.failures);
      }

      console.log("Uploaded files:", response.data.documentURL);
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      }
    } finally {
      e.target.value = "";
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (container && isNearBottomRef.current) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMessage("");
    setMessages([]);
  }, [activeConversationId]);

  useEffect(() => {
    if (!activeConversationId) return;

    fetchChats(activeConversationId);
  }, [activeConversationId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMessages(
      chat.map((item) => ({
        id: item.id,
        role: item.role,
        content: item.content,
      })),
    );
  }, [chat]);

  return (
    <section className="flex h-full min-w-0 flex-col bg-[#0D0D0D] text-white">
      {/* Header */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 px-5">
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 rounded-full border border-white/10 bg-[#1B1B1B] px-3 py-1.5 text-xs text-neutral-300">
            <Sparkles size={14} className="text-[#D28A50]" />
            Qwen 3 1.7B
            <ChevronDown size={13} />
          </button>

          <span className="text-xs text-neutral-500">New conversation</span>
        </div>

        <div className="flex items-center gap-4 text-neutral-400">
          <button aria-label="Share">
            <Share2 size={17} />
          </button>
          <button aria-label="More">
            <MoreHorizontal size={19} />
          </button>
        </div>
      </header>

      {/* Conversation area */}
      <div
        className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-8"
        ref={containerRef}
        onScroll={handleScroll}
      >
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8">
          {messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <div className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-[#202020]">
                <Sparkles size={25} className="text-[#D28A50]" />
              </div>

              <h1 className="text-xl font-semibold tracking-tight">
                What can I help you with?
              </h1>

              <p className="mt-2 text-sm text-neutral-500">
                Ask anything. Let's start a conversation.
              </p>
            </div>
          ) : (
            messages.map((msg, index) => (
              <div
                key={msg.id}
                className={`flex w-full ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role === "user" ? (
                  <div className="max-w-[85%] rounded-2xl bg-[#202020] px-5 py-3 text-sm leading-7 text-neutral-100  wrap-break-word">
                    {msg.content}
                  </div>
                ) : (
                  <div className="flex w-full max-w-[90%] items-start gap-3">
                    <div className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#352316]">
                      <Sparkles size={16} className="text-[#D28A50]" />
                      {isWaitingForFirstChunk &&
                        msg.role === "assistant" &&
                        index === messages.length - 1 && (
                          <div className="flex items-center gap-1">
                            <span className="size-1.5 animate-bounce rounded-full bg-[#D28A50]" />
                            <span className="size-1.5 animate-bounce rounded-full bg-[#D28A50] animation-delay-150" />
                            <span className="size-1.5 animate-bounce rounded-full bg-[#D28A50] animation-delay-300" />
                          </div>
                        )}
                    </div>

                    <div className="min-w-0 flex-1  wrap-break-word text-sm leading-7 text-neutral-200">
                      <MarkdownRenderer content={msg.content} />
                      {!isGenerating &&
                        msg.role === "assistant" &&
                        index === messages.length - 1 && (
                          <button
                            className="mt-3 cursor-pointer inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#1B1B1B] px-3 py-1.5 text-xs font-medium text-neutral-400 transition-colors hover:border-[#D28A50]/40 hover:bg-[#292019] hover:text-[#D28A50]"
                            onClick={() => handleRegenerate(messages)}
                          >
                            <RefreshCw size={13} />
                            Regenerate
                          </button>
                        )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {error && (
        <div className="mx-auto mb-3 flex w-full max-w-3xl items-center justify-between rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <span>{error}</span>
          <button
            onClick={() => setError(null)}
            className="ml-3 text-xs hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Composer */}
      {uploadError && (
        <p className="mt-2 text-xs text-red-400">{uploadError}</p>
      )}
      <footer className="shrink-0 px-5 pb-5">
        <div className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-[#1B1B1B] p-4 transition-colors focus-within:border-white/20">
          <textarea
            rows={2}
            placeholder="Ask Lumora anything..."
            className="w-full resize-none bg-transparent text-sm text-white outline-none placeholder:text-neutral-500"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
          />

          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <input
                type="file"
                id="documents"
                name="documents"
                accept=".pdf,image/png,image/jpeg"
                multiple
                className="sr-only"
                disabled={isUploading}
                onChange={handleUploadFile}
              />

              <label
                htmlFor="documents"
                className={`inline-flex items-center justify-center rounded-lg p-2 ${
                  isUploading
                    ? "cursor-not-allowed opacity-50"
                    : "cursor-pointer text-neutral-400 hover:bg-white/10 hover:text-white"
                }`}
                title="Attach files"
              >
                <Paperclip size={16} />
              </label>

              {isUploading && (
                <div className="flex items-center gap-2 text-xs text-neutral-400">
                  <span className="size-3 animate-spin rounded-full border-2 border-neutral-600 border-t-[#D28A50]" />
                  Uploading files...
                </div>
              )}
            </div>

            {isGenerating ? (
              <button
                onClick={handleStopGeneration}
                aria-label="Stop generation"
              >
                <Square size={13} fill="currentColor" />
              </button>
            ) : (
              <button
                onClick={handleSendMessage}
                disabled={!message.trim() || isUploading}
              >
                ↑
              </button>
            )}
          </div>
        </div>
      </footer>
    </section>
  );
};

export default ChatWorkspace;
