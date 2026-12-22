import {
  getAllConversationAPI,
  editUserConversationAPI,
  deleteUserConversationAPI,
  createConversationAPI,
} from "@/api/conversation.api";
import type { ALL_CONVERSATION, HOOK_PROP } from "@/types/chat.types";
import { useEffect, useState } from "react";

const useConverstaions = () => {
  const [conversations, setConversations] = useState<ALL_CONVERSATION[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState("");

  async function createNewChat(title: string) {
    try {
      setLoading(true);
      setError("");
      const response = await createConversationAPI(title);
      setConversations(response.allConversations);
      return response.allConversations
    } catch (error) {
      if (error instanceof Error) {
        console.error(error.message);
        setError(error.message);
      }
    } finally {
      setLoading(false);
    }
  }

  async function fetchConversations() {
    try {
      setLoading(true);
      setError("");
      const response = await getAllConversationAPI();
      setConversations(response.allConversations);
    } catch (error) {
      if (error instanceof Error) {
        console.error(error.message);
        setError(error.message);
      }
    } finally {
      setLoading(false);
    }
  }

  async function editConversation({ updatedChatName, toggleId }: HOOK_PROP) {
    try {
      setLoading(true);
      setError("");
      const title = updatedChatName;
      if (toggleId === null) return;
      const id = toggleId;
      const response = await editUserConversationAPI(title, id);
      setConversations(response.allConversations);
    } catch (error) {
      if (error instanceof Error) {
        console.error(error.message);
        setError(error.message);
      }
    } finally {
      setLoading(false);
    }
  }

  async function deleteUserConversation(id: string) {
    try {
      setLoading(true);
      setError("");
      const response = await deleteUserConversationAPI(id);
      setConversations(response.allConversations);
    } catch (error) {
      if (error instanceof Error) {
        console.error(error.message);
        setError(error.message);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchConversations();
  }, []);

  return {
    loading,
    conversations,
    error,
    fetchConversations,
    editConversation,
    deleteUserConversation,
    createNewChat,
  };
};

export default useConverstaions;
