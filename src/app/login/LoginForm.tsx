"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/env";
import { Button, Field, Segmented, inputCls } from "@/components/ui/controls";

type Mode = "signin" | "signup" | "magic";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const rawNext = params.get("next") ?? "/trips";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/trips";

  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(params.get("error") === "link" ? "That sign-in link expired or was already used. Try again." : null);
  const [notice, setNotice] = useState<string | null>(null);

  if (!SUPABASE_URL || !SUPABASE_KEY) {
    return (
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900">
        <div className="mb-1 font-semibold">Supabase isn&apos;t connected yet</div>
        Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> to <code>.env.local</code>, then restart{" "}
        <code>npm run dev</code>. See the README for the full setup.
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    const sb = createClient();
    const emailRedirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    try {
      if (mode === "signin") {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.replace(next);
        router.refresh();
        return;
      }
      if (mode === "signup") {
        const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo } });
        if (error) throw error;
        if (data.session) {
          router.replace(next);
          router.refresh();
          return;
        }
        setNotice("Check your inbox to confirm your email, then you're in.");
      } else {
        const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo } });
        if (error) throw error;
        setNotice("We sent you a sign-in link. Open it on this device.");
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <h1 className="font-display text-4xl">{mode === "signup" ? "Start your driftbook" : "Welcome back"}</h1>
        <p className="mt-1 text-sm text-(--muted)">{mode === "signup" ? "Free, private, and yours." : "Pick up where you left off."}</p>
      </div>
      <Segmented<Mode>
        value={mode}
        onChange={(m) => {
          setMode(m);
          setError(null);
          setNotice(null);
        }}
        options={[
          { value: "signin", label: "Sign in" },
          { value: "signup", label: "Create account" },
          { value: "magic", label: "Email link" },
        ]}
      />
      <Field label="Email">
        <input type="email" required autoComplete="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      {mode !== "magic" && (
        <Field label="Password" hint={mode === "signup" ? "At least 6 characters" : undefined}>
          <input
            type="password"
            required
            minLength={6}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            className={inputCls}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
      )}
      {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{notice}</p>}
      <Button type="submit" loading={busy} className="w-full py-2.5">
        {mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send me a link"}
      </Button>
    </form>
  );
}
