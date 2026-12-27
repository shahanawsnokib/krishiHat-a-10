"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDemo } from "@/lib/demo-store";
import { requestProtectedApi } from "@/lib/auth-client";

export function CropAssistant() {
  const { user, hydrated } = useDemo();
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!question.trim() || loading) return;
    setLoading(true);
    setError("");
    setAnswer("");
    try {
      const response = await requestProtectedApi("/api/ai/harvest-assistant", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: question.trim() }),
      });
      const data: { answer?: string; message?: string } = await response.json();
      if (!response.ok || !data.answer) throw new Error(data.message || "The assistant did not answer.");
      setAnswer(data.answer);
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Could not contact the assistant.");
    } finally {
      setLoading(false);
    }
  }

  return <section className="site-container py-8 sm:py-12">
    <div className="mx-auto max-w-2xl space-y-5 rounded-3xl border border-border bg-card p-4 sm:p-9">
      <h1 className="display-type flex items-center gap-3 text-2xl font-bold sm:text-3xl"><Sparkles className="size-6 shrink-0 text-primary" /> Harvest Assistant</h1>
      <p className="text-sm text-muted-foreground">Ask Gemini about open KrishiHaat harvests, quantities, or your budget.</p>
      {!hydrated ? <p role="status">Checking your account…</p>
      : !user ? <Button asChild><Link href="/login?next=%2Fai-assistant">Log in to ask</Link></Button>
      : user.role !== "buyer" ? <p>The Harvest Assistant is available to buyers.</p>
      : <form onSubmit={ask} className="grid gap-3 sm:flex">
        <Input className="flex-1" aria-label="Harvest question" placeholder="Can I pre-order 10 kg of mango?" value={question} onChange={e => setQuestion(e.target.value)} maxLength={500} required />
        <Button type="submit" disabled={loading}>{loading ? "Thinking…" : "Ask Gemini"}</Button>
      </form>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {answer && <p role="status" className="wrap-anywhere whitespace-pre-wrap rounded-xl bg-muted p-4 text-sm leading-7">{answer}</p>}
    </div>
  </section>;
}
