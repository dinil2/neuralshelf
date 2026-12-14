import React, { useState } from "react";
import { Lock, Mail, Sparkles } from "lucide-react";
import { supabase } from "@/shared/lib/supabase";

export const AuthPage: React.FC = () => {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      if (mode === "signin") {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
      } else {
        const { error: err } = await supabase.auth.signUp({ email, password });
        if (err) throw err;
        setNotice("Account created! If email confirmation is enabled, check your inbox, otherwise you are signed in.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex items-center justify-center p-4">
      <div className="w-full max-w-md ns-card p-7 sm:p-8 space-y-6">
        <div className="space-y-2 text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--accent)]/15 border border-[var(--accent)]/40 flex items-center justify-center text-[var(--accent)] font-display font-bold text-xl">
            N
          </div>
          <h1 className="text-2xl font-display font-bold tracking-tight">NeuralShelf</h1>
          <p className="text-sm text-[var(--muted)]">
            Your private, ADHD-friendly AI & Software Engineering study studio.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--muted)]">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--muted)]">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-3" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[var(--danger)]/12 border border-[var(--danger)]/40 text-xs text-[var(--danger)]">
              {error}
            </div>
          )}
          {notice && (
            <div className="p-3 rounded-xl bg-[var(--success)]/12 border border-[var(--success)]/40 text-xs text-[var(--success)]">
              {notice}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[var(--accent)] text-[#0B0F14] font-semibold text-sm hover:opacity-95 disabled:opacity-50 transition-opacity cursor-pointer"
          >
            {loading ? "Please wait..." : mode === "signin" ? "Sign In" : "Create Private Account"}
          </button>
        </form>

        <div className="text-center text-xs text-[var(--muted)] space-y-2">
          <button
            onClick={() => {
              setMode(mode === "signin" ? "signup" : "signin");
              setError(null);
            }}
            className="text-[var(--accent)] hover:underline font-medium cursor-pointer"
          >
            {mode === "signin"
              ? "First time here? Create your private account"
              : "Already have an account? Sign in"}
          </button>
          <p className="flex items-center justify-center gap-1.5 text-[11px] opacity-80">
            <Sparkles className="w-3 h-3 text-[var(--highlight)]" />
            Protected by Supabase Row-Level Security · Private PDF storage
          </p>
        </div>
      </div>
    </div>
  );
};
