"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import Link from "next/link";
import { Bot, Send, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { apiRequest } from "@/lib/api";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const STARTER_PROMPTS = [
  "Birthday party for 80 guests under 40,000 BDT",
  "Best wedding catering packages available",
  "How does CaterPro payment work?",
];

function renderMessageWithLinks(content: string) {
  const parts = content.split(/(\/packages\/[a-f0-9]{24})/gi);
  return parts.map((part, idx) => {
    if (/^\/packages\/[a-f0-9]{24}$/i.test(part)) {
      return (
        <Link
          key={idx}
          href={part}
          className="font-semibold underline decoration-[#C26D3A] underline-offset-2 text-[#14332A] hover:text-[#C26D3A]"
        >
          View Package
        </Link>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm **CaterPro Assistant**. Tell me your event type, guest count, and budget, and I'll recommend real packages available on CaterPro right now.",
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextHistory = [...messages, { role: "user" as const, content: trimmed }];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await apiRequest<{ reply: string }>("/api/ai/chat", {
        method: "POST",
        body: {
          message: trimmed,
          history: messages.slice(-8),
        },
      });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.data.reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I couldn't reach the catering advisor service right now. Please try again in a moment, or explore all packages on /packages.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="mb-3 flex h-[500px] w-[350px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-[#E5E1D8] bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-[#14332A] px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C26D3A]">
                  <Sparkles className="h-4 w-4 text-white" />
                </span>
                <div>
                  <p className="text-sm font-semibold leading-tight">CaterPro Assistant</p>
                  <p className="text-[11px] text-[#C2CCC8]">AI Menu & Budget Advisor</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
                aria-label="Close assistant"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAF8F4] p-4">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px] ${
                      msg.role === "user"
                        ? "rounded-br-sm bg-[#14332A] text-white"
                        : "rounded-bl-sm border border-[#E5E1D8] bg-white text-[#1C2421]"
                    }`}
                  >
                    {msg.role === "assistant"
                      ? renderMessageWithLinks(msg.content.replace(/\*\*/g, ""))
                      : msg.content}
                  </div>
                </div>
              ))}

              {loading ? (
                <div className="flex justify-start">
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-[#E5E1D8] bg-white px-4 py-3">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#C26D3A]" />
                    <span
                      className="h-2 w-2 animate-bounce rounded-full bg-[#C26D3A]"
                      style={{ animationDelay: "120ms" }}
                    />
                    <span
                      className="h-2 w-2 animate-bounce rounded-full bg-[#C26D3A]"
                      style={{ animationDelay: "240ms" }}
                    />
                  </div>
                </div>
              ) : null}

              {messages.length === 1 ? (
                <div className="space-y-1.5 pt-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5B6762]">
                    Try asking:
                  </p>
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="block w-full rounded-xl border border-[#E5E1D8] bg-white px-3 py-2 text-left text-xs text-[#14332A] transition hover:border-[#C26D3A] hover:bg-[#F9EDE5]/50 cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              ) : null}
              <div ref={endRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[#E5E1D8] bg-white p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about packages or budget..."
                disabled={loading}
                className="flex-1 rounded-xl border border-[#D8D3C8] bg-[#FAF8F4] px-3 py-2 text-xs text-[#1C2421] focus:border-[#14332A] focus:outline-none sm:text-sm"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C26D3A] text-white transition hover:bg-[#A85A2B] disabled:opacity-50 cursor-pointer"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full bg-[#14332A] px-4 py-3 text-sm font-semibold text-white shadow-xl transition hover:scale-105 hover:bg-[#0E251E] cursor-pointer"
        aria-label="Open CaterPro Assistant"
      >
        {open ? (
          <X className="h-5 w-5" />
        ) : (
          <>
            <Bot className="h-5 w-5 text-[#F0A45F]" />
            <span className="hidden sm:inline">Ask CaterPro AI</span>
          </>
        )}
      </button>
    </div>
  );
}
