import React, { useState } from "react";
import { saveIdea } from "../utils/storage";
import { User } from "../types";
import { Sparkles, ArrowRight, Lightbulb, Heart, BookOpen, Music, Zap } from "lucide-react";

interface DumpPadProps {
  user: User;
  onIdeaSaved: () => void;
  onViewIdeas: () => void;
}

const CREATIVE_PROMPTS = [
  { text: "A physical gadget that solves...", icon: Zap, label: "Tech" },
  { text: "A cozy balcony garden app for...", icon: Heart, label: "Cozy" },
  { text: "A novel about a time-traveling...", icon: BookOpen, label: "Writers" },
  { text: "An offline audio player that...", icon: Music, label: "Audio" },
  { text: "A local neighborhood community helper...", icon: Lightbulb, label: "Local" }
];

export default function DumpPad({ user, onIdeaSaved, onViewIdeas }: DumpPadProps) {
  const [ideaText, setIdeaText] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [savedBadge, setSavedBadge] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaText.trim()) return;

    setIsSaving(true);
    // Simulate slight natural workflow delay
    setTimeout(() => {
      saveIdea(user.id, ideaText);
      setIsSaving(false);
      setIdeaText("");
      setSavedBadge(true);
      onIdeaSaved();

      // Clear the "Saved!" banner after 3.5 seconds
      setTimeout(() => {
        setSavedBadge(false);
      }, 3500);
    }, 450);
  };

  const applyPromptCandidate = (promptCandidate: string) => {
    setIdeaText(promptCandidate);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12 flex flex-col justify-between min-h-[calc(100vh-80px)]">
      
      {/* Intro Greetings zone */}
      <div className="text-center space-y-4 mb-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-app-tag border border-app-border rounded-full text-[10px] font-bold text-brand uppercase tracking-widest font-sans">
          <Sparkles className="w-3.5 h-3.5 text-brand" />
          <span>No rules. Just wild thought dumping.</span>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-extrabold tracking-tight text-app-dark leading-tight">
          Scribble your raw sparks. <br />
          <span className="text-brand font-serif italic font-normal">
            Refine & build them later.
          </span>
        </h1>
        <p className="text-sm sm:text-base text-app-muted max-w-xl mx-auto font-serif">
          Welcome, <span className="font-sans font-bold text-app-dark">{user.username}</span>. Clear your mind, drop your raw app idea, book story, side-hustle, or creative wonderment and watch it grow.
        </p>
      </div>

      {/* Main Friendly Form Area */}
      <div className="flex-1 max-w-2xl w-full mx-auto flex flex-col justify-center my-6">
        <form onSubmit={handleSubmit} className="space-y-4 relative w-full group">
          
          {/* Main big friendly textbox */}
          <div className="relative rounded-3xl border border-app-border bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(255,112,67,0.04)] transition-all p-5">
            <textarea
              id="dump-pad-textarea"
              placeholder="What if there was a balcony planting kit subscription box... or a key tap musical companion..."
              rows={6}
              value={ideaText}
              disabled={isSaving}
              onChange={(e) => setIdeaText(e.target.value)}
              className="w-full bg-transparent text-app-dark placeholder-app-muted/30 border-0 focus:ring-0 resize-none font-sans font-medium text-base sm:text-lg focus:outline-none min-h-[160px] leading-relaxed"
            />
            
            {/* Word count */}
            <div className="flex items-center justify-between text-xs text-app-muted border-t border-app-border pt-4 mt-2">
              <span>{ideaText.trim() === "" ? 0 : ideaText.trim().split(/\s+/).length} words</span>
              <span>Keep it raw and unedited.</span>
            </div>
          </div>

          {/* Actions & Buttons */}
          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="submit"
              disabled={!ideaText.trim() || isSaving}
              className="py-3.5 px-8 rounded-xl font-bold font-sans text-sm tracking-wide text-white bg-brand hover:bg-brand-hover shadow-lg shadow-brand/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:shadow-none"
            >
              <span>{isSaving ? "Capturing Spark..." : "Drop it."}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Soft Instant Toast Banner Inside form */}
          {savedBadge && (
            <div className="absolute inset-x-0 -bottom-14 flex justify-center animate-bounce z-10">
              <div className="bg-emerald-600 text-white px-5 py-3 rounded-full shadow-lg shadow-emerald-950/10 border border-emerald-500 flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-[10px] font-bold">
                  ✓
                </div>
                <div className="text-left">
                  <span className="block font-sans font-bold text-xs">Spark Saved!</span>
                  <button 
                    type="button"
                    onClick={onViewIdeas}
                    className="block text-[10px] text-emerald-100 hover:underline font-bold cursor-pointer"
                  >
                    Click to view ideas collection &rarr;
                  </button>
                </div>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Writing suggestions zone */}
      <div className="mt-8 space-y-4">
        <p className="text-center text-xs font-bold text-app-muted uppercase tracking-widest font-sans">
          Stuck? Tickle your imagination
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 max-w-xl mx-auto">
          {CREATIVE_PROMPTS.map((prompt, i) => {
            const Icon = prompt.icon;
            return (
              <button
                key={i}
                type="button"
                onClick={() => applyPromptCandidate(prompt.text)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-app-border hover:border-brand text-xs font-semibold text-app-muted hover:text-app-dark shadow-sm transition-all cursor-pointer"
              >
                <Icon className="w-3.5 h-3.5 text-brand" />
                <span>{prompt.label} prompt</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
