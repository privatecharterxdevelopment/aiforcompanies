"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, CheckCircle, Sparkles } from "lucide-react";
import { RealAnalysisResult } from "./WebsiteAnalyzer";

interface ChatMessage {
  id: string;
  role: "ai" | "user";
  content: string;
}

interface Props {
  domain: string;
  companyName?: string;
  analysisResult?: RealAnalysisResult;
  selectedServices?: string[];
  userDescription?: string;
  onSubmitRequest: (messages: ChatMessage[]) => void;
}

// Smart response system based on user input context
function generateAIResponse(
  userMessage: string,
  messageHistory: ChatMessage[],
  domain: string,
  companyName: string | undefined,
  analysis?: RealAnalysisResult
): string {
  const lower = userMessage.toLowerCase();
  const msgCount = messageHistory.filter((m) => m.role === "user").length;
  const nameOrDomain = companyName || domain || "your project";

  // Greeting / first message responses
  if (msgCount === 0 || lower.match(/^(hi|hello|hey|good|start)/)) {
    if (analysis) {
      return `Welcome! I've reviewed the analysis for ${nameOrDomain}. Your site scored ${analysis.scores.overall}/100 overall. I'm here to understand exactly what you need — tell me about your business challenges, what you'd like to automate, or any specific AI solution you have in mind.`;
    }
    return `Welcome! I'm here to help scope ${nameOrDomain}. Tell me about your business challenges, what you'd like to automate, or any specific AI solution you have in mind.`;
  }

  // Customer support / chatbot related
  if (lower.match(/chat ?bot|customer (support|service)|ticket|help ?desk|support/)) {
    return `Great — an AI-powered customer support system is one of the most impactful integrations. Based on your site, we can build a chatbot that handles FAQs, order inquiries, and common issues 24/7. Most clients see 40-60% reduction in support tickets. Would you like this integrated directly into your website, or also across channels like email and social media?`;
  }

  // E-commerce / orders
  if (lower.match(/ecommerce|e-commerce|shop|store|order|product|cart|checkout|sell/)) {
    return `E-commerce automation is a great fit. We can set up AI-driven product recommendations, automated order processing, smart inventory management, and personalized customer journeys. For ${nameOrDomain}, this could mean automated responses to order inquiries, dynamic pricing, and AI-generated product descriptions. What's your current order volume, roughly?`;
  }

  // Fulfillment / shipping / tracking
  if (lower.match(/fulfil|shipping|track|delivery|warehouse|logistics|supply chain/)) {
    return `Smart fulfillment is where AI really shines. We can automate the entire flow — from order received to shipping label generated, with real-time tracking updates sent automatically to customers. This includes intelligent carrier selection, predictive delivery estimates, and automated exception handling. Do you currently handle fulfillment in-house or through a 3PL?`;
  }

  // Automation / processes
  if (lower.match(/automat|process|workflow|manual|repetitive|efficiency|streamline/)) {
    return `Process automation can save significant time. Tell me more about which specific processes are eating up the most time — is it data entry, reporting, email handling, document processing, or something else? Once I understand your pain points, I can outline exactly what we'd automate and the expected time savings.`;
  }

  // Revenue / income / money
  if (lower.match(/revenue|income|money|profit|monetiz|earn|ROI|cost/)) {
    return `AI can open new revenue streams in several ways: automated upselling and cross-selling, AI-generated content that drives organic traffic, personalized marketing that increases conversion rates, and predictive analytics for smarter business decisions. For a site like ${nameOrDomain}, where do you see the biggest revenue opportunity?`;
  }

  // Monitoring / analytics
  if (lower.match(/monitor|analytic|dashboard|data|report|insight|metric/)) {
    return `We build real-time AI monitoring dashboards tailored to your KPIs. This includes automated anomaly detection, predictive trend analysis, and smart alerts.${analysis ? ` Your current performance data shows ${analysis.issues.length} areas that could benefit from continuous monitoring.` : ""} Would you want this focused on website performance, business metrics, or both?`;
  }

  // Content / marketing
  if (lower.match(/content|marketing|seo|blog|social media|email marketing|copy/)) {
    return `AI content generation can 3x your marketing output. We can set up automated blog writing, social media scheduling, SEO-optimized product descriptions, and personalized email campaigns.${analysis?.scores.seo ? ` Your current SEO score is ${analysis.scores.seo}/100 — there's definite room for AI-driven improvement.` : ""} What content types are most important for your business?`;
  }

  // Custom / specific solution
  if (lower.match(/custom|specific|unique|special|bespoke|tailor/)) {
    return `We specialize in custom AI solutions. Tell me more about the specific challenge you're facing — even if it seems unusual. We've built everything from AI-powered quality control systems to automated legal document review. What's the problem you most want solved?`;
  }

  // Budget / pricing
  if (lower.match(/budget|price|cost|how much|expensive|afford|invest|cheap|quick|simple|basic|small|starter|minimum/)) {
    return `We tailor pricing to the scope of each project:\n\n• **AI Chatbot Integration: $5K+** — Full customer support automation.\n• **E-Commerce Suite: $15K-$50K** — End-to-end automation with fulfillment.\n• **Enterprise Custom: Scoped individually**\n\nEvery project starts with a free analysis and a no-obligation proposal. What fits your current needs?`;
  }

  // Timeline
  if (lower.match(/when|timeline|how long|deadline|start|launch|fast|quick|urgent/)) {
    return `Typical timelines: an AI chatbot can be live in 1-2 weeks, e-commerce automation in 3-4 weeks, and full custom solutions in 6-12 weeks depending on scope. When are you looking to have this up and running?`;
  }

  // Contact info / email / phone
  if (lower.match(/email|phone|call|contact|reach|name is|my name/)) {
    return `Thanks for sharing that! I've noted your details. Is there anything else about your needs I should know before we compile your request? Feel free to tell me about any specific pain points, goals, or requirements.`;
  }

  // Yes / agreement / ready
  if (lower.match(/^(yes|yeah|yep|sure|ok|okay|ready|let's|lets|go ahead|sounds good|perfect)/)) {
    if (msgCount >= 3) {
      return `Excellent! I have a great picture of what ${nameOrDomain} needs. Hit the "Send Request" button below and our team will put together a detailed proposal within 24 hours — completely free, no obligation.`;
    }
    return `Great! Could you tell me a bit more about what you're hoping to achieve? For example: Are you looking to reduce costs, increase revenue, improve customer experience, or automate specific workflows?`;
  }

  // Company size / team
  if (lower.match(/employee|team|people|staff|company size|small|medium|large|enterprise/)) {
    return `That helps me understand the scale. Based on your team size, I'd recommend starting with the solutions that give the fastest ROI and then expanding. What are the biggest bottlenecks your team faces day-to-day?`;
  }

  // Thank you / appreciation
  if (lower.match(/thank|thanks|appreciate|helpful/)) {
    return `You're welcome! I'm here to help figure out the best AI strategy for ${nameOrDomain}. Is there anything else you'd like to know, or shall we go ahead and send this to our team for a custom proposal?`;
  }

  // Default — encourage more detail
  const prompts = [
    `That's helpful context. Can you tell me more about what specific outcomes you're hoping for? For instance, are you focused on saving time, reducing costs, improving customer experience, or growing revenue?`,
    `Interesting. To give you the best recommendation, it helps to know: what's the most time-consuming or frustrating part of your current operations?`,
    `Got it. Based on your site analysis and what you've shared, I can see several strong AI opportunities. Would you like to focus on customer-facing automation, internal process optimization, or both?`,
    `I appreciate the detail. Let me ask — do you have any existing tools or platforms (CRM, ERP, e-commerce platform) that the AI solution would need to integrate with?`,
  ];

  return prompts[msgCount % prompts.length];
}

export default function AIChat({
  domain,
  companyName,
  analysisResult,
  selectedServices = [],
  userDescription = "",
  onSubmitRequest,
}: Props) {
  const nameOrDomain = companyName || domain || "your project";
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    const startTimer = setTimeout(() => {
      setIsTyping(true);
    }, 0);
    const msgTimer = setTimeout(() => {
      setMessages([
        {
          id: "ai-0",
          role: "ai",
          content: domain
        ? `Hi! I've analyzed ${nameOrDomain} and see you're interested in: ${selectedServices.length > 0 ? selectedServices.join(", ") : "AI automation"}.\n\nGreat choices. I'd love to understand your specific needs better — what are the biggest challenges you're facing right now? The more detail you share, the more accurate our proposal will be.`
        : `Hi! Thanks for reaching out. I see you're interested in: ${selectedServices.length > 0 ? selectedServices.join(", ") : "AI automation"}.${userDescription ? `\n\nYou mentioned: "${userDescription}" — that's a great starting point.` : ""}\n\nTell me more about your situation — who is this for, what's the current workflow, and what would the ideal outcome look like?`,
        },
      ]);
      setIsTyping(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }, 1000);
    return () => {
      clearTimeout(startTimer);
      clearTimeout(msgTimer);
    };
  }, [domain, companyName, analysisResult, selectedServices, userDescription, nameOrDomain]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  function handleSend() {
    const value = inputValue.trim();
    if (!value || isTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: value,
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputValue("");
    setIsTyping(true);

    // Generate contextual response
    setTimeout(() => {
      const aiResponse = generateAIResponse(
        value,
        newMessages,
        domain,
        companyName,
        analysisResult
      );

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: "ai",
          content: aiResponse,
        },
      ]);
      setIsTyping(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }, 800 + Math.random() * 800);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleFinalSubmit() {
    setSubmitted(true);
    onSubmitRequest(messages);
  }

  const userMessageCount = messages.filter((m) => m.role === "user").length;

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col"
        style={{ height: "70vh" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-neutral-900 flex items-center justify-center">
              <Bot size={20} className="text-white" />
            </div>
            <div>
              <div className="font-semibold text-sm text-neutral-900">AI Consultant</div>
              <div className="text-xs text-green-600 flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                Online
              </div>
            </div>
          </div>
          <div className="text-xs text-neutral-400">
            {companyName || domain}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-neutral-50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "ai" && (
                <div className="w-8 h-8 rounded-lg bg-neutral-200 flex items-center justify-center shrink-0 mt-1">
                  <Sparkles size={16} className="text-neutral-600" />
                </div>
              )}
              <div
                className={`max-w-[80%] px-4 py-3 text-sm whitespace-pre-line ${
                  msg.role === "user"
                    ? "bg-neutral-900 text-white rounded-2xl rounded-br-sm"
                    : "bg-white text-neutral-700 rounded-2xl rounded-bl-sm border border-neutral-200 shadow-sm"
                }`}
              >
                {msg.content}
              </div>
              {msg.role === "user" && (
                <div className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center shrink-0 mt-1">
                  <User size={16} className="text-neutral-500" />
                </div>
              )}
            </div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-lg bg-neutral-200 flex items-center justify-center shrink-0 mt-1">
                <Sparkles size={16} className="text-neutral-600" />
              </div>
              <div className="bg-white px-4 py-3 rounded-2xl rounded-bl-sm border border-neutral-200 shadow-sm flex gap-1.5">
                <div className="w-2 h-2 bg-neutral-300 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-2 h-2 bg-neutral-300 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-2 h-2 bg-neutral-300 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}

          {/* Submit button appears after 2+ messages */}
          {userMessageCount >= 2 && !submitted && !isTyping && (
            <div className="flex justify-center pt-4">
              <button
                onClick={handleFinalSubmit}
                className="px-8 py-3 bg-neutral-900 text-white rounded-xl font-semibold flex items-center gap-2 hover:bg-neutral-800 transition-colors shadow-lg"
              >
                <Send size={18} />
                Send Request to Our Team
              </button>
            </div>
          )}

          {/* Submitted confirmation */}
          {submitted && (
            <div className="flex justify-center pt-4">
              <div className="bg-white rounded-2xl border border-neutral-200 p-6 text-center max-w-sm shadow-sm">
                <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={32} className="text-green-500" />
                </div>
                <h3 className="font-bold text-lg text-neutral-900 mb-2">Request Sent!</h3>
                <p className="text-sm text-neutral-500">
                  Our team will review your conversation and analysis for {companyName || domain} and get back to you within 24 hours with a custom proposal.
                </p>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input area */}
        {!submitted && (
          <div className="border-t border-neutral-100 p-4 bg-white">
            <div className="flex items-end gap-3">
              <textarea
                ref={inputRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Tell us what you need — be as specific or general as you like..."
                rows={1}
                className="flex-1 bg-neutral-50 text-neutral-900 rounded-xl px-4 py-3 text-sm outline-none border border-neutral-200 focus:border-neutral-400 transition-colors placeholder:text-neutral-400 resize-none"
                style={{ minHeight: "44px", maxHeight: "120px" }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = "44px";
                  target.style.height = target.scrollHeight + "px";
                }}
              />
              <button
                onClick={handleSend}
                disabled={!inputValue.trim() || isTyping}
                className="p-3 bg-neutral-900 text-white rounded-xl hover:bg-neutral-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <Send size={18} />
              </button>
            </div>
            <p className="text-xs text-neutral-300 mt-2 text-center">
              Press Enter to send · Shift+Enter for new line
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
