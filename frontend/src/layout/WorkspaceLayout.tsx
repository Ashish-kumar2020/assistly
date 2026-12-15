import ChatSidebar from "@/pages/Chat/CharSideBar";
import NavigationRail from "./NavigationRail";
import ChatWorkspace from "@/pages/Chat/CharWorkspace";



const WorkspaceLayout = () => {
  return (
    <main className="flex h-dvh overflow-hidden bg-[#0A0A0A] text-white">

      <NavigationRail />

      <ChatSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <ChatWorkspace />
      </div>

    </main>
  );
};

export default WorkspaceLayout;