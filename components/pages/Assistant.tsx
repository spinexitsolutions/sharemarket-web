"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../ui/Icon";
import { EXPO } from "../ui/motion";

interface Turn {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = ["Tell me about Reliance Industries", "What is a P/E ratio?", "How does a SIP work?", "Which stocks are moving today?", "IPO me apply kaise karein?"];

/** Tiny, safe markdown: **bold**, _italic_, bullets and paragraphs. */
function render(text: string) {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const inline = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|\s)_(.+?)_(?=\s|$|[.,!?])/g, "$1<em>$2</em>");
  return text
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block.split("\n");
      if (lines.every((l) => /^\s*([-*•]|\d+\.)\s+/.test(l))) return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*([-*•]|\d+\.)\s+/, ""))}</li>`).join("")}</ul>`;
      if (/^#{1,3}\s/.test(block)) return `<p><strong>${inline(block.replace(/^#{1,3}\s/, ""))}</strong></p>`;
      return `<p>${lines.map(inline).join("<br/>")}</p>`;
    })
    .join("");
}

export function Assistant() {
  const params = useSearchParams();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const asked = useRef(false);

  async function ask(q: string) {
    const question = q.trim();
    if (!question || busy) return;
    const next = [...turns, { role: "user" as const, content: question }];
    setTurns(next);
    setInput("");
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next }) });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error ?? "Something went wrong");
      setTurns([...next, { role: "assistant", content: out.answer }]);
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  useEffect(() => {
    const q = params.get("q");
    if (q && !asked.current) {
      asked.current = true;
      ask(q);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns, busy]);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="bezel">
        <div className="bezel-core flex min-h-[60vh] flex-col p-4 md:p-6">
          <div className="flex-1 space-y-5" data-lenis-prevent>
            {!turns.length && (
              <div className="py-10 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-glow/40 to-up/30">
                  <Icon name="brain" className="h-6 w-6" />
                </span>
                <p className="mt-5 text-lg font-medium">Ask anything about the market</p>
                <p className="mt-1 text-sm text-mute">English, Hindi or Hinglish — your choice.</p>
                <div className="mt-8 flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => ask(s)} className="rounded-full bg-white/[0.04] px-4 py-2 text-sm text-bone/75 hairline transition-colors hover:bg-white/[0.08] hover:text-bone">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <AnimatePresence initial={false}>
              {turns.map((t, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.6, ease: EXPO }}
                  className={`flex ${t.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {t.role === "user" ? (
                    <p className="max-w-[85%] rounded-3xl rounded-br-md bg-bone px-4 py-2.5 text-[15px] text-ink">{t.content}</p>
                  ) : (
                    <div
                      className="prose-chat max-w-[90%] rounded-3xl rounded-bl-md bg-white/[0.04] px-5 py-4 text-[15px] leading-relaxed text-bone/85 hairline"
                      dangerouslySetInnerHTML={{ __html: render(t.content) }}
                    />
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            {busy && (
              <div className="flex gap-1.5 px-2">
                {[0, 1, 2].map((d) => (
                  <motion.span key={d} className="h-2 w-2 rounded-full bg-up" animate={{ opacity: [0.2, 1, 0.2], y: [0, -4, 0] }} transition={{ duration: 1, repeat: Infinity, delay: d * 0.15 }} />
                ))}
              </div>
            )}
            {error && <p className="text-sm text-down">{error}</p>}
            <div ref={endRef} />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="mt-6 flex items-center gap-2 rounded-full bg-white/[0.04] p-1.5 hairline"
          >
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about a stock, IPO or concept…" className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none placeholder:text-bone/35" maxLength={2000} />
            <button disabled={busy || !input.trim()} className="flex h-10 w-10 items-center justify-center rounded-full bg-bone text-ink transition-transform active:scale-95 disabled:opacity-40" aria-label="Send">
              <Icon name="arrow" className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </form>
        </div>
      </div>
      <p className="mt-4 text-center text-xs text-mute">AI answers can be wrong and are not investment advice.</p>
    </div>
  );
}
