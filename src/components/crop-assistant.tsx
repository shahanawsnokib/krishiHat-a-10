"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Sparkles, Send, UserRound, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDemo } from "@/lib/demo-store";
import { availableKg } from "@/lib/demo-logic";
import { formatPrice } from "@/lib/utils";
import type { DemoBatch } from "@/types/demo";
type Message = {
  id: number;
  question: string;
  answer: string;
  batchIds: string[];
};
const suggestions = [
  "Find 10 kg of rice",
  "Show mango harvests",
  "Find honey under ৳3000",
  "Which batches are available?",
];
// This is a basic keyword and budget filter, not a Gemini API call.
// Extract the requested kg and budget, then find up to three available batches.
function recommend(question: string, batches: DemoBatch[]) {
  const lower = question.toLowerCase().replace(/,/g, "");
  const quantity = Number(lower.match(/(\d+)\s*kg/)?.[1] ?? 1);
  const budget = Number(
    lower.match(/(?:under|budget|৳|bdt)\s*(?:৳|bdt)?\s*(\d+)/)?.[1] ?? Infinity,
  );
  const words = [
    "mango",
    "rice",
    "honey",
    "potato",
    "hilsa",
    "chili",
    "rajshahi",
    "dinajpur",
    "satkhira",
    "chandpur",
    "bogura",
    "munshiganj",
    "fruit",
    "vegetable",
    "fish",
  ].filter((word) => lower.includes(word));
  const matches = batches
    .filter((batch) => {
      const kg = Math.max(batch.minimumOrderKg, quantity);
      return (
        batch.status === "Open" &&
        availableKg(batch) >= kg &&
        kg * batch.pricePerKg + batch.deliveryCharge <= budget &&
        (!words.length ||
          words.some((term) =>
            [batch.title, batch.crop, batch.category, batch.district]
              .join(" ")
              .toLowerCase()
              .includes(term),
          ))
      );
    })
    .slice(0, 3);
  return {
    answer: matches.length
      ? "I found these browser-local demo batches that match your request. Review minimum order quantity, date and estimated price before booking."
      : "No available demo batches match this request. Try a different crop, quantity or budget.",
    batchIds: matches.map((batch) => batch.id),
  };
}
export function CropAssistant() {
  const { state } = useDemo();
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  function ask(value: string) {
    if (!value.trim()) return;
    setMessages((current) => [
      ...current,
      {
        id: current.length + 1,
        question: value.trim(),
        ...recommend(value, state.batches),
      },
    ]);
    setQuestion("");
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(question);
  }
  return (
    <section className="site-container py-12">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center gap-3">
          <div className="grid size-12 place-items-center rounded-2xl bg-primary text-white">
            <Sparkles />
          </div>
          <div>
            <h1 className="display-type text-3xl font-bold sm:text-4xl">
              Harvest assistant
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Find a harvest that fits your needs.
            </p>
          </div>
        </div>
        <div className="mt-7 rounded-3xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border p-4">
            <span className="text-sm font-semibold">Local suggestion mode</span>
            <Button variant="ghost" size="sm" onClick={() => setMessages([])}>
              <RotateCcw className="size-4" /> New chat
            </Button>
          </div>
          <div className="max-h-[520px] min-h-60 space-y-5 overflow-y-auto p-5">
            <p className="max-w-lg rounded-2xl bg-muted p-4 text-sm leading-6">
              Hello! Tell me which crop you need, an approximate quantity, or a
              budget. I can match the open demo batches. Gemini is not
              connected.
            </p>
            {messages.map((message) => (
              <div key={message.id} className="space-y-3">
                <div className="ml-auto flex w-fit max-w-[85%] items-start gap-2 rounded-2xl bg-primary p-4 text-sm text-white">
                  <UserRound className="size-4 shrink-0" />
                  {message.question}
                </div>
                <div className="max-w-[95%] rounded-2xl bg-muted p-4 text-sm leading-6">
                  <p>{message.answer}</p>
                  <div className="mt-3 space-y-2">
                    {message.batchIds.map((id) => {
                      const batch = state.batches.find(
                        (item) => item.id === id,
                      );
                      return (
                        batch && (
                          <Link
                            key={id}
                            href={"/batches/" + id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3 text-primary"
                          >
                            <span className="font-semibold">{batch.title}</span>
                            <span className="shrink-0 text-xs">
                              {formatPrice(batch.pricePerKg)}/kg
                            </span>
                          </Link>
                        )
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 px-5 pb-4">
            {suggestions.map((item) => (
              <Button
                key={item}
                variant="outline"
                size="sm"
                onClick={() => ask(item)}
              >
                {item}
              </Button>
            ))}
          </div>
          <form
            onSubmit={submit}
            className="flex gap-2 border-t border-border p-4"
          >
            <Input
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              aria-label="Question"
              placeholder="e.g. 5 kg mango under ৳1000"
            />
            <Button
              type="submit"
              disabled={!question.trim()}
              aria-label="Send question"
            >
              <Send className="size-4" />
            </Button>
          </form>
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Rule-based demo recommendations only. No personal data is sent to an
          AI service.
        </p>
      </div>
    </section>
  );
}
