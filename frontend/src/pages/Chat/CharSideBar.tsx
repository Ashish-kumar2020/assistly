import useConverstaions from "@/hooks/useConversation";

import {
  Plus,
  Search,
  Pencil,
  Trash,
  MessageSquare,
  Check,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import ChatModal from "./ChatModal";
import type { ALL_CONVERSATION, CHATSIDEBAR_PROP } from "@/types/chat.types";

const ChatSidebar = ({
  activeConversationId,
  setActiveConversationId,
}: CHATSIDEBAR_PROP) => {
  
  const {
    conversations,
    loading,
    error,
    editConversation,
    deleteUserConversation,
    createNewChat,
  } = useConverstaions();

  const [toggleId, setToggleId] = useState<string | null>(null);
  const [updatedChatName, setUpdatedChatName] = useState<string>("");
  const [currConversation, setcurrConversation] = useState<ALL_CONVERSATION[]>(
    [],
  );
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [searchChat, setSearchChat] = useState<string>("");
  const handleToggleEdit = (id: string, title: string) => {
    setToggleId((prev) => (prev === id ? null : id));
    setUpdatedChatName(title);
  };

  const handleCancelUpdate = () => {
    setToggleId(null);
  };

  const handleUpdateChat = async () => {
    await editConversation({ updatedChatName, toggleId });
    setToggleId(null);
  };

  const handleDeleteChat = async (id: string) => {
    await deleteUserConversation(id);
  };

  const toggleChatModal = () => {
    setIsModalOpen((prev) => !prev);
  };

  const handleAddNewChat = async (title: string) => {
    console.log("New chat:", title);
    // setNewChatName(title);
    const newConversation = await createNewChat(title);
    if (newConversation) {
      setIsModalOpen(false);
      setActiveConversationId(newConversation.id);
    }
  };

  const handleActiveChatScreen = (id: string) => {
    setActiveConversationId(id);
  };

  const handleSearchChat = (searched: string) => {
    setSearchChat(searched);
    const filteredSearch = conversations.filter((con) =>
      con.title.toLowerCase().includes(searched.trim().toLowerCase()),
    );
    setcurrConversation(filteredSearch);
  };

  useEffect(() => {
    setcurrConversation(conversations);
  }, [conversations]);

  return (
    <aside className="hidden w-65 shrink-0 flex-col border-r border-white/10 bg-[#171717] px-4 py-4 md:flex">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold tracking-tight text-white">
          Lumora
        </h2>

        <button
          className="flex cursor-pointer items-center gap-1 rounded-full border border-white/10 px-3 py-1.5 text-xs text-neutral-300 transition hover:bg-white/10"
          onClick={toggleChatModal}
        >
          <Plus size={13} />
          New chat
        </button>
      </div>

      <div className="mt-6 flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-[#202020] px-3">
        <Search size={15} className="text-neutral-500" />

        <input
          placeholder="Search chats..."
          className="w-full bg-transparent text-xs text-white outline-none placeholder:text-neutral-500"
          value={searchChat}
          onChange={(e) => handleSearchChat(e.target.value)}
        />
      </div>

      <div className="mt-6 flex-1 space-y-2 overflow-y-auto">
        {loading && (
          <p className="px-2 text-xs text-neutral-500">
            Loading conversations...
          </p>
        )}

        {!loading && error && (
          <p className="px-2 text-xs text-red-400">{error}</p>
        )}

        {!loading && !error && conversations.length === 0 && (
          <p className="px-2 text-xs text-neutral-500">No conversations yet.</p>
        )}

        {!loading &&
          !error &&
          currConversation.map((conversation) => (
            <div
              key={conversation.id}
              className={`flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-xs transition ${
                activeConversationId === conversation.id
                  ? "bg-white/10 text-white"
                  : "text-neutral-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <MessageSquare size={13} className="shrink-0 opacity-60" />

              <div
                className="min-w-0 flex-1 cursor-pointer"
                onClick={() => handleActiveChatScreen(conversation.id)}
              >
                {toggleId === conversation.id ? (
                  <input
                    type="text"
                    value={updatedChatName}
                    onChange={(e) => setUpdatedChatName(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    autoFocus
                    className="w-full min-w-0 rounded border border-white/20 bg-[#252525] px-2 py-1 text-xs text-white outline-none focus:border-neutral-400"
                  />
                ) : (
                  <span>{conversation.title}</span>
                )}
              </div>

              <span className="flex shrink-0 items-center gap-2">
                {toggleId === conversation.id ? (
                  <>
                    <Check
                      onClick={handleUpdateChat}
                      width={14}
                      className="cursor-pointer hover:text-red-400"
                    />
                    <X
                      onClick={handleCancelUpdate}
                      width={14}
                      className="cursor-pointer hover:text-red-400"
                    />
                  </>
                ) : (
                  <Pencil
                    onClick={() =>
                      handleToggleEdit(conversation.id, conversation.title)
                    }
                    width={14}
                    className="cursor-pointer hover:text-red-400"
                  />
                )}
                <Trash
                  onClick={() => handleDeleteChat(conversation.id)}
                  width={14}
                  className="cursor-pointer hover:text-red-400"
                />
              </span>
            </div>
          ))}
      </div>

      <div className="mt-4 border-t border-white/10 pt-4">
        <p className="text-xs font-medium text-neutral-300">Personal Studio</p>
        <p className="mt-1 text-xs text-neutral-500">Ashish Kumar Singh</p>
      </div>

      {isModalOpen && (
        <ChatModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onCreate={(title) => {
            handleAddNewChat(title);
          }}
        />
      )}
    </aside>
  );
};

export default ChatSidebar;
