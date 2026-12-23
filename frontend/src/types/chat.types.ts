export type ALL_CONVERSATION = {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
};

export type CHAT_DATA = {
  id: string;
  content: string;
  created_at: string;
  role: "user" | "assistant"
}

export type CONVERSATION_RESPONSE = {
  message: string;
  allConversations: ALL_CONVERSATION[];
};

export type EDIT_CONVERSATION_RESPONSE = {
  message: string;
  updatedConversation: ALL_CONVERSATION[];
};

export type DELETE_CONVERSATION_RESPONSE = {
    message: string;
    deletedConversation: ALL_CONVERSATION[];
}


export type HOOK_PROP = {
    toggleId: string |null,
    updatedChatName: string
}

export type CHATWORKSPACE_PROP = {
  activeConversationId: string
}
export type CHATSIDEBAR_PROP = {
  activeConversationId: string,
  setActiveConversationId: React.Dispatch<React.SetStateAction<string>>
}


export type ASSISTANT_USER_CHAT = {
  message: string,
  userChats: CHAT_DATA[]
}

export type EDIT_ASSISTANT_CHAT = {
  message: string,
  userChats: CHAT_DATA[]
}