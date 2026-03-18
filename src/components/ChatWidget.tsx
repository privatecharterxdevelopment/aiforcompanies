"use client";

import { useState, useRef, useEffect } from "react";
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  User,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

interface WidgetMessage {
  id: string;
  role: "ai" | "user";
  content: string;
}

type WidgetStep = "intro" | "chat" | "sent";

function widgetResponse(userMsg: string, msgCount: number): string {
  const lower = userMsg.toLowerCase();

  if (lower.match(/chat ?bot|support|customer service|ticket/)) {
    return "AI customer support is one of our most requested solutions! We can have a chatbot live on your site within days. Would you like a free website analysis first, or should I take your details so our team can reach out?";
  }
  if (lower.match(/price|cost|budget|how much|\$/)) {
    return "We tailor pricing to the scope of each project — from chatbot integrations to full enterprise automation. Every engagement starts with a free analysis and a no-obligation proposal. Want me to connect you with our team for a quote?";
  }
  if (lower.match(/automat|process|workflow|fulfil|shipping|ecommerce|e-commerce/)) {
    return "We automate everything from order processing to fulfillment and tracking. Most clients see results within the first week. Can you tell me a bit more about what you'd like to automate?";
  }
  if (lower.match(/help|need|looking for|want|interested/)) {
    return "I'd love to help! Could you tell me a bit more about your business and what challenges you're facing? That way I can point you to the right solution.";
  }
  if (lower.match(/^(yes|yeah|sure|ok|okay|please|go ahead)/)) {
    return "Great! Our team will review your message and get back to you within a few hours. In the meantime, you can also try our free website analysis tool on this page — it shows exactly where AI can help your business.";
  }
  if (lower.match(/thank|thanks/)) {
    return "You're welcome! Don't hesitate to reach out anytime. You can also run a free analysis of your website using the tool above — it only takes 30 seconds.";
  }

  const defaults = [
    "That's interesting! Could you tell me more about your specific needs? I want to make sure we point you to the right solution.",
    "Got it. We work with companies of all sizes on AI integration. What's the main challenge you're hoping AI can solve?",
    "Thanks for sharing that. Our team can definitely help with this. Would you like me to have someone reach out to you directly?",
  ];
  return defaults[msgCount % defaults.length];
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<WidgetStep>("intro");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [messages, setMessages] = useState<WidgetMessage[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showPulse, setShowPulse] = useState(true);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const initRef = useRef(false);

  // Auto-open hint after 5s
  useEffect(() => {
    const timer = setTimeout(() => setShowPulse(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  function handleStartChat() {
    if (!name.trim() || !email.trim()) return;
    setStep("chat");
    // Opening AI message
    if (!initRef.current) {
      initRef.current = true;
      setTimeout(() => {
        setIsTyping(true);
      }, 0);
      setTimeout(() => {
        setMessages([
          {
            id: "ai-0",
            role: "ai",
            content: `Hi ${name.split(" ")[0]}! Thanks for reaching out. How can we help you today? Feel free to ask about any of our AI solutions, pricing, or just describe what you need.`,
          },
        ]);
        setIsTyping(false);
        setTimeout(() => inputRef.current?.focus(), 100);
      }, 800);
    }
  }

  function handleSend() {
    const val = input.trim();
    if (!val || isTyping) return;

    const userMsg: WidgetMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: val,
    };
    const newMsgs = [...messages, userMsg];
    setMessages(newMsgs);
    setInput("");
    setIsTyping(true);

    const userCount = newMsgs.filter((m) => m.role === "user").length;

    setTimeout(() => {
      const response = widgetResponse(val, userCount);
      setMessages((prev) => [
        ...prev,
        { id: `ai-${Date.now()}`, role: "ai", content: response },
      ]);
      setIsTyping(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }, 600 + Math.random() * 600);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  async function handleSubmitAll() {
    try {
      await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          messages: messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
    } catch {
      // Silently fail — still show success to user
    }
    setStep("sent");
  }

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={() => {
            setOpen(true);
            setShowPulse(false);
          }}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-neutral-900 text-white flex items-center justify-center shadow-lg hover:bg-neutral-800 transition-all duration-300 hover:scale-105"
        >
          {showPulse && (
            <span className="absolute inset-0 rounded-full bg-neutral-900 animate-ping opacity-20" />
          )}
          <MessageCircle size={24} />
        </button>
      )}

      {/* Widget panel */}
      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-[380px] max-h-[520px] bg-white rounded-2xl shadow-2xl shadow-black/10 border border-neutral-200 flex flex-col overflow-hidden animate-fade-up">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-neutral-900 flex items-center justify-center">
                <Sparkles size={16} className="text-white" />
              </div>
              <div>
                <div className="text-sm font-semibold text-neutral-900">Chat with us</div>
                <div className="text-xs text-green-600 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  We reply instantly
                </div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-400 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* INTRO — collect name/email/phone */}
          {step === "intro" && (
            <div className="p-5 flex-1">
              <p className="text-sm text-neutral-600 mb-5 leading-relaxed">
                Tell us a bit about yourself and we&apos;ll connect you with the right solution. It only takes a moment.
              </p>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-neutral-500 mb-1 block">
                    Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-200 text-sm text-neutral-900 outline-none focus:border-neutral-400 transition-colors placeholder:text-neutral-400"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-500 mb-1 block">
                    Email <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-200 text-sm text-neutral-900 outline-none focus:border-neutral-400 transition-colors placeholder:text-neutral-400"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-500 mb-1 block">
                    Phone <span className="text-neutral-300">(optional)</span>
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-200 text-sm text-neutral-900 outline-none focus:border-neutral-400 transition-colors placeholder:text-neutral-400"
                  />
                </div>
              </div>
              <button
                onClick={handleStartChat}
                disabled={!name.trim() || !email.trim()}
                className="w-full mt-5 py-3 bg-neutral-900 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 hover:bg-neutral-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Start Chat
                <ArrowRight size={16} />
              </button>
              <p className="text-[11px] text-neutral-400 text-center mt-3">
                Your info is only used to contact you. We never spam.
              </p>
            </div>
          )}

          {/* CHAT */}
          {step === "chat" && (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-neutral-50" style={{ maxHeight: 320 }}>
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex gap-2.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {msg.role === "ai" && (
                      <div className="w-7 h-7 rounded-md bg-neutral-200 flex items-center justify-center shrink-0 mt-1">
                        <Sparkles size={13} className="text-neutral-600" />
                      </div>
                    )}
                    <div
                      className={`max-w-[78%] px-3.5 py-2.5 text-[13px] leading-relaxed ${
                        msg.role === "user"
                          ? "bg-neutral-900 text-white rounded-2xl rounded-br-sm"
                          : "bg-white text-neutral-700 rounded-2xl rounded-bl-sm border border-neutral-200"
                      }`}
                    >
                      {msg.content}
                    </div>
                    {msg.role === "user" && (
                      <div className="w-7 h-7 rounded-md bg-neutral-100 flex items-center justify-center shrink-0 mt-1">
                        <User size={13} className="text-neutral-500" />
                      </div>
                    )}
                  </div>
                ))}

                {isTyping && (
                  <div className="flex gap-2.5 justify-start">
                    <div className="w-7 h-7 rounded-md bg-neutral-200 flex items-center justify-center shrink-0 mt-1">
                      <Sparkles size={13} className="text-neutral-600" />
                    </div>
                    <div className="bg-white px-3.5 py-2.5 rounded-2xl rounded-bl-sm border border-neutral-200 flex gap-1.5">
                      <div className="w-1.5 h-1.5 bg-neutral-300 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <div className="w-1.5 h-1.5 bg-neutral-300 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <div className="w-1.5 h-1.5 bg-neutral-300 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                )}

                {/* Show send button after 2+ user messages */}
                {messages.filter((m) => m.role === "user").length >= 2 && !isTyping && (
                  <div className="flex justify-center pt-2">
                    <button
                      onClick={handleSubmitAll}
                      className="px-5 py-2 bg-neutral-900 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 hover:bg-neutral-800 transition-colors"
                    >
                      <Send size={13} />
                      Send to Our Team
                    </button>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Input */}
              <div className="border-t border-neutral-100 p-3 bg-white">
                <div className="flex items-end gap-2">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type your message..."
                    rows={1}
                    className="flex-1 bg-neutral-50 text-neutral-900 rounded-lg px-3.5 py-2.5 text-[13px] outline-none border border-neutral-200 focus:border-neutral-400 transition-colors placeholder:text-neutral-400 resize-none"
                    style={{ minHeight: "38px", maxHeight: "80px" }}
                    onInput={(e) => {
                      const t = e.target as HTMLTextAreaElement;
                      t.style.height = "38px";
                      t.style.height = t.scrollHeight + "px";
                    }}
                  />
                  <button
                    onClick={handleSend}
                    disabled={!input.trim() || isTyping}
                    className="p-2.5 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <Send size={15} />
                  </button>
                </div>
              </div>
            </>
          )}

          {/* SENT */}
          {step === "sent" && (
            <div className="p-6 flex-1 flex flex-col items-center justify-center text-center">
              <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mb-4">
                <CheckCircle size={28} className="text-green-500" />
              </div>
              <h3 className="font-bold text-neutral-900 mb-2">Message Sent!</h3>
              <p className="text-sm text-neutral-500 leading-relaxed mb-5">
                Thanks, {name.split(" ")[0]}! Our team will review your conversation and get back to you at <strong className="text-neutral-700">{email}</strong> within a few hours.
              </p>
              <button
                onClick={() => setOpen(false)}
                className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors"
              >
                Close
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
