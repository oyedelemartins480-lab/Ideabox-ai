import { User } from "../types";
import { Sparkles, LogOut, FileText, Lightbulb } from "lucide-react";

interface NavbarProps {
  user: User;
  activeScreen: "dump" | "ideas" | "refine" | "roadmap";
  onScreenChange: (screen: "dump" | "ideas" | "refine" | "roadmap") => void;
  onLogout: () => void;
}

export default function Navbar({ user, activeScreen, onScreenChange, onLogout }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-app-border bg-white px-4 sm:px-8 py-5">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <button 
          onClick={() => onScreenChange("dump")}
          className="flex items-center gap-3 group focus:outline-none cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-brand flex items-center justify-center text-white shadow-lg shadow-brand/10 group-hover:scale-105 transition-transform duration-200">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="text-left">
            <span className="block font-sans text-xl font-bold tracking-tight text-app-dark">IdeaBox</span>
            <span className="block text-[9px] font-bold tracking-wider uppercase text-app-muted font-sans">Spark Companion</span>
          </div>
        </button>

        {/* Navigation Tabs (Underline styled like design HTML) */}
        <nav className="flex items-center gap-6 sm:gap-8">
          <button
            onClick={() => onScreenChange("dump")}
            className={`flex items-center gap-1.5 pb-1 font-semibold text-sm transition-all duration-200 cursor-pointer focus:outline-none ${
              activeScreen === "dump"
                ? "text-brand border-b-2 border-brand"
                : "text-app-muted hover:text-app-dark"
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            <span className="hidden sm:inline">Dump Pad</span>
          </button>

          <button
            onClick={() => onScreenChange("ideas")}
            className={`flex items-center gap-1.5 pb-1 font-semibold text-sm transition-all duration-200 cursor-pointer focus:outline-none ${
              activeScreen === "ideas" || activeScreen === "refine" || activeScreen === "roadmap"
                ? "text-brand border-b-2 border-brand"
                : "text-app-muted hover:text-app-dark"
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>My Ideas</span>
          </button>
        </nav>

        {/* User Badge & Logout */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex flex-col text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-app-muted leading-tight">Curator</p>
            <p className="text-sm font-semibold text-app-dark leading-normal">{user.username}</p>
          </div>
          
          <div className="w-9 h-9 rounded-full bg-app-tag border-2 border-white flex items-center justify-center text-app-dark font-sans font-bold text-sm shadow-sm">
            {user.username.charAt(0).toUpperCase()}
          </div>

          <button
            onClick={onLogout}
            title="Log Out of your IdeaBox"
            className="p-2 rounded-lg text-app-muted hover:bg-red-50 hover:text-red-600 transition-colors duration-200 focus:outline-none"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
