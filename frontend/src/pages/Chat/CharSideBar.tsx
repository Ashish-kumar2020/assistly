import { Plus, Search, MessageSquare } from "lucide-react";

const conversations = [
  {
    group: "Today",
    items: [
      "React Hooks explanation",
      "TypeScript generics",
    ],
  },
  {
    group: "Yesterday",
    items: [
      "Node.js architecture",
      "Understanding Redis",
    ],
  },
  {
    group: "Previous 7 days",
    items: [
      "React performance optimization",
      "PostgreSQL indexing",
      "System design fundamentals",
    ],
  },
];

const ChatSidebar = () => {
  return (
    <aside className="hidden w-[260px] shrink-0 flex-col border-r border-white/10 bg-[#171717] px-4 py-4 md:flex">

      {/* Sidebar header */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold tracking-tight text-white">
          Lumora
        </h2>

        <button className="flex items-center gap-1 rounded-full border border-white/10 px-3 py-1.5 text-xs text-neutral-300 transition hover:bg-white/10">
          <Plus size={13} />
          New chat
        </button>
      </div>

      {/* Search */}
      <div className="mt-6 flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-[#202020] px-3">
        <Search size={15} className="text-neutral-500" />

        <input
          placeholder="Search chats..."
          className="w-full bg-transparent text-xs text-white outline-none placeholder:text-neutral-500"
        />
      </div>

      {/* Conversation history */}
      <div className="mt-6 flex-1 space-y-6 overflow-y-auto">

        {conversations.map((group) => (
          <section key={group.group}>
            <p className="mb-2 px-2 text-[11px] font-medium text-neutral-500">
              {group.group}
            </p>

            <div className="space-y-1">
              {group.items.map((item, index) => (
                <button
                  key={item}
                  className={`flex w-full items-center gap-2 truncate rounded-md px-2 py-2 text-left text-xs transition ${
                    group.group === "Today" && index === 0
                      ? "border border-[#A34F16]/40 bg-[#A34F16]/10 text-white"
                      : "text-neutral-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <MessageSquare
                    size={13}
                    className="shrink-0 opacity-60"
                  />
                  <span className="truncate">{item}</span>
                </button>
              ))}
            </div>
          </section>
        ))}

      </div>

      {/* User profile */}
      <div className="mt-4 border-t border-white/10 pt-4">
        <p className="text-xs font-medium text-neutral-300">
          Personal Studio
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          Ashish Kumar Singh
        </p>
      </div>
    </aside>
  );
};

export default ChatSidebar;