"use client";
import { useState } from "react";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";

export default function AuthPanel() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");

  if (!supabaseConfigured) {
    return (
      <p className="rounded-2xl bg-marigold/15 p-4 text-sm">
        Demo mode: Supabase is not configured, so you are browsing seeded stories.
        Add the Supabase env vars (see README) to enable email/Google sign-in.
      </p>
    );
  }

  const supabase = getSupabase()!;
  return (
    <div className="space-y-3">
      <button
        className="w-full rounded-full border border-black/10 py-3 font-bold dark:border-white/15"
        onClick={() => supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } })}
      >
        Continue with Google
      </button>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const { error } = await supabase.auth.signInWithOtp({
            email,
            options: { emailRedirectTo: window.location.origin },
          });
          setMsg(error ? error.message : "Check your email for the sign-in link.");
        }}
        className="flex gap-2"
      >
        <input
          type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="min-w-0 flex-1 rounded-full bg-black/5 px-4 py-3 outline-none dark:bg-white/10"
        />
        <button className="rounded-full bg-coral px-5 font-bold text-white">Email link</button>
      </form>
      {msg && <p className="text-sm opacity-75">{msg}</p>}
    </div>
  );
}
