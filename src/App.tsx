import { useState, useEffect } from "react";
import { User, Idea } from "./types";
import { getCurrentUser, setCurrentUser, seedTestUserIfNeeded } from "./utils/storage";
import Navbar from "./components/Navbar";
import AuthScreen from "./components/AuthScreen";
import DumpPad from "./components/DumpPad";
import MyIdeas from "./components/MyIdeas";
import RefineChat from "./components/RefineChat";
import RoadmapView from "./components/RoadmapView";

export default function App() {
  const [currentUser, setSessionUser] = useState<User | null>(null);
  const [activeScreen, setActiveScreen] = useState<"dump" | "ideas" | "refine" | "roadmap">("dump");
  const [selectedIdea, setSelectedIdea] = useState<Idea | null>(null);

  // Auto-seed and check current session on initialization
  useEffect(() => {
    seedTestUserIfNeeded();
    const user = getCurrentUser();
    if (user) {
      setSessionUser(user);
    }
  }, []);

  const handleAuthSuccess = (user: User) => {
    setSessionUser(user);
    setActiveScreen("dump");
  };

  const handleLogout = () => {
    if (confirm("Would you like to log out of your IdeaBox session? All records are safe in your browser.")) {
      setCurrentUser(null);
      setSessionUser(null);
      setSelectedIdea(null);
      setActiveScreen("dump");
    }
  };

  const handleNavigateScreen = (screen: "dump" | "ideas" | "refine" | "roadmap") => {
    setActiveScreen(screen);
    if (screen === "dump") {
      setSelectedIdea(null);
    }
  };

  const handleRefineIdea = (idea: Idea) => {
    setSelectedIdea(idea);
    setActiveScreen("refine");
  };

  const handleViewRoadmap = (idea: Idea) => {
    setSelectedIdea(idea);
    setActiveScreen("roadmap");
  };

  const handleRoadmapGenerated = (updatedIdea: Idea) => {
    setSelectedIdea(updatedIdea);
    setActiveScreen("roadmap");
  };

  // If user is not yet logged in, show cozy welcome sign-in/sign-up screen
  if (!currentUser) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2E2C29] flex flex-col font-sans transition-colors duration-300">
      
      {/* Dynamic top bar navigation */}
      <Navbar
        user={currentUser}
        activeScreen={activeScreen}
        onScreenChange={handleNavigateScreen}
        onLogout={handleLogout}
      />

      {/* Main workspace arena */}
      <main className="flex-1 pb-16">
        {activeScreen === "dump" && (
          <DumpPad
            user={currentUser}
            onIdeaSaved={() => {
              // Quick callback on idea saved - lets MyIdeas know
            }}
            onViewIdeas={() => handleNavigateScreen("ideas")}
          />
        )}

        {activeScreen === "ideas" && (
          <MyIdeas
            userId={currentUser.id}
            onRefineIdea={handleRefineIdea}
            onViewRoadmap={handleViewRoadmap}
            onGoToDump={() => handleNavigateScreen("dump")}
          />
        )}

        {activeScreen === "refine" && selectedIdea && (
          <RefineChat
            idea={selectedIdea}
            onBack={() => handleNavigateScreen("ideas")}
            onRoadmapGenerated={handleRoadmapGenerated}
          />
        )}

        {activeScreen === "roadmap" && selectedIdea && (
          <RoadmapView
            idea={selectedIdea}
            onBack={() => handleNavigateScreen("ideas")}
          />
        )}
      </main>

      {/* Cozy tiny screen-fixed decoration at the page-end */}
      <footer className="w-full border-t border-amber-100/50 py-4 bg-amber-50/20 text-center text-[11px] text-amber-800/40 font-semibold print:hidden">
        IdeaBox Spark &bull; Unlocked Private Sandbox Workspace &bull; All changes cached securely in client database.
      </footer>
    </div>
  );
}
