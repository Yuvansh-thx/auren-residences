"use client";

import React, { useState } from "react";
import { MessageSquare, Send, Sparkles, X } from "lucide-react";
import type { PropertyRecord } from "@/lib/seed-data";

interface Recommendation {
  slug: string;
  code: string;
  name: string;
  priceFormatted: string;
  action: "inspect" | "book" | "calculator";
}

interface ChatMsg {
  role: "assistant" | "user";
  text: string;
  recommendations?: Recommendation[];
}

interface ConciergeWidgetProps {
  atmosphere: "sunset" | "midnight";
  properties: PropertyRecord[];
  onInspectProperty: (p: PropertyRecord) => void;
  onBookViewing: (p: PropertyRecord) => void;
}

export default function ConciergeWidget({
  atmosphere,
  properties,
  onInspectProperty,
  onBookViewing,
}: ConciergeWidgetProps) {
  const isNight = atmosphere === "midnight";
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      text: "Welcome to Auren Advisory. Ask me about Villa 07, travertine engineering, rental yields, or scheduling a twilight viewing.",
    },
  ]);

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: query }]);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: query }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply || "Our advisory team is ready to assist.",
          recommendations: data.recommendations || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Unable to reach the concierge desk momentarily.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (rec: Recommendation) => {
    const villa = properties.find((p) => p.slug === rec.slug) || properties[0];
    if (!villa) return;
    if (rec.action === "book") {
      onBookViewing(villa);
    } else if (rec.action === "calculator") {
      document.getElementById("calculator")?.scrollIntoView({ behavior: "smooth" });
      setOpen(false);
    } else {
      onInspectProperty(villa);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group flex items-center gap-2.5 rounded-full bg-[#B89362] hover:bg-[#A07C4E] text-white px-4 py-3 shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer"
        >
          <Sparkles className="h-4 w-4 animate-pulse" />
          <span className="font-tech text-[10.5px] tracking-[0.18em] uppercase font-medium">
            Auren Concierge
          </span>
        </button>
      ) : (
        <div
          className={`flex h-[460px] w-[340px] sm:w-[375px] flex-col overflow-hidden rounded-sm border shadow-2xl ${
            isNight
              ? "bg-[#12161D] border-[#B89362]/45 text-[#F2EDE4]"
              : "bg-[#F6F4EF] border-[#B89362]/45 text-[#1F1D1A]"
          }`}
        >
          <div className="flex items-center justify-between border-b border-current/12 px-4 py-3 bg-[#B89362] text-white">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              <span className="font-tech text-[10.5px] tracking-[0.18em] uppercase font-medium">
                Architectural Advisory Desk
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="opacity-85 hover:opacity-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-sm px-3 py-2 leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#B89362] text-white"
                      : isNight
                        ? "bg-white/10"
                        : "bg-white border border-black/10"
                  }`}
                >
                  {m.text}
                </div>
                {m.recommendations && m.recommendations.length > 0 && (
                  <div className="mt-2 flex flex-col gap-1.5 w-[88%]">
                    {m.recommendations.map((rec) => (
                      <button
                        key={`${rec.slug}-${rec.action}`}
                        type="button"
                        onClick={() => handleAction(rec)}
                        className="flex items-center justify-between border border-[#B89362]/45 bg-[#B89362]/10 hover:bg-[#B89362]/20 px-2.5 py-1.5 text-left font-tech text-[10px] transition-colors cursor-pointer"
                      >
                        <span>
                          {rec.code} · {rec.name}
                        </span>
                        <span className="text-[#B89362]">
                          {rec.priceFormatted} →
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <p className="font-tech text-[10px] opacity-60">
                Consulting architectural portfolio...
              </p>
            )}
          </div>

          {/* Quick Suggested Queries */}
          <div className="flex gap-1.5 overflow-x-auto px-3 py-1.5 border-t border-current/10">
            {[
              "Tell me about Villa 07",
              "6 bedroom estates",
              "Book twilight viewing",
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="shrink-0 rounded-full border border-current/20 hover:border-[#B89362] px-2.5 py-1 text-[9.5px] font-tech cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center border-t border-current/12 p-2 gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about villas, specs, financing..."
              className="flex-1 bg-transparent px-2.5 py-1.5 text-xs focus:outline-none"
            />
            <button
              type="submit"
              className="bg-[#B89362] hover:bg-[#A07C4E] text-white p-2 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
