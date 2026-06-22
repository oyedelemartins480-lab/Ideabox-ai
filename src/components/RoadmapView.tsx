import { Idea } from "../types";
import { ArrowLeft, Sparkles, CheckCircle, Calendar, Printer, ClipboardList } from "lucide-react";

interface RoadmapViewProps {
  idea: Idea;
  onBack: () => void;
}

export default function RoadmapView({ idea, onBack }: RoadmapViewProps) {
  const { title, text, roadmap } = idea;

  if (!roadmap) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <h2 className="font-serif text-2xl font-bold text-app-dark">No plan compiled yet!</h2>
        <p className="text-sm text-app-muted">
          This spark is still in raw scribble phase. Let's start a refinement conversation with our companion to compile this plan.
        </p>
        <button
          onClick={onBack}
          className="px-6 py-2.5 rounded-xl text-white bg-brand hover:bg-brand-hover font-bold text-xs cursor-pointer"
        >
          Return to Workspace
        </button>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12 space-y-8 print:py-4">
      
      {/* Navigation Headers */}
      <div className="flex items-center justify-between border-b border-app-border pb-6 print:hidden">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 -ml-2 rounded-xl text-app-muted hover:bg-app-tag hover:text-app-dark transition-colors focus:outline-none cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-brand font-sans">STRATEGY TIMELINE</span>
            <h1 className="font-serif text-xl font-bold text-app-dark">
              Roadmap: {title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="p-2 px-3.5 rounded-xl text-xs font-semibold text-app-muted border border-app-border hover:bg-app-tag hover:text-app-dark transition-colors flex items-center gap-1.5 focus:outline-none cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Strategy</span>
          </button>
        </div>
      </div>

      {/* Main Refinement Summary Card */}
      <div className="relative overflow-hidden bg-white border border-app-border rounded-3xl p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.02)]">
        {/* Glow bead */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-brand/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
        
        <div className="space-y-3 relative">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-app-tag rounded-full text-[10px] font-bold text-brand uppercase tracking-wider font-sans border border-app-border">
            <Sparkles className="w-3 h-3 text-brand" />
            <span>Refined Summary Insights</span>
          </div>

          <p className="font-serif text-base sm:text-lg text-app-dark italic leading-relaxed pt-2">
            "{roadmap.summary}"
          </p>

          <div className="pt-4 border-t border-app-border mt-4 text-[11px] text-app-muted font-sans flex items-center gap-1">
            <span className="font-bold text-app-dark">Original Seed Idea:</span> 
            <span className="truncate max-w-lg">"{text}"</span>
          </div>
        </div>
      </div>

      {/* Structured 3-Milestone execution Timeline View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 my-8 relative">
        
        {/* Simple Visual Connecting Guideline (Left Rail Desktop, Hidden print) */}
        <div className="hidden lg:block lg:col-span-1 border-r border-dashed border-app-border mr-auto ml-10 h-full absolute inset-y-0 pointer-events-none"></div>

        {/* Milestone Cards Column */}
        <div className="lg:col-span-11 space-y-8 relative">
          {roadmap.milestones.map((milestone, idx) => {
            
            // Choose a comforting icon for each stage
            const stepNumber = idx + 1;
            
            return (
              <div
                key={idx}
                className="group relative flex flex-col sm:flex-row gap-5 items-start bg-white rounded-3xl border border-app-border hover:border-brand shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(255,112,67,0.03)] transition-all duration-300 p-6 sm:p-8"
              >
                
                {/* Visual Step Badge index */}
                <div className="flex sm:flex-col items-center justify-between sm:justify-start gap-3 bg-app-tag border border-app-border rounded-2xl p-4 shrink-0 w-full sm:w-28 text-center text-app-dark">
                  <div className="w-8 h-8 rounded-full bg-brand flex items-center justify-center text-white font-sans font-bold text-sm shadow-sm">
                    {stepNumber}
                  </div>
                  <div className="text-left sm:text-center mt-1">
                    <span className="block text-[9px] uppercase tracking-wider text-app-muted font-bold font-sans">Timeframe</span>
                    <span className="block text-xs font-extrabold text-brand font-sans flex items-center gap-1 justify-center">
                      <Calendar className="w-3 h-3 block" />
                      {milestone.timeframe}
                    </span>
                  </div>
                </div>

                {/* Content description & checklists */}
                <div className="flex-1 space-y-4">
                  <div>
                    <h3 className="font-serif text-lg sm:text-xl font-bold text-app-dark group-hover:text-brand transition-colors">
                      {milestone.title}
                    </h3>
                    <p className="text-xs text-app-muted uppercase tracking-widest font-sans font-semibold mt-0.5">
                      Checklist for Phase {stepNumber}
                    </p>
                  </div>

                  {/* 3 checklists under it */}
                  <ul className="space-y-2.5">
                    {milestone.tasks.map((task, taskIdx) => (
                      <li
                        key={taskIdx}
                        className="flex items-start gap-3 text-sm text-app-dark bg-app-tag/10 p-2.5 rounded-xl border border-transparent hover:bg-app-tag/35 hover:border-app-border transition-all duration-250"
                      >
                        <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                        <span className="font-medium">{task}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Fun encouragement Footer row */}
      <div className="border-t border-app-border pt-8 text-center space-y-4 print:hidden">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-2xl border border-app-border shadow-sm text-xs text-app-muted font-sans font-medium">
          <ClipboardList className="w-4 h-4 text-brand" />
          <span>Need updates? Return to chat with the Companion anytime to adapt milestones.</span>
        </div>
        <div>
          <button
            onClick={onBack}
            className="py-3 px-8 rounded-xl font-bold text-xs text-white bg-brand hover:bg-brand-hover shadow-lg shadow-brand/10 transition-all cursor-pointer"
          >
            Done, Return to Workspace
          </button>
        </div>
      </div>

    </div>
  );
}
