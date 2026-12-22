import { X } from "lucide-react";
import { useState } from "react";

type CreateChatModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (title: string) => void;
};

const ChatModal = ({
  isOpen,
  onClose,
  onCreate,
}: CreateChatModalProps) => {
  const [chatName, setChatName] = useState<string>("");

  if (!isOpen) return null;

  const handleCreate = () => {
    const trimmedName = chatName.trim();

    if (!trimmedName) return;

    onCreate(trimmedName);
    setChatName("");
  };

  const handleClose = () => {
    setChatName("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#171717] p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">
            Create new chat
          </h2>

          <button
            onClick={handleClose}
            className="cursor-pointer rounded-md p-1 text-neutral-400 transition hover:bg-white/10 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <p className="mt-2 text-xs text-neutral-400">
          Give your conversation a name to get started.
        </p>

        <div className="mt-5">
          <label className="mb-2 block text-xs font-medium text-neutral-300">
            Chat name
          </label>

          <input
            type="text"
            autoFocus
            value={chatName}
            onChange={(e) => setChatName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            placeholder="e.g. React performance optimization"
            className="w-full rounded-lg border border-white/10 bg-[#242424] px-3 py-2.5 text-sm text-white outline-none placeholder:text-neutral-500 focus:border-neutral-500"
          />
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={handleClose}
            className="cursor-pointer rounded-lg border border-white/10 px-4 py-2 text-xs text-neutral-300 transition hover:bg-white/5"
          >
            Cancel
          </button>

          <button
            onClick={handleCreate}
            disabled={!chatName.trim()}
            className="cursor-pointer rounded-lg bg-white px-4 py-2 text-xs font-medium text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Create chat
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatModal;