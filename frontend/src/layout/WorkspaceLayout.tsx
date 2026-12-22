import ChatSidebar from "@/pages/Chat/CharSideBar";
import NavigationRail from "./NavigationRail";
import ChatWorkspace from "@/pages/Chat/CharWorkspace";
import { useState } from "react";

const WorkspaceLayout = () => {
  const [activeConversationId, setActiveConversationId] = useState<string>("");
  return (
    <main className="flex h-dvh overflow-hidden bg-[#0A0A0A] text-white">
      <NavigationRail />

      <ChatSidebar
        activeConversationId={activeConversationId}
        setActiveConversationId={setActiveConversationId}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <ChatWorkspace activeConversationId={activeConversationId} />
      </div>
    </main>
  );
};

export default WorkspaceLayout;
