import React, { useState } from "react";
import { registerUser, loginUser } from "../utils/storage";
import { User } from "../types";
import { Sparkles, Lightbulb, PenTool, CheckCircle, Info } from "lucide-react";

interface AuthScreenProps {
  onAuthSuccess: (user: User) => void;
}

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!email || !password) {
      setErrorMsg("Please fill in email and password values.");
      return;
    }

    if (isSignUp) {
      if (!username) {
        setErrorMsg("Please supply a creative user nickname.");
        return;
      }
      const result = registerUser(username, email, password);
      if (result.success && result.user) {
        setSuccessMsg(`Welcome, ${result.user.username}! Setting up your IdeaBox...`);
        setTimeout(() => {
          onAuthSuccess(result.user!);
        }, 1200);
      } else {
        setErrorMsg(result.error || "Fail to register user.");
      }
    } else {
      const result = loginUser(email, password);
      if (result.success && result.user) {
        setSuccessMsg(`Welcome back, ${result.user.username}! Loading your sparks...`);
        setTimeout(() => {
          onAuthSuccess(result.user!);
        }, 1200);
      } else {
        setErrorMsg(result.error || "Fail to log in.");
      }
    }
  };

  const handleQuickLogin = () => {
    const result = loginUser("hello@spark.com", "creative123");
    if (result.success && result.user) {
      setSuccessMsg(`Welcome to Spark's Sandbox! Loading ideas...`);
      setTimeout(() => {
        onAuthSuccess(result.user!);
      }, 1000);
    } else {
      setErrorMsg("Standard demo account issue.");
    }
  };

  return (
    <div className="min-h-screen bg-app-bg flex flex-col justify-between py-12 px-4 sm:px-6 lg:px-8 font-sans transition-colors duration-300">
      {/* Top logo */}
      <div className="flex justify-center items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-brand flex items-center justify-center text-white shadow-lg shadow-brand/10">
          <Sparkles className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h1 className="font-sans text-3xl font-extrabold tracking-tight text-app-dark">IdeaBox</h1>
          <p className="text-[10px] font-bold tracking-widest uppercase text-brand font-sans">Dump • Refine • Plan</p>
        </div>
      </div>

      {/* Main card */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md my-8">
        <div className="bg-white py-10 px-6 sm:px-10 rounded-3xl border border-app-border shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all">
          <h2 className="text-center font-serif text-2xl font-bold text-app-dark mb-2">
            {isSignUp ? "Begin Your Creative Journey" : "Welcome Back, Creator"}
          </h2>
          <p className="text-center text-sm text-app-muted mb-8 font-serif italic">
            {isSignUp 
              ? "Establish a safe space to gather your wildest sparks and initiatives." 
              : "Step into your quiet workspace of infinite options."}
          </p>

          <form onSubmit={handleAuth} className="space-y-5">
            {isSignUp && (
              <div>
                <label className="block text-[10px] font-bold text-app-muted uppercase tracking-wider mb-2">
                  Nickname / Pen Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dreamy Founder"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-app-border bg-app-tag/20 text-app-dark placeholder-app-muted/30 focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all"
                />
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold text-app-muted uppercase tracking-wider mb-2">
                Email Address
              </label>
              <input
                type="email"
                placeholder="e.g. creative@ideabox.co"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-app-border bg-app-tag/20 text-app-dark placeholder-app-muted/30 focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-app-muted uppercase tracking-wider mb-2">
                Secret Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-app-border bg-app-tag/20 text-app-dark placeholder-app-muted/30 focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all"
              />
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-50 text-red-700 text-xs font-medium rounded-xl border border-red-100">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-medium rounded-xl border border-emerald-100 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 animate-bounce" />
                <span>{successMsg}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-xl text-white font-semibold text-sm bg-brand hover:bg-brand-hover shadow-lg shadow-brand/10 transition-all focus:outline-none cursor-pointer"
            >
              {isSignUp ? "Create Workspace" : "Enter IdeaBox"}
            </button>
          </form>

          <div className="relative flex py-5 items-center">
            <div className="flex-grow border-t border-app-border"></div>
            <span className="flex-shrink mx-4 text-xs tracking-wider text-app-muted/50 uppercase">or</span>
            <div className="flex-grow border-t border-app-border"></div>
          </div>

          <div className="space-y-4">
            <button
              onClick={handleQuickLogin}
              className="w-full py-3.5 px-4 rounded-xl text-app-dark border-2 border-app-border bg-app-tag/40 hover:bg-app-tag flex items-center justify-center gap-2 text-sm font-semibold transition-all focus:outline-none cursor-pointer"
            >
              <PenTool className="w-4 h-4 text-brand" />
              <span>Explore as Guest Founder</span>
            </button>
            
            <p className="text-center text-xs text-app-muted">
              {isSignUp ? "Already have a notebook?" : "New to IdeaBox?"}{" "}
              <button
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setErrorMsg("");
                  setSuccessMsg("");
                }}
                className="font-bold text-brand hover:underline focus:outline-none cursor-pointer"
              >
                {isSignUp ? "Login Instead" : "Sign up in 3 seconds"}
              </button>
            </p>
          </div>
        </div>

        {/* Sandbox credentials card */}
        <div className="mt-4 p-4 rounded-2xl bg-app-tag/40 border border-app-border flex items-start gap-2.5 text-xs text-app-dark">
          <Info className="w-4 h-4 text-brand shrink-0 mt-0.5" />
          <div className="space-y-1 font-sans">
            <p className="font-bold">Pre-loaded Creative Accounts Available!</p>
            <p>You can instantly log in using:</p>
            <code className="block bg-white p-1 px-1.5 rounded font-mono text-[10px] text-app-dark border border-app-border">
              Email: hello@spark.com <br /> Password: creative123
            </code>
            <p className="text-[11px] italic font-serif text-app-muted">Includes initial garden and music idea templates!</p>
          </div>
        </div>
      </div>

      {/* Warm creative footer */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-app-border text-xs text-app-muted shadow-sm">
          <Lightbulb className="w-3.5 h-3.5 text-brand" />
          <span>Crafted for writers, hackers, founders & gardeners.</span>
        </div>
        <p className="text-[10px] text-app-muted/60 font-mono tracking-wide uppercase">
          IDEABOX &bull; CHERISH YOUR SENSE OF WONDER &bull; 2026
        </p>
      </div>
    </div>
  );
}
