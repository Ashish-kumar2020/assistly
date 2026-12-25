import {
  Sparkles,
  PanelLeft,
  SquarePen,
  Bookmark,
  Settings2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const NavigationRail = () => {

  const navigate = useNavigate();

  const handleSettingPage = () => {
    navigate("/settings")
  }
 
  return (
    <aside className="hidden w-14 shrink-0 flex-col items-center border-r border-white/10 bg-[#111111] py-4 sm:flex">

      {/* Logo */}
      <button className="flex size-9 items-center justify-center rounded-xl bg-[#A34F16] text-white">
        <Sparkles size={19} />
      </button>

      {/* Navigation */}
      <nav className="mt-8 flex flex-col items-center gap-5">
        <button className="rounded-lg p-2 text-neutral-400 transition hover:bg-white/10 hover:text-white">
          <PanelLeft size={19} />
        </button>

        <button className="rounded-lg p-2 text-neutral-400 transition hover:bg-white/10 hover:text-white">
          <SquarePen size={19} />
        </button>

        <button className="rounded-lg p-2 text-neutral-400 transition hover:bg-white/10 hover:text-white">
          <Bookmark size={19} />
        </button>
      </nav>

      {/* Bottom actions */}
      <div className="mt-auto flex flex-col items-center gap-5">
        <button className="cursor-pointer rounded-lg p-2 text-neutral-400 hover:bg-white/10 hover:text-white" onClick={handleSettingPage}>
          <Settings2 size={19} />
        </button>

        <div className="flex size-8 items-center justify-center rounded-full border border-white/10 bg-[#292929] text-xs text-neutral-300">
          AK
        </div>
      </div>
    </aside>
  );
};

export default NavigationRail;