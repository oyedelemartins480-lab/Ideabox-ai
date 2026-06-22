import { Idea } from "../types";
import { getIdeasForUser, deleteIdea } from "../utils/storage";
import { Sparkles, Calendar, ArrowRight, Trash2, HelpCircle, FileText, PlusCircle } from "lucide-react";
import { useState, useEffect } from "react";

interface MyIdeasProps {
  userId: string;
  onRefineIdea: (idea: Idea) => void;
  onViewRoadmap: (idea: Idea) => void;
  onGoToDump: () => void;
}

export default function MyIdeas({ userId, onRefineIdea, onViewRoadmap, onGoToDump }: MyIdeasProps) {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const refreshIdeasList = () => {
    setIdeas(getIdeasForUser(userId));
  };

  useEffect(() => {
    refreshIdeasList();
  }, [userId]);

  const handleDelete = (ideaId: string) => {
    if (confirm("Are you sure you want to let go of this spark? This action is permanent!")) {
      deleteIdea(ideaId, userId);
      refreshIdeasList();
    }
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };

  const filteredIdeas = ideas.filter(idea => 
    idea.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
    idea.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
      
      {/* Header and counter */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-app-border pb-8 mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-app-dark">My Ideas Workspace</h1>
          <p className="text-sm text-app-muted font-serif italic mt-1">
            There are {ideas.length} custom spark entries cataloged in your private IdeaBox.
          </p>
        </div>
        
        {/* Actions Zone */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Search ideas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-4 py-2 text-sm rounded-xl border border-app-border bg-white placeholder-app-muted/30 text-app-dark focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
          />
          <button
            onClick={onGoToDump}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-brand hover:bg-brand-hover flex items-center gap-1.5 shadow-sm transition-all shrink-0 cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>New Spark</span>
          </button>
        </div>
      </div>

      {/* Grid contents */}
      {filteredIdeas.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-app-border p-8 max-w-lg mx-auto">
          <HelpCircle className="w-12 h-12 text-brand mx-auto animate-bounce mb-4" />
          <h2 className="font-serif text-xl font-bold text-app-dark mb-1">Its clean and cozy in here!</h2>
          <p className="text-sm text-app-muted font-serif italic mb-6">
            {searchQuery 
              ? "We couldn't locate any ideas matching your current search parameters." 
              : "No raw sparks recorded yet. Let's dump your first original idea right now!"}
          </p>
          {searchQuery ? (
            <button
              onClick={() => setSearchQuery("")}
              className="px-4 py-2 rounded-xl bg-brand text-white font-semibold text-xs transition hover:bg-brand-hover focus:outline-none cursor-pointer"
            >
              Clear Search Filter
            </button>
          ) : (
            <button
              onClick={onGoToDump}
              className="px-6 py-2.5 rounded-xl bg-brand text-white font-bold text-xs shadow hover:bg-brand-hover transition focus:outline-none cursor-pointer"
            >
              Go to Dump Pad
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredIdeas.map((idea) => {
            const firstWords = idea.text.split(/\s+/).slice(0, 15).join(" ") + (idea.text.split(/\s+/).length > 15 ? "..." : "");
            
            return (
              <div
                key={idea.id}
                className="group relative flex flex-col justify-between bg-white rounded-3xl border border-app-border shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(255,112,67,0.04)] hover:border-brand transition-all duration-300 p-6"
              >
                {/* Upper row: date & category state */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-sans">
                    <span className="flex items-center gap-1.5 text-app-muted font-medium">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(idea.createdAt)}
                    </span>
                    
                    {/* Status badge */}
                    {idea.status === "refined" ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase tracking-wider">
                        <Sparkles className="w-3 h-3 text-emerald-600" />
                        <span>Strategy Ready</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-app-tag text-app-muted border border-app-border uppercase tracking-wider">
                        <FileText className="w-3 h-3 text-brand" />
                        <span>Draft Spark</span>
                      </span>
                    )}
                  </div>

                  {/* Title and snippets */}
                  <h3 className="font-serif text-lg font-bold text-app-dark group-hover:text-brand transition-colors">
                    {idea.title}
                  </h3>
                  <p className="text-sm text-app-muted font-sans leading-relaxed">
                    {firstWords}
                  </p>
                </div>

                {/* Bottom line: refine / view roadmap & discard */}
                <div className="flex items-center justify-between border-t border-app-border pt-4 mt-5">
                  <button
                    onClick={() => handleDelete(idea.id)}
                    className="p-2 text-app-muted hover:text-red-500 hover:bg-red-50 rounded-lg transition-all focus:outline-none cursor-pointer"
                    title="Let go of this idea"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center gap-2">
                    {idea.status === "refined" && idea.roadmap && (
                      <button
                        onClick={() => onViewRoadmap(idea)}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold text-emerald-950 bg-emerald-50 border border-emerald-100 hover:bg-emerald-100 transition-colors focus:outline-none cursor-pointer"
                      >
                        View Roadmap
                      </button>
                    )}

                    <button
                      onClick={() => onRefineIdea(idea)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-brand hover:bg-brand-hover flex items-center gap-1.5 shadow-md shadow-brand/10 hover:shadow transition-all focus:outline-none cursor-pointer"
                    >
                      <span>Refine</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
