import { getAllUserAssistantChat, saveUserAssistantChatAPI, updateAssistantChat } from "@/api/conversation.api";
import type { CHAT_DATA } from "@/types/chat.types";
import { useState } from "react";

const useChats = () => {
  const [chat, setChat] = useState<CHAT_DATA[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState("");

  async function saveChats(
  content: string,
  role: "user" | "assistant",
  conversation_id: string,
) {
  try {
    setLoading(true);
    setError("");

    const response = await saveUserAssistantChatAPI(
      content,
      role,
      conversation_id,
    );

    return response.userChats;

  } catch (error) {
    if (error instanceof Error) {
      console.error(error.message);
      setError(error.message);
      throw error;
    }
    throw error;
  } finally {
    setLoading(false);
  }
}

  async function fetchChats(conversation_id: string) {
    try {
      setLoading(true);
      setError("");
      const response = await getAllUserAssistantChat(conversation_id);
      setChat(response.userChats);
    } catch (error) {
      if (error instanceof Error) {
        console.error(error.message);
        setError(error.message);
      }
    } finally {
      setLoading(false);
    }
  }

  async function editChats(id: string, content: string){
    try {
       setLoading(true);
      setError("");
      const response = await updateAssistantChat(id, content);
      setChat((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, content: response.userChats.content }
          : item
      )
    );

    } catch (error) {
      if (error instanceof Error) {
        console.error(error.message);
        setError(error.message);
      }
    }finally {
      setLoading(false);
    }
  }

  return {
    loading,
    chat,
    error,
    saveChats,
    fetchChats,
    editChats
  };
};

export default useChats;
