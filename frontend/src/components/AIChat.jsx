import { useEffect, useRef, useState } from "react";
import api from "../lib/api";

const SESSION_KEY = "mirchi_chat_session";

export default function AIChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const sessionId = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    let s = localStorage.getItem(SESSION_KEY);
    if (!s) {
      s = `mirchi_${Math.random().toString(36).slice(2)}_${Date.now()}`;
      localStorage.setItem(SESSION_KEY, s);
    }
    sessionId.current = s;
  }, []);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{
        role: "assistant",
        content:
          "Yo. I'm MIRCHI Concierge — your AI fashion sidekick.\n\nAsk me about drops, sizing, styling, or what's worth your money. Let's go.",
      }]);
    }
  }, [open, messages.length]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", content: input };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const r = await api.post("/ai/chat", {
        session_id: sessionId.current,
        message: userMsg.content,
      });
      setMessages((m) => [...m, { role: "assistant", content: r.data.reply }]);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", content: "Connection hiccup. Try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = ["What's the new drop?", "Recommend an oversized tee", "How does sizing run?", "Track my order"];

  return (
    <>
      {/* FAB */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-24 lg:bottom-10 right-5 lg:right-10 z-40 w-14 h-14 lg:w-16 lg:h-16 rounded-full bg-mirchi-red text-white flex items-center justify-center shadow-2xl mirchi-glow hover:scale-110 transition-transform"
        aria-label="AI Concierge"
        data-testid="ai-chat-fab"
      >
        <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-[80] flex items-end justify-end" data-testid="ai-chat-panel">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="relative w-full md:w-[420px] h-[70vh] md:h-[600px] md:m-6 glass-deep border border-white/10 flex flex-col overflow-hidden md:rounded-md">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-surface-container-low/60">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-mirchi-red rounded-full flex items-center justify-center text-white">
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                </div>
                <div>
                  <p className="text-white font-display uppercase text-sm font-bold">Mirchi Concierge</p>
                  <p className="text-mirchi-red text-[10px] uppercase tracking-widest font-bold">● Live</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="text-on-surface-variant hover:text-mirchi-red p-1" data-testid="ai-chat-close">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    m.role === "user"
                      ? "bg-mirchi-red text-white rounded-md rounded-br-none"
                      : "bg-white/5 border border-white/10 text-white rounded-md rounded-bl-none"
                  }`}>
                    {m.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/10 px-4 py-3 rounded-md flex gap-1.5">
                    <span className="w-2 h-2 bg-mirchi-red rounded-full animate-pulse" />
                    <span className="w-2 h-2 bg-mirchi-red rounded-full animate-pulse" style={{ animationDelay: "0.2s" }} />
                    <span className="w-2 h-2 bg-mirchi-red rounded-full animate-pulse" style={{ animationDelay: "0.4s" }} />
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>
            {messages.length <= 1 && (
              <div className="px-5 pb-3 flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => setInput(s)} className="text-xs px-3 py-1.5 border border-white/10 text-on-surface-variant hover:border-mirchi-red hover:text-white">
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div className="border-t border-white/10 p-4 flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder="Ask anything…"
                className="flex-1 bg-surface-container-low border border-white/10 px-4 py-3 text-white text-sm focus:border-mirchi-red outline-none rounded-sm"
                data-testid="ai-chat-input"
                disabled={loading}
              />
              <button
                onClick={send}
                disabled={loading || !input.trim()}
                className="bg-mirchi-red text-white px-4 py-3 disabled:opacity-50 hover:brightness-110"
                data-testid="ai-chat-send"
              >
                <span className="material-symbols-outlined">send</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
