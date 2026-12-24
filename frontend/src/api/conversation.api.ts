import type {
  ASSISTANT_USER_CHAT,
  CONVERSATION_RESPONSE,
} from "@/types/chat.types";

const BASE_URL = "http://localhost:4000";

export const createConversationAPI = async (title: string) => {
  const response = await fetch(`${BASE_URL}/conversation`, {
    method: "POST",
     credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title }),
  });

  if (!response.ok) {
    throw new Error("Failed to create converstaion");
  }
  return response.json();
};

export const getAllConversationAPI =
  async (): Promise<CONVERSATION_RESPONSE> => {
    const response = await fetch(`${BASE_URL}/conversation`, {
      method: "GET",
       credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch conversation");
    }
    return response.json();
  };

export const editUserConversationAPI = async (
  title: string,
  id: string,
): Promise<CONVERSATION_RESPONSE> => {
  const response = await fetch(`${BASE_URL}/conversation/${id}`, {
    method: "PATCH",
     credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title }),
  });
  if (!response.ok) {
    throw new Error("Failed to update conversation");
  }
  return response.json();
};

export const deleteUserConversationAPI = async (
  id: string,
): Promise<CONVERSATION_RESPONSE> => {
  const response = await fetch(`${BASE_URL}/conversation/${id}`, {
    method: "DELETE",
     credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (!response.ok) {
    throw new Error("Failed to delete conversation");
  }
  return response.json();
};

export const saveUserAssistantChatAPI = async (
  content: string,
  role: "user" | "assistant",
  converstaion_id: string,
): Promise<ASSISTANT_USER_CHAT> => {
  const newChat = {
    content,
    role,
  };
  const response = await fetch(`${BASE_URL}/chats/${converstaion_id}`, {
    method: "POST",
     credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(newChat),
  });
  if (!response.ok) {
    throw new Error("Failed to Save Chat");
  }
  return response.json();
};

export const getAllUserAssistantChat = async (
  conversation_id: string,
): Promise<ASSISTANT_USER_CHAT> => {
  const response = await fetch(`${BASE_URL}/chats/${conversation_id}`, {
    method: "GET",
     credentials: "include",
  });
  if (!response.ok) {
    throw new Error("Failed to fetch conversation");
  }
  return response.json();
};

export const updateAssistantChat = async (id: string, content: string) => {
  const response = await fetch(`${BASE_URL}/chats/${id}`, {
    method: "PATCH",
     credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ content }),
  });
  if(!response.ok){
    throw new Error("Failed to update assistant message");
  }
  return response.json()
};
