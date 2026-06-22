import React, { useState, useEffect, useRef } from "react";
import { Idea, Message } from "../types";
import { updateIdea } from "../utils/storage";
import { Sparkles, Send, Map, ArrowLeft, BrainCircuit } from "lucide-react";

interface RefineChatProps {
  idea: Idea;
  onBack: () => void;
  onRoadmapGenerated: (updatedIdea: Idea) => void;
}

export default function RefineChat({ idea, onBack, onRoadmapGenerated }: RefineChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [isMapping, setIsMapping] = useState(false);
  const [aiError, setAiError] = useState("");

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Initialize conversation history
  useEffect(() => {
    if (idea.messages && idea.messages.length > 0) {
      setMessages(idea.messages);
    } else {
      // Create first structured welcoming message
      const introMessage: Message = {
        id: "intro_msg",
        role: "model",
        text: `Greetings! This is a fascinating spark to explore: "${idea.text}" 

Let's cozy up and unpack this concept together! To help us craft a high-fidelity roadmap, I'll ask a few targeted questions to drill deeper. 

To kick things off: **Who is this specifically for? What is the ideal target audience or community who would fall in love with this first?**`,
        timestamp: new Date().toISOString()
      };
      
      const initializedMessages = [introMessage];
      setMessages(initializedMessages);
      
      // Persist the initial introduction
      const updatedIdea = { ...idea, messages: initializedMessages };
      updateIdea(updatedIdea);
    }
  }, [idea]);

  // Scroll to bottom on updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isAiTyping]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isAiTyping || isMapping) return;

    setAiError("");
    const userMsgText = inputText.trim();
    setInputText("");

    // 1. Add user contribution
    const userMessage: Message = {
      id: `user_msg_${Date.now()}`,
      role: "user",
      text: userMsgText,
      timestamp: new Date().toISOString()
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);

    // Save user's message to localStorage
    const savedIdea = { ...idea, messages: nextMessages };
    updateIdea(savedIdea);

    // 2. Trigger AI response from Express backend
    setIsAiTyping(true);

    try {
      const response = await fetch("/api/refine", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ideaText: idea.text,
          messages: nextMessages.map(m => ({ role: m.role, text: m.text }))
        })
      });

      if (!response.ok) {
        throw new Error("Could not reach our refinement companion server.");
      }

      const data = await response.json();
      
      const modelMessage: Message = {
        id: `model_msg_${Date.now()}`,
        role: "model",
        text: data.text || "That is extremely thoughtful. Could you tell me a bit more about the core feature?",
        timestamp: new Date().toISOString()
      };

      const finalMessages = [...nextMessages, modelMessage];
      setMessages(finalMessages);

      // Save complete thread to storage
      updateIdea({ ...idea, messages: finalMessages });

    } catch (err: any) {
      console.error(err);
      setAiError(err.message || "Something went wrong. Let's try sending again!");
      
      // Fallback response with beautiful creative prompt in case backend key is missing
      const fallbackMsgs: Record<number, string> = {
        2: "This is deeply exciting! Next, let's explore the core problem: **What specific problem does this concept solve in a truly unique or delightful way?**",
        4: "Brilliant! Continuing onward: **What would success look like for this initiative in 30 days?** What is the small, cozy milestone we should reach first?",
        6: "Wonderful! We are gathering highly valuable strategic perspective. **What is the single biggest technical challenge or creative hurdle you foresee?**",
      };

      const currentStepCount = nextMessages.length;
      const fallbackText = fallbackMsgs[currentStepCount] || "Fascinating details! I am eager to help. Shall we continue unpacking features, or would you like to build your execution timeline now?";

      setTimeout(() => {
        const modelMessageFallback: Message = {
          id: `model_msg_fallback_${Date.now()}`,
          role: "model",
          text: fallbackText,
          timestamp: new Date().toISOString()
        };
        const finalMessages = [...nextMessages, modelMessageFallback];
        setMessages(finalMessages);
        updateIdea({ ...idea, messages: finalMessages });
      }, 1000);

    } finally {
      setIsAiTyping(false);
    }
  };

  const handleGenerateRoadmap = async () => {
    if (isMapping) return;
    setIsMapping(true);
    setAiError("");

    try {
      const response = await fetch("/api/generate-roadmap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ideaText: idea.text,
          messages: messages.map(m => ({ role: m.role, text: m.text }))
        })
      });

      if (!response.ok) {
        throw new Error("Could not reach the strategy generation engine.");
      }

      const parsedRoadmap = await response.json();

      const finalUpdatedIdea = {
        ...idea,
        status: "refined" as const,
        roadmap: parsedRoadmap
      };

      updateIdea(finalUpdatedIdea);
      onRoadmapGenerated(finalUpdatedIdea);

    } catch (err: any) {
      console.error(err);
      setAiError("Failed to trigger API. Generating structural fallback roadmap locally for sandbox ease...");
      
      // Sturdy fallback roadmap matching the design prompt
      setTimeout(() => {
        const fallbackRoadmap = {
          summary: `Refined setup for: ${idea.title}. By focusing on primary micro-balcony and cozy gardeners, this project removes all entry barriers, offering a streamlined initial kit for nature-loving apartments.`,
          milestones: [
            {
              title: "Milestone 1: Validate Your Passion",
              timeframe: "Week 1–2",
              tasks: [
                "Gather feedback from 5 direct friends about this creative problem",
                "Draft simple sketch flowcharts of the screens and content logs",
                "Launch a 1-page waiting list to measure initial subscription interest"
              ]
            },
            {
              title: "Milestone 2: Build the Foundation",
              timeframe: "Week 3–5",
              tasks: [
                "Establish basic localstorage databases and login flows",
                "Construct the simple interactive dashboard layouts with responsive buttons",
                "Deliver a manual prototype to 3 friendly neighborhood volunteers"
              ]
            },
            {
              title: "Milestone 3: Launch to the Public",
              timeframe: "Week 6–8",
              tasks: [
                "Design cozy, high-contrast onboarding prompts for active users",
                "Formally submit the side project on active maker hubs",
                "Implement a feedback widget to gather early-bird comments & ideas"
              ]
            }
          ]
        };

        const finalUpdatedIdea = {
          ...idea,
          status: "refined" as const,
          roadmap: fallbackRoadmap
        };

        updateIdea(finalUpdatedIdea);
        onRoadmapGenerated(finalUpdatedIdea);
      }, 1500);

    } finally {
      setIsMapping(false);
    }
  };

  const handleClearHistory = () => {
    if (confirm("Reset conversation and starting over with this idea?")) {
      setMessages([]);
      const updatedIdea = { ...idea, messages: [] };
      updateIdea(updatedIdea);
      setMessages([
        {
          id: `intro_msg_reset_${Date.now()}`,
          role: "model",
          text: `Starting fresh! Here is your original spark: "${idea.text}"\n\nLet's unpack this! Under our target roadmap direction: **Who is this specifically for? What is the primary target group who will love it?**`,
          timestamp: new Date().toISOString()
        }
      ]);
    }
  };

  // Decide if we have enough back-and-forth messages (e.g. 5 or more total messages or 2 user exchanges)
  const isEligibleForRoadmap = messages.length >= 5;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8 min-h-[calc(100vh-80px)] flex flex-col justify-between">
      
      {/* Navigation and Idea Summary */}
      <div className="bg-white rounded-3xl border border-app-border p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] mb-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2 -ml-2 rounded-xl text-app-muted hover:bg-app-tag hover:text-app-dark transition-colors focus:outline-none cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-brand font-sans block">ACTIVE REFINE CHAT</span>
              <h1 className="font-serif text-xl font-bold text-app-dark truncate max-w-sm sm:max-w-md">
                Refining: {idea.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleClearHistory}
              title="Reset Chat History"
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-app-muted border border-app-border hover:bg-app-tag hover:text-app-dark transition-colors focus:outline-none cursor-pointer"
            >
              Reset Chat
            </button>
            
            {isEligibleForRoadmap && (
              <button
                onClick={handleGenerateRoadmap}
                disabled={isMapping}
                className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 flex items-center gap-1.5 shadow-sm transition-all cursor-pointer animate-pulse"
              >
                <Map className="w-3.5 h-3.5" />
                <span>Create Roadmap</span>
              </button>
            )}
          </div>
        </div>

        {/* The original full raw idea reference block */}
        <div className="mt-4 p-3.5 bg-app-tag/40 rounded-2xl border border-app-border/60 text-xs text-app-muted font-sans italic leading-relaxed">
          <span className="font-bold text-app-dark font-serif">Original Dump:</span> "{idea.text}"
        </div>
      </div>

      {/* Primary Conversation Thread */}
      <div className="flex-1 bg-white rounded-3xl border border-app-border p-4 sm:p-6 shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-y-auto mb-6 min-h-[350px] max-h-[500px]">
        <div className="space-y-4">
          {messages.map((m) => {
            const isUser = m.role === "user";
            return (
              <div
                key={m.id}
                className={`flex gap-3 max-w-[85%] ${
                  isUser ? "ml-auto flex-row-reverse text-right" : "mr-auto text-left"
                }`}
              >
                {/* Visual Avatar Bead */}
                <div
                  className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-[10px] font-bold ${
                    isUser
                      ? "bg-app-tag text-app-dark"
                      : "bg-brand text-white"
                  }`}
                >
                  {isUser ? "You" : "AI"}
                </div>

                <div className="space-y-1">
                  <div
                    className={`p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-line shadow-sm border ${
                      isUser
                        ? "bg-brand text-white border-brand rounded-tr-none text-left"
                        : "bg-app-tag/40 text-app-dark border-app-border/80 rounded-tl-none"
                    }`}
                  >
                    {m.text}
                  </div>
                  <span className="block text-[9px] text-app-muted/50 px-1">
                    {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Typing loader */}
          {isAiTyping && (
            <div className="flex gap-3 max-w-[80%] mr-auto text-left animate-pulse">
              <div className="w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-[10px] font-bold bg-brand text-white">
                AI
              </div>
              <div className="bg-app-tag/40 border border-app-border p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                <span className="text-xs font-semibold text-app-muted font-sans italic">Thinking</span>
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-brand rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                  <div className="w-1.5 h-1.5 bg-brand rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                  <div className="w-1.5 h-1.5 bg-brand rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
                </div>
              </div>
            </div>
          )}

          {/* Showcase generate roadmap trigger card when back-and-forth target is satisfied */}
          {isEligibleForRoadmap && !isMapping && !isAiTyping && (
            <div className="p-6 rounded-3xl bg-white border border-app-border my-6 text-center shadow-[0_8px_30px_rgb(255,112,67,0.03)] max-w-xl mx-auto space-y-4 animate-fade-in">
              <div className="w-12 h-12 rounded-full bg-brand flex items-center justify-center mx-auto text-white">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-serif text-lg font-bold text-app-dark">We gathered outstanding perspective!</h3>
                <p className="text-xs text-app-muted max-w-sm mx-auto font-sans leading-relaxed">
                  We've had over 5 messages discussing this. Ready to convert this brainstorm into a 3-milestone strategy map?
                </p>
              </div>

              <button
                onClick={handleGenerateRoadmap}
                className="py-3 px-6 rounded-xl font-bold text-xs text-white bg-brand hover:bg-brand-hover shadow-lg shadow-brand/10 transition-all focus:outline-none flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
              >
                <Map className="w-4 h-4" />
                <span>Compile Milestone Roadmap &rarr;</span>
              </button>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Strategic Spinner Overlay when compilation is active */}
      {isMapping && (
        <div className="fixed inset-0 z-50 bg-app-dark/40 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full border border-app-border text-center space-y-6 shadow-2xl">
            <div className="relative w-16 h-16 mx-auto">
              <div className="absolute inset-0 rounded-full border-4 border-app-border"></div>
              <div className="absolute inset-0 rounded-full border-4 border-t-brand border-l-brand animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center text-brand font-bold text-xs animate-pulse">
                AI
              </div>
            </div>
            
            <div className="space-y-2">
              <h3 className="font-serif text-xl font-bold text-app-dark">Strategizing Your Idea</h3>
              <p className="text-xs text-app-muted font-sans leading-relaxed">
                The planning agent is curating milestones, scoping targeted workflows, and structuring week-by-week timelines...
              </p>
            </div>
            <div className="text-[10px] text-brand font-mono italic animate-pulse">
              Translating dreams to execution plans...
            </div>
          </div>
        </div>
      )}

      {/* Chat Form Area */}
      <div className="space-y-3">
        {aiError && (
          <div className="p-3.5 rounded-xl bg-red-50 text-red-800 text-xs font-semibold border border-red-100">
            {aiError}
          </div>
        )}

        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isAiTyping || isMapping}
            placeholder={
              isAiTyping 
                ? "Companion is thinking..." 
                : "Acknowledge or respond with original thoughts..."
            }
            className="flex-1 px-4 py-3.5 rounded-xl border border-app-border bg-white placeholder-app-muted/30 text-app-dark text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isAiTyping || isMapping}
            className="p-3.5 rounded-xl text-white bg-brand hover:bg-brand-hover shadow-lg shadow-brand/10 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4 ml-0.5" />
          </button>
        </form>

        <p className="text-center text-[10px] text-app-muted font-semibold font-sans">
          Message Count: {messages.length >= 1 ? messages.length - 1 : 0} • Complete 4+ replies to establish the strategic timeline
        </p>
      </div>
    </div>
  );
}
