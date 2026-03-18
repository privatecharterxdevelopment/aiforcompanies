"use client";

import { useState, useEffect } from "react";
import {
  Cpu,
  ShoppingCart,
  TrendingUp,
  Package,
  MessageSquare,
  BarChart3,
  Zap,
  ArrowLeft,
  ArrowRight,
  Shield,
  Clock,
  Star,
  CheckCircle,
  Users,
  Headphones,
  Lock,
  Award,
  ChevronRight,
  FileText,
  ScanLine,
  Share2,
  Workflow,
  Fingerprint,
  Instagram,
} from "lucide-react";
import CompanySearch, { CompanyResult } from "@/components/CompanySearch";
import WebsiteAnalyzer, { RealAnalysisResult } from "@/components/WebsiteAnalyzer";
import AIChat from "@/components/AIChat";
import ChatWidget from "@/components/ChatWidget";

type AppStep = "landing" | "analyzing" | "selectServices" | "contact" | "selectPro" | "chat" | "done";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
  image: string;
  specialties: string[];
  bio: string;
  experience: string;
  languages: string[];
}

const ALL_SERVICES = [
  "n8n Workflow Automation",
  "AI Customer Support",
  "PDF & Document Automation",
  "ID & Passport Verification",
  "Social Media Automation",
  "E-Commerce Automation",
  "Smart Fulfillment & Tracking",
  "Data Extraction & Validation",
  "API & System Integration",
  "Revenue Generation",
  "Monitoring & Analytics",
  "Custom AI Solutions",
];

const TEAM: TeamMember[] = [
  { id: "alex", name: "Alex M.", role: "Lead Automation Engineer", avatar: "AM", image: "https://i.pravatar.cc/150?img=11", specialties: ["n8n Workflow Automation", "API & System Integration", "E-Commerce Automation", "Custom AI Solutions"], bio: "Full-stack automation specialist. Builds complex n8n workflows and API integrations for e-commerce and SaaS companies.", experience: "6+ years", languages: ["English", "German"] },
  { id: "sarah", name: "Sarah L.", role: "AI & Chatbot Specialist", avatar: "SL", image: "https://i.pravatar.cc/150?img=5", specialties: ["AI Customer Support", "Social Media Automation", "Revenue Generation", "Custom AI Solutions"], bio: "Designs intelligent chatbots and AI-driven customer journeys. Expert in conversational AI and social media automation.", experience: "5+ years", languages: ["English", "French"] },
  { id: "daniel", name: "Daniel K.", role: "Document & Compliance Engineer", avatar: "DK", image: "https://i.pravatar.cc/150?img=12", specialties: ["PDF & Document Automation", "ID & Passport Verification", "Data Extraction & Validation", "Monitoring & Analytics"], bio: "Specializes in document processing, KYC/AML flows, and OCR-based data extraction for regulated industries.", experience: "7+ years", languages: ["English", "German", "Turkish"] },
  { id: "maria", name: "Maria R.", role: "E-Commerce & Fulfillment Expert", avatar: "MR", image: "https://i.pravatar.cc/150?img=23", specialties: ["E-Commerce Automation", "Smart Fulfillment & Tracking", "n8n Workflow Automation", "Monitoring & Analytics"], bio: "End-to-end e-commerce automation — from order intake to fulfillment, tracking, and returns. Shopify & WooCommerce certified.", experience: "4+ years", languages: ["English", "Spanish"] },
  { id: "james", name: "James T.", role: "Senior Backend Engineer", avatar: "JT", image: "https://i.pravatar.cc/150?img=53", specialties: ["API & System Integration", "n8n Workflow Automation", "Monitoring & Analytics", "Custom AI Solutions"], bio: "Backend systems architect. Connects CRMs, ERPs, and custom APIs into unified automation pipelines.", experience: "8+ years", languages: ["English"] },
  { id: "lisa", name: "Lisa W.", role: "Social Media Strategist", avatar: "LW", image: "https://i.pravatar.cc/150?img=44", specialties: ["Social Media Automation", "Revenue Generation", "AI Customer Support"], bio: "Automates social media scheduling, engagement tracking, and AI-generated content across all major platforms.", experience: "4+ years", languages: ["English", "German"] },
  { id: "omar", name: "Omar H.", role: "KYC & Identity Specialist", avatar: "OH", image: "https://i.pravatar.cc/150?img=51", specialties: ["ID & Passport Verification", "Data Extraction & Validation", "PDF & Document Automation"], bio: "Expert in automated identity verification, KYC/AML compliance, and fraud detection for financial services.", experience: "6+ years", languages: ["English", "Arabic"] },
  { id: "nina", name: "Nina P.", role: "Data Engineer", avatar: "NP", image: "https://i.pravatar.cc/150?img=47", specialties: ["Data Extraction & Validation", "Monitoring & Analytics", "API & System Integration", "Custom AI Solutions"], bio: "Transforms raw data into structured insights. OCR, web scraping, and real-time analytics dashboards.", experience: "5+ years", languages: ["English", "Russian"] },
  { id: "tom", name: "Tom B.", role: "Workflow Architect", avatar: "TB", image: "https://i.pravatar.cc/150?img=59", specialties: ["n8n Workflow Automation", "E-Commerce Automation", "PDF & Document Automation"], bio: "Designs scalable n8n workflows that replace manual processes. 300+ workflows deployed across industries.", experience: "5+ years", languages: ["English", "Dutch"] },
  { id: "elena", name: "Elena V.", role: "Conversational AI Designer", avatar: "EV", image: "https://i.pravatar.cc/150?img=24", specialties: ["AI Customer Support", "Custom AI Solutions", "Revenue Generation"], bio: "Builds AI chatbots that actually convert. Specializes in sales automation and intelligent lead qualification.", experience: "4+ years", languages: ["English", "Italian"] },
  { id: "marcus", name: "Marcus J.", role: "DevOps & Integration Lead", avatar: "MJ", image: "https://i.pravatar.cc/150?img=52", specialties: ["API & System Integration", "Monitoring & Analytics", "n8n Workflow Automation", "Custom AI Solutions"], bio: "Connects disparate systems and ensures automation pipelines run reliably at scale. Cloud infrastructure expert.", experience: "7+ years", languages: ["English", "Swedish"] },
  { id: "sophie", name: "Sophie C.", role: "E-Commerce Specialist", avatar: "SC", image: "https://i.pravatar.cc/150?img=20", specialties: ["E-Commerce Automation", "Smart Fulfillment & Tracking", "Revenue Generation", "Social Media Automation"], bio: "Shopify, WooCommerce, and custom e-commerce automation. Dynamic pricing, upselling, and automated returns.", experience: "3+ years", languages: ["English", "French"] },
  { id: "raj", name: "Raj P.", role: "AI/ML Engineer", avatar: "RP", image: "https://i.pravatar.cc/150?img=68", specialties: ["Custom AI Solutions", "Data Extraction & Validation", "AI Customer Support", "Monitoring & Analytics"], bio: "Builds custom machine learning models and AI pipelines. NLP, computer vision, and predictive analytics.", experience: "6+ years", languages: ["English", "Hindi"] },
  { id: "anna", name: "Anna F.", role: "Process Automation Consultant", avatar: "AF", image: "https://i.pravatar.cc/150?img=25", specialties: ["n8n Workflow Automation", "PDF & Document Automation", "E-Commerce Automation"], bio: "Maps business processes and turns them into automated workflows. Reduces operational costs by 30-60%.", experience: "5+ years", languages: ["English", "German", "Polish"] },
  { id: "chris", name: "Chris N.", role: "Fulfillment Engineer", avatar: "CN", image: "https://i.pravatar.cc/150?img=57", specialties: ["Smart Fulfillment & Tracking", "E-Commerce Automation", "API & System Integration"], bio: "Automates the entire fulfillment chain — carrier selection, label generation, tracking, and exception handling.", experience: "4+ years", languages: ["English"] },
  { id: "yuki", name: "Yuki A.", role: "Document Intelligence Lead", avatar: "YA", image: "https://i.pravatar.cc/150?img=38", specialties: ["PDF & Document Automation", "Data Extraction & Validation", "ID & Passport Verification", "Custom AI Solutions"], bio: "AI-powered document processing — invoices, contracts, forms. Builds end-to-end document pipelines.", experience: "5+ years", languages: ["English", "Japanese"] },
  { id: "david", name: "David S.", role: "Revenue Optimization Specialist", avatar: "DS", image: "https://i.pravatar.cc/150?img=60", specialties: ["Revenue Generation", "E-Commerce Automation", "AI Customer Support", "Social Media Automation"], bio: "Drives revenue through AI-powered upselling, cross-selling, and conversion optimization strategies.", experience: "6+ years", languages: ["English", "Portuguese"] },
  { id: "lena", name: "Lena M.", role: "Compliance Automation Expert", avatar: "LM", image: "https://i.pravatar.cc/150?img=32", specialties: ["ID & Passport Verification", "PDF & Document Automation", "Monitoring & Analytics", "Data Extraction & Validation"], bio: "Automates compliance workflows — GDPR, KYC, AML. Ensures regulatory requirements are met without manual overhead.", experience: "7+ years", languages: ["English", "German"] },
  { id: "kevin", name: "Kevin Z.", role: "Integration Specialist", avatar: "KZ", image: "https://i.pravatar.cc/150?img=54", specialties: ["API & System Integration", "n8n Workflow Automation", "Custom AI Solutions"], bio: "CRM, ERP, and third-party API integrations. Makes systems talk to each other seamlessly.", experience: "5+ years", languages: ["English", "Mandarin"] },
  { id: "julia", name: "Julia H.", role: "Customer Experience Designer", avatar: "JH", image: "https://i.pravatar.cc/150?img=26", specialties: ["AI Customer Support", "Social Media Automation", "Revenue Generation", "Custom AI Solutions"], bio: "Designs end-to-end customer journeys powered by AI. From first touch to retention automation.", experience: "4+ years", languages: ["English", "Spanish"] },
  { id: "max", name: "Max L.", role: "Analytics Engineer", avatar: "ML", image: "https://i.pravatar.cc/150?img=14", specialties: ["Monitoring & Analytics", "Data Extraction & Validation", "Custom AI Solutions", "API & System Integration"], bio: "Builds real-time monitoring dashboards and anomaly detection systems. Makes data actionable.", experience: "5+ years", languages: ["English", "German"] },
  { id: "priya", name: "Priya K.", role: "Automation Consultant", avatar: "PK", image: "https://i.pravatar.cc/150?img=43", specialties: ["n8n Workflow Automation", "PDF & Document Automation", "Social Media Automation", "E-Commerce Automation"], bio: "Helps businesses identify and prioritize automation opportunities for maximum ROI.", experience: "4+ years", languages: ["English", "Hindi", "German"] },
  { id: "lucas", name: "Lucas G.", role: "Shipping & Logistics Automation", avatar: "LG", image: "https://i.pravatar.cc/150?img=56", specialties: ["Smart Fulfillment & Tracking", "API & System Integration", "Monitoring & Analytics", "n8n Workflow Automation"], bio: "Automates shipping logistics — multi-carrier management, route optimization, and real-time tracking.", experience: "6+ years", languages: ["English", "French"] },
  { id: "mia", name: "Mia D.", role: "AI Content Strategist", avatar: "MD", image: "https://i.pravatar.cc/150?img=45", specialties: ["Social Media Automation", "Revenue Generation", "AI Customer Support"], bio: "AI-generated content at scale — blogs, social posts, product descriptions, email campaigns.", experience: "3+ years", languages: ["English", "Italian"] },
  { id: "ben", name: "Ben W.", role: "Platform Engineer", avatar: "BW", image: "https://i.pravatar.cc/150?img=61", specialties: ["API & System Integration", "Monitoring & Analytics", "n8n Workflow Automation", "Custom AI Solutions"], bio: "Builds the infrastructure that automation runs on. Kubernetes, serverless, and edge deployments.", experience: "8+ years", languages: ["English"] },
  { id: "chloe", name: "Chloé R.", role: "Chatbot Developer", avatar: "CR", image: "https://i.pravatar.cc/150?img=27", specialties: ["AI Customer Support", "Custom AI Solutions", "Social Media Automation"], bio: "Develops multi-channel chatbots that handle support, sales, and onboarding across web, WhatsApp, and Slack.", experience: "4+ years", languages: ["English", "French"] },
  { id: "finn", name: "Finn O.", role: "Security & Verification Lead", avatar: "FO", image: "https://i.pravatar.cc/150?img=58", specialties: ["ID & Passport Verification", "Data Extraction & Validation", "Monitoring & Analytics"], bio: "Fraud detection and automated identity verification. Builds trust layers for high-risk transactions.", experience: "6+ years", languages: ["English", "Norwegian"] },
  { id: "ava", name: "Ava T.", role: "E-Commerce Growth Specialist", avatar: "AT", image: "https://i.pravatar.cc/150?img=28", specialties: ["E-Commerce Automation", "Revenue Generation", "Smart Fulfillment & Tracking", "Social Media Automation"], bio: "Scales e-commerce businesses through AI-driven marketing, inventory management, and order automation.", experience: "5+ years", languages: ["English", "German"] },
  { id: "sam", name: "Sam E.", role: "Workflow & PDF Specialist", avatar: "SE", image: "https://i.pravatar.cc/150?img=15", specialties: ["PDF & Document Automation", "n8n Workflow Automation", "Data Extraction & Validation"], bio: "Invoice generation, contract automation, report building. Handles millions of documents per month.", experience: "5+ years", languages: ["English", "Dutch"] },
  { id: "nora", name: "Nora B.", role: "Full-Stack AI Engineer", avatar: "NB", image: "https://i.pravatar.cc/150?img=48", specialties: ["Custom AI Solutions", "AI Customer Support", "API & System Integration", "Monitoring & Analytics"], bio: "End-to-end AI solutions — from model training to production deployment. Bridges the gap between AI research and business value.", experience: "7+ years", languages: ["English", "German", "French"] },
];

const FEATURES = [
  {
    icon: <Workflow size={24} />,
    title: "n8n Workflow Automation",
    desc: "We build and deploy n8n automations that connect your tools, eliminate manual work, and run 24/7 without intervention",
  },
  {
    icon: <MessageSquare size={24} />,
    title: "AI Customer Support",
    desc: "Intelligent chatbots that resolve 80% of inquiries instantly — across your website, email, and social channels",
  },
  {
    icon: <FileText size={24} />,
    title: "PDF & Document Automation",
    desc: "Auto-generate invoices, contracts, reports, and certificates. Merge, split, fill, and send PDFs on autopilot",
  },
  {
    icon: <Fingerprint size={24} />,
    title: "ID & Passport Verification",
    desc: "Automated KYC/AML identity validation — passports, IDs, driver licenses with real-time fraud detection",
  },
  {
    icon: <Instagram size={24} />,
    title: "Social Media Automation",
    desc: "Automated posting, scheduling, engagement tracking, and AI-generated content across all major platforms",
  },
  {
    icon: <ShoppingCart size={24} />,
    title: "E-Commerce Automation",
    desc: "Auto-respond to orders, manage returns, dynamic pricing, and personalized customer journeys",
  },
  {
    icon: <Package size={24} />,
    title: "Smart Fulfillment & Tracking",
    desc: "AI selects the fastest carrier, generates labels, sends tracking updates — fully automated end-to-end",
  },
  {
    icon: <ScanLine size={24} />,
    title: "Data Extraction & Validation",
    desc: "Extract structured data from receipts, forms, emails, and documents with AI-powered OCR and validation",
  },
  {
    icon: <Share2 size={24} />,
    title: "API & System Integration",
    desc: "Connect any software — CRM, ERP, accounting, logistics. We bridge systems that don't talk to each other",
  },
  {
    icon: <TrendingUp size={24} />,
    title: "Revenue Generation",
    desc: "AI-driven upselling, cross-selling, conversion optimization, and entirely new AI-powered income streams",
  },
  {
    icon: <BarChart3 size={24} />,
    title: "Monitoring & Analytics",
    desc: "Real-time dashboards with anomaly detection and smart alerts — know about problems before your customers do",
  },
  {
    icon: <Cpu size={24} />,
    title: "Custom AI Solutions",
    desc: "If you can describe it, we can automate it. Bespoke AI tailored exactly to your workflow and industry",
  },
];

const REVENUE_EXAMPLES = [
  { label: "E-Commerce Store", before: "$32K", after: "$78K", metric: "/mo revenue", gain: "+144%", detail: "AI upselling + automated fulfillment" },
  { label: "SaaS Company", before: "12h", after: "45min", metric: "/week on support", gain: "-94%", detail: "AI chatbot handles 80% of tickets" },
  { label: "Marketing Agency", before: "8", after: "47", metric: "clients managed", gain: "+488%", detail: "n8n workflow automation" },
  { label: "Logistics Firm", before: "$8.2K", after: "$1.4K", metric: "/mo operational cost", gain: "-83%", detail: "Automated tracking & dispatch" },
];

const TESTIMONIALS = [
  {
    name: "Marcus R.",
    role: "CEO, E-Commerce Brand",
    text: "They set up our AI support in under a week. Customer tickets dropped 62% in the first month. Best investment we made this year.",
    stars: 5,
  },
  {
    name: "Sarah K.",
    role: "Operations Lead, SaaS",
    text: "They automated our entire onboarding workflow in under a week. Our team saves 15 hours a week on repetitive tasks now.",
    stars: 5,
  },
  {
    name: "David L.",
    role: "Founder, Logistics Startup",
    text: "We went from manual fulfillment to fully automated in 3 weeks. The ROI was visible in the first billing cycle.",
    stars: 5,
  },
];

function RevenueCarousel() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActive((prev) => (prev + 1) % REVENUE_EXAMPLES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-6xl mx-auto mb-20">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-100 border border-neutral-200 text-xs text-neutral-500 mb-4">
          <TrendingUp size={12} />
          Measurable results
        </div>
        <h2 className="text-2xl font-bold text-neutral-900">
          What AI automation actually delivers
        </h2>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {REVENUE_EXAMPLES.map((item, i) => {
          const isActive = i === active;
          const isPositive = item.gain.startsWith("+");
          return (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`relative text-left p-6 rounded-2xl transition-all duration-500 border overflow-hidden group ${
                isActive
                  ? "bg-neutral-900 border-neutral-900 scale-[1.02] shadow-xl shadow-neutral-900/10"
                  : "bg-white border-neutral-200 hover:border-neutral-300 hover:shadow-md"
              }`}
            >
              {/* Progress indicator */}
              {isActive && (
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-neutral-700">
                  <div className="h-full bg-neutral-400 rounded-full animate-progress" />
                </div>
              )}

              {/* Gain badge */}
              <div
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold mb-4 ${
                  isActive
                    ? "bg-white/15 text-white"
                    : isPositive
                      ? "bg-green-50 text-green-600"
                      : "bg-blue-50 text-blue-600"
                }`}
              >
                <TrendingUp size={11} />
                {item.gain}
              </div>

              {/* Numbers */}
              <div className="mb-3">
                <div
                  key={isActive ? `active-${i}` : `idle-${i}`}
                  className={`text-3xl font-bold tracking-tight ${
                    isActive ? "text-white animate-fade-up" : "text-neutral-900"
                  }`}
                >
                  {item.after}
                </div>
                <div className={`text-xs mt-1 ${isActive ? "text-neutral-400" : "text-neutral-400"}`}>
                  was {item.before}
                </div>
              </div>

              {/* Label */}
              <div className={`text-sm font-semibold mb-1 ${isActive ? "text-white" : "text-neutral-900"}`}>
                {item.label}
              </div>
              <div className={`text-xs leading-relaxed ${isActive ? "text-neutral-400" : "text-neutral-500"}`}>
                {item.detail}
              </div>

              {/* Metric */}
              <div className={`text-[11px] mt-3 pt-3 border-t ${
                isActive ? "border-neutral-700 text-neutral-500" : "border-neutral-100 text-neutral-400"
              }`}>
                {item.metric}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function LiveCounter() {
  const [count, setCount] = useState(847);
  useEffect(() => {
    const interval = setInterval(() => {
      setCount((c) => c + (Math.random() > 0.6 ? 1 : 0));
    }, 8000);
    return () => clearInterval(interval);
  }, []);
  return <span>{count.toLocaleString()}</span>;
}

export default function Home() {
  const [step, setStep] = useState<AppStep>("landing");
  const [selectedCompany, setSelectedCompany] = useState<CompanyResult | null>(null);
  const [domain, setDomain] = useState("");
  const [userDescription, setUserDescription] = useState("");
  const [analysisResult, setAnalysisResult] = useState<RealAnalysisResult | null>(null);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [customNeed, setCustomNeed] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactWebsite, setContactWebsite] = useState("");
  const [selectedPro, setSelectedPro] = useState<TeamMember | null>(null);

  function handleCompanySelect(company: CompanyResult | null, companyDomain: string) {
    setSelectedCompany(company);
    setDomain(companyDomain);
    setUserDescription("");
    setStep("analyzing");
  }

  function handleDescribeNeeds(description: string) {
    setUserDescription(description);
    setDomain("");
    setSelectedCompany(null);
    setAnalysisResult(null);
    setSelectedServices([]);
    setStep("selectServices");
  }

  function handleAnalysisComplete(result: RealAnalysisResult) {
    setAnalysisResult(result);
    setSelectedServices(result.suggestedServices);
    setStep("selectServices");
  }

  function handleServicesConfirmed() {
    setStep("contact");
    // Pre-fill website if we already have a domain
    if (domain && !contactWebsite) setContactWebsite(domain);
  }

  function handleContactConfirmed() {
    setStep("selectPro");
  }

  async function handleProSelected(pro: TeamMember) {
    setSelectedPro(pro);
    try {
      await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "main",
          name: contactName,
          email: contactEmail,
          phone: contactPhone,
          website: contactWebsite || domain || null,
          services: selectedServices,
          professional: { name: pro.name, role: pro.role, id: pro.id },
          businessTypes: analysisResult?.businessTypes?.map((t) => t.label).join(", ") || null,
          userDescription: userDescription || null,
        }),
      });
    } catch {
      // Still show success
    }
    setStep("done");
  }

  function toggleService(service: string) {
    setSelectedServices((prev) =>
      prev.includes(service)
        ? prev.filter((s) => s !== service)
        : [...prev, service]
    );
  }

  function handleAddCustomNeed() {
    const val = customNeed.trim();
    if (val && !selectedServices.includes(val)) {
      setSelectedServices((prev) => [...prev, val]);
      setCustomNeed("");
    }
  }

  function handleRequestSubmit() {
    setStep("done");
  }

  function handleBack() {
    if (step === "analyzing") setStep("landing");
    else if (step === "selectServices") {
      if (analysisResult) setStep("analyzing");
      else setStep("landing");
    }
    else if (step === "contact") setStep("selectServices");
    else if (step === "selectPro") setStep("contact");
    else if (step === "chat") setStep("selectPro");
  }

  return (
    <div className="min-h-screen grid-bg">
      {/* Transparent Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-transparent backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {step !== "landing" && (
              <button
                onClick={handleBack}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors text-neutral-500 mr-2"
              >
                <ArrowLeft size={20} />
              </button>
            )}
            <div className="w-9 h-9 rounded-xl bg-neutral-900 flex items-center justify-center">
              <Zap size={18} className="text-white" />
            </div>
            <span className="text-lg font-bold text-neutral-900">
              AI <span className="text-neutral-400 font-normal">for</span>{" "}
              Companies
            </span>
          </div>
          <div className="flex items-center gap-3">
            {step !== "landing" && domain && (
              <span className="text-sm text-neutral-400 hidden sm:block">
                {selectedCompany?.name || domain}
              </span>
            )}
            <div className="hidden md:flex items-center gap-1.5 text-xs text-green-600 bg-green-50/80 px-3 py-1.5 rounded-full border border-green-100">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <LiveCounter /> automations delivered
            </div>
            <a
              href="#services"
              className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors hidden sm:block"
            >
              Services
            </a>
            <a
              href="#"
              className="px-4 py-2 text-sm bg-neutral-900/90 text-white rounded-lg hover:bg-neutral-800 transition-colors"
            >
              Contact Us
            </a>
          </div>
        </div>
      </nav>

      <main className="pt-20 pb-16 px-6">
        {/* ========== LANDING ========== */}
        {step === "landing" && (
          <div className="max-w-7xl mx-auto">

            {/* HERO */}
            <div className="flex flex-col items-center text-center pt-12 pb-16">
              <div className="animate-fade-up flex flex-wrap items-center justify-center gap-3 mb-8">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-50 border border-green-100 text-xs text-green-700">
                  <Zap size={12} />
                  Custom AI Automations
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-100 border border-neutral-200 text-xs text-neutral-600">
                  <Clock size={12} />
                  Live in days, not months
                </div>
              </div>

              <h1 className="animate-fade-up-delay-1 text-5xl md:text-7xl font-bold leading-[1.1] mb-6 max-w-4xl text-neutral-900 tracking-tight">
                We build custom AI
                <br />
                <span className="text-neutral-400">automations</span> for you
              </h1>

              <p className="animate-fade-up-delay-2 text-lg md:text-xl text-neutral-500 max-w-2xl mb-4 leading-relaxed">
                From chatbots to fulfillment, PDF processing to social media — we design, build, and deploy AI solutions that save you time and money.
              </p>

              <div className="animate-fade-up-delay-2 text-sm text-neutral-400 mb-10 flex items-center gap-2">
                <span className="flex -space-x-2">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className="w-6 h-6 rounded-full bg-neutral-200 border-2 border-white flex items-center justify-center text-[8px] text-neutral-500 font-bold"
                    >
                      {String.fromCharCode(65 + i)}
                    </span>
                  ))}
                </span>
                Joined by <strong className="text-neutral-600">200+</strong> companies this month
              </div>

              <div className="animate-fade-up-delay-3 w-full flex justify-center">
                <CompanySearch onSelect={handleCompanySelect} onDescribeNeeds={handleDescribeNeeds} />
              </div>
            </div>

            {/* HOW IT WORKS */}
            <div className="max-w-4xl mx-auto mb-20">
              <h2 className="text-center text-sm font-medium text-neutral-400 uppercase tracking-widest mb-8">
                How it works
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  {
                    step: "1",
                    title: "Tell us what you need",
                    desc: "Describe your business challenge or enter your website — we'll identify exactly where AI can help.",
                  },
                  {
                    step: "2",
                    title: "We scope your solution",
                    desc: "Our team designs a custom automation tailored to your workflow, tools, and goals.",
                  },
                  {
                    step: "3",
                    title: "We build & deploy",
                    desc: "We deliver a fully working AI automation — tested, documented, and ready to run.",
                  },
                ].map((s) => (
                  <div key={s.step} className="relative text-center">
                    <div className="w-12 h-12 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-700 flex items-center justify-center mx-auto mb-4 text-lg font-bold">
                      {s.step}
                    </div>
                    <h3 className="font-semibold text-neutral-900 mb-2">{s.title}</h3>
                    <p className="text-sm text-neutral-500 leading-relaxed">{s.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* VIDEO CTA */}
            <div className="max-w-6xl mx-auto mb-20">
              <div className="relative rounded-2xl overflow-hidden min-h-[320px] flex items-center justify-center">
                <video
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover"
                  poster="/video-poster.jpg"
                >
                  <source src="/cta-video.mp4" type="video/mp4" />
                </video>
                <div className="absolute inset-0 bg-neutral-900/70" />
                <div className="relative z-10 text-center px-8 py-16 max-w-2xl mx-auto">
                  <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                    Let&apos;s automate your business
                  </h2>
                  <p className="text-neutral-300 leading-relaxed mb-8 text-lg">
                    From a simple chatbot to full-scale enterprise automation — we scope, build, and deploy AI solutions tailored to your needs.
                  </p>
                  <button
                    onClick={() => {
                      const input = document.querySelector("input[placeholder]") as HTMLInputElement;
                      if (input) {
                        input.scrollIntoView({ behavior: "smooth", block: "center" });
                        input.focus();
                      }
                    }}
                    className="rainbow-border relative inline-flex items-center gap-2 px-8 py-3.5 bg-white text-neutral-900 rounded-xl font-semibold hover:bg-neutral-100 transition-all duration-300"
                  >
                    Get Started
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            </div>

            {/* FEATURES */}
            <div id="services" className="max-w-6xl mx-auto mb-20">
              <h2 className="text-center text-2xl font-bold mb-3 text-neutral-900">
                Everything your business needs — automated
              </h2>
              <p className="text-center text-neutral-500 mb-10 max-w-2xl mx-auto">
                From n8n workflow automation to ID verification, PDF processing to social media management —
                our certified team builds it all. No templates, no generic setups.
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {FEATURES.map((feat) => (
                  <div
                    key={feat.title}
                    className="bg-white rounded-xl border border-neutral-200 p-6 hover:border-neutral-300 hover:shadow-md transition-all duration-300 group cursor-default hover:-translate-y-0.5"
                  >
                    <div className="w-12 h-12 rounded-xl bg-neutral-100 flex items-center justify-center text-neutral-600 mb-4 group-hover:bg-neutral-200 transition-colors">
                      {feat.icon}
                    </div>
                    <h3 className="font-semibold text-neutral-900 mb-2">{feat.title}</h3>
                    <p className="text-sm text-neutral-500 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* REVENUE IMPACT */}
            <RevenueCarousel />

            {/* TESTIMONIALS */}
            <div className="max-w-6xl mx-auto mb-20">
              <h2 className="text-center text-2xl font-bold mb-3 text-neutral-900">
                Trusted by companies worldwide
              </h2>
              <p className="text-center text-neutral-500 mb-10">
                Real results from real businesses
              </p>
              <div className="grid md:grid-cols-3 gap-6">
                {TESTIMONIALS.map((t) => (
                  <div
                    key={t.name}
                    className="bg-white rounded-xl border border-neutral-200 p-6 shadow-sm hover:shadow-md transition-all duration-300"
                  >
                    <div className="flex gap-0.5 mb-3">
                      {[...Array(t.stars)].map((_, i) => (
                        <Star key={i} size={14} className="fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm text-neutral-600 leading-relaxed mb-4 italic">
                      &ldquo;{t.text}&rdquo;
                    </p>
                    <div>
                      <div className="text-sm font-semibold text-neutral-900">{t.name}</div>
                      <div className="text-xs text-neutral-400">{t.role}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* MARKETING CAMPAIGN CTA */}
            <div className="max-w-6xl mx-auto mb-20">
              <div className="rounded-2xl overflow-hidden border border-neutral-200 flex flex-col md:flex-row">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&q=80"
                  alt="Marketing"
                  className="w-full md:w-[420px] lg:w-[500px] h-56 md:h-auto object-cover shrink-0"
                />
                <div className="flex-1 bg-white px-8 md:px-10 py-8 md:py-10 flex flex-col justify-center">
                  <h3 className="text-xl md:text-2xl font-bold text-neutral-900 mb-2">
                    Create your first marketing campaign
                  </h3>
                  <p className="text-neutral-500 text-sm mb-6">
                    Gain global attention and convert — website, ads &amp; SEO in one place.
                  </p>
                  <div>
                    <a
                      href="/campaign"
                      className="rainbow-border relative inline-flex items-center gap-2 px-6 py-3 bg-neutral-900 text-white rounded-xl font-semibold hover:bg-neutral-800 transition-all duration-300"
                    >
                      Launch Campaign
                      <ArrowRight size={18} />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* TRUST BAR */}
            <div className="max-w-6xl mx-auto mb-20 text-center">
              <div className="flex flex-wrap items-center justify-center gap-6">
                {[
                  { icon: <Shield size={18} />, text: "SSL Encrypted" },
                  { icon: <Lock size={18} />, text: "No Data Stored" },
                  { icon: <Award size={18} />, text: "Money-Back Guarantee" },
                  { icon: <Headphones size={18} />, text: "24/7 Support" },
                ].map((badge) => (
                  <div key={badge.text} className="flex items-center gap-2 text-sm text-neutral-400">
                    {badge.icon}
                    {badge.text}
                  </div>
                ))}
              </div>
            </div>

            {/* FINAL CTA */}
            <div className="max-w-6xl mx-auto mb-16 text-center">
              <h2 className="text-3xl font-bold text-neutral-900 mb-4">
                Ready to automate your business?
              </h2>
              <p className="text-neutral-500 mb-8">
                Tell us what you need — we&apos;ll handle the rest. Free consultation, no commitment.
              </p>
              <button
                onClick={() => {
                  const input = document.querySelector("input[placeholder]") as HTMLInputElement;
                  if (input) {
                    input.scrollIntoView({ behavior: "smooth", block: "center" });
                    input.focus();
                  }
                }}
                className="rainbow-border relative inline-flex items-center gap-2 px-10 py-4 bg-neutral-900 text-white rounded-xl font-semibold text-lg hover:bg-neutral-800 transition-all duration-300"
              >
                Start Your Project
                <ChevronRight size={20} />
              </button>
              <p className="text-xs text-neutral-400 mt-4">
                Free consultation. No signup required.
              </p>
            </div>

            {/* FOOTER */}
            <div className="text-center pt-10 border-t border-neutral-200">
              <p className="text-sm text-neutral-400">
                &copy; {new Date().getFullYear()} AI for Companies. All rights reserved.
              </p>
            </div>
          </div>
        )}

        {/* ========== ANALYZING ========== */}
        {step === "analyzing" && (
          <div className="pt-8 animate-fade-up">
            <WebsiteAnalyzer
              domain={domain}
              companyName={selectedCompany?.name}
              onComplete={handleAnalysisComplete}
            />
          </div>
        )}

        {/* ========== SELECT SERVICES ========== */}
        {step === "selectServices" && (
          <div className="pt-8 animate-fade-up max-w-3xl mx-auto">
            <div className="text-center mb-8">
              {analysisResult ? (
                <>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-neutral-100 border border-neutral-200 text-sm text-neutral-600 mb-4">
                    {analysisResult.businessTypes.map((t) => t.label).join(" · ")}
                  </div>
                  <h2 className="text-2xl font-bold text-neutral-900 mb-2">
                    We detected what you might need
                  </h2>
                  <p className="text-neutral-500">
                    Based on your website, we suggest these services. Adjust to match your actual needs.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-neutral-900 mb-2">
                    What do you need?
                  </h2>
                  <p className="text-neutral-500">
                    Select the services that match your project. You can always add more later.
                  </p>
                  {userDescription && (
                    <div className="mt-4 bg-neutral-50 rounded-xl border border-neutral-200 p-4 text-left max-w-lg mx-auto">
                      <div className="text-xs text-neutral-400 uppercase tracking-wider mb-1">Your request</div>
                      <p className="text-sm text-neutral-700">{userDescription}</p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Suggested (pre-selected) — only if analysis ran */}
            {analysisResult && analysisResult.suggestedServices.length > 0 && (
              <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm mb-4">
                <h3 className="text-sm font-medium text-neutral-400 uppercase tracking-wider mb-4">
                  Suggested for your business
                </h3>
                <div className="flex flex-wrap gap-2">
                  {analysisResult.suggestedServices.map((service) => (
                    <button
                      key={service}
                      onClick={() => toggleService(service)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border ${
                        selectedServices.includes(service)
                          ? "bg-neutral-900 text-white border-neutral-900"
                          : "bg-white text-neutral-400 border-neutral-200 line-through"
                      }`}
                    >
                      {service}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* All services */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm mb-4">
              <h3 className="text-sm font-medium text-neutral-400 uppercase tracking-wider mb-4">
                {analysisResult ? "Other services" : "Select services"}
              </h3>
              <div className="flex flex-wrap gap-2">
                {ALL_SERVICES.filter(
                  (s) => !analysisResult?.suggestedServices.includes(s)
                ).map((service) => (
                  <button
                    key={service}
                    onClick={() => toggleService(service)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border ${
                      selectedServices.includes(service)
                        ? "bg-neutral-900 text-white border-neutral-900"
                        : "bg-white text-neutral-500 border-neutral-200 hover:border-neutral-300"
                    }`}
                  >
                    {service}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom input */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm mb-6">
              <h3 className="text-sm font-medium text-neutral-400 uppercase tracking-wider mb-4">
                Need something else?
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customNeed}
                  onChange={(e) => setCustomNeed(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddCustomNeed()}
                  placeholder="e.g. Server infrastructure, CRM migration..."
                  className="flex-1 px-4 py-2.5 rounded-lg border border-neutral-200 text-sm text-neutral-900 outline-none focus:border-neutral-400 transition-colors placeholder:text-neutral-400"
                />
                <button
                  onClick={handleAddCustomNeed}
                  disabled={!customNeed.trim()}
                  className="px-4 py-2.5 bg-neutral-100 text-neutral-700 rounded-lg text-sm font-medium border border-neutral-200 hover:bg-neutral-200 transition-colors disabled:opacity-30"
                >
                  Add
                </button>
              </div>
              {/* Show custom items */}
              {selectedServices.filter((s) => !ALL_SERVICES.includes(s) && !(analysisResult?.suggestedServices || []).includes(s)).length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {selectedServices
                    .filter((s) => !ALL_SERVICES.includes(s) && !(analysisResult?.suggestedServices || []).includes(s))
                    .map((s) => (
                      <button
                        key={s}
                        onClick={() => toggleService(s)}
                        className="px-4 py-2 rounded-lg text-sm font-medium bg-neutral-900 text-white border border-neutral-900 transition-all duration-200"
                      >
                        {s} &times;
                      </button>
                    ))}
                </div>
              )}
            </div>

            {/* Continue */}
            <div className="text-center">
              <button
                onClick={handleServicesConfirmed}
                disabled={selectedServices.length === 0}
                className="inline-flex items-center gap-2 px-8 py-4 bg-neutral-900 text-white rounded-xl font-semibold text-lg hover:bg-neutral-800 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Continue — Chat With Us
                <ArrowRight size={20} />
              </button>
              <p className="text-xs text-neutral-400 mt-3">
                {selectedServices.length} service{selectedServices.length !== 1 ? "s" : ""} selected
              </p>
            </div>
          </div>
        )}

        {/* ========== CONTACT INFO ========== */}
        {step === "contact" && (
          <div className="pt-8 animate-fade-up max-w-lg mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-neutral-900 mb-2">
                How can we reach you?
              </h2>
              <p className="text-neutral-500">
                So your assigned professional can follow up with a tailored proposal.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm space-y-4">
              <div>
                <label className="text-xs text-neutral-500 mb-1.5 block font-medium">
                  Full Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm text-neutral-900 outline-none focus:border-neutral-400 transition-colors placeholder:text-neutral-400"
                />
              </div>
              <div>
                <label className="text-xs text-neutral-500 mb-1.5 block font-medium">
                  Email <span className="text-red-400">*</span>
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm text-neutral-900 outline-none focus:border-neutral-400 transition-colors placeholder:text-neutral-400"
                />
              </div>
              <div>
                <label className="text-xs text-neutral-500 mb-1.5 block font-medium">
                  Phone <span className="text-neutral-300">(optional)</span>
                </label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm text-neutral-900 outline-none focus:border-neutral-400 transition-colors placeholder:text-neutral-400"
                />
              </div>
              <div>
                <label className="text-xs text-neutral-500 mb-1.5 block font-medium">
                  Website <span className="text-neutral-300">(if available)</span>
                </label>
                <input
                  type="text"
                  value={contactWebsite}
                  onChange={(e) => setContactWebsite(e.target.value)}
                  placeholder="www.yourcompany.com"
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm text-neutral-900 outline-none focus:border-neutral-400 transition-colors placeholder:text-neutral-400"
                />
              </div>
            </div>

            <div className="text-center mt-6">
              <button
                onClick={handleContactConfirmed}
                disabled={!contactName.trim() || !contactEmail.trim()}
                className="inline-flex items-center gap-2 px-8 py-4 bg-neutral-900 text-white rounded-xl font-semibold text-lg hover:bg-neutral-800 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Choose Your Professional
                <ArrowRight size={20} />
              </button>
              <p className="text-xs text-neutral-400 mt-3">
                Your info is only used to contact you. We never spam.
              </p>
            </div>
          </div>
        )}

        {/* ========== SELECT PROFESSIONAL ========== */}
        {step === "selectPro" && (() => {
          const sorted = [...TEAM].sort((a, b) => {
            const aMatch = a.specialties.filter((s) => selectedServices.includes(s)).length;
            const bMatch = b.specialties.filter((s) => selectedServices.includes(s)).length;
            return bMatch - aMatch;
          });
          return (
            <div className="pt-8 animate-fade-up max-w-6xl mx-auto">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-neutral-900 mb-2">
                  Choose your specialist
                </h2>
                <p className="text-neutral-500">
                  Sorted by relevance to your selected services. Pick who&apos;ll handle your project.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {sorted.map((member) => {
                  const matchCount = member.specialties.filter((s) =>
                    selectedServices.includes(s)
                  ).length;
                  const isMatch = matchCount > 0;
                  return (
                    <button
                      key={member.id}
                      onClick={() => handleProSelected(member)}
                      className={`text-left p-5 rounded-2xl border transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 group ${
                        isMatch
                          ? "bg-white border-neutral-200 hover:border-neutral-400"
                          : "bg-neutral-50/50 border-neutral-100 hover:border-neutral-300"
                      }`}
                    >
                      {/* Header with photo */}
                      <div className="flex items-center gap-3 mb-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={member.image}
                          alt={member.name}
                          className="w-12 h-12 rounded-xl object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-neutral-900 text-sm">{member.name}</h3>
                            {isMatch && (
                              <span className="px-1.5 py-0.5 rounded-full bg-green-50 text-green-600 text-[10px] font-bold border border-green-100">
                                {matchCount}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-neutral-500 truncate">{member.role}</div>
                        </div>
                      </div>

                      {/* Bio */}
                      <p className="text-xs text-neutral-500 leading-relaxed mb-3 line-clamp-2">
                        {member.bio}
                      </p>

                      {/* Specialties */}
                      <div className="flex flex-wrap gap-1 mb-3">
                        {member.specialties.map((s) => (
                          <span
                            key={s}
                            className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                              selectedServices.includes(s)
                                ? "bg-neutral-900 text-white"
                                : "bg-neutral-100 text-neutral-400"
                            }`}
                          >
                            {s}
                          </span>
                        ))}
                      </div>

                      {/* Meta */}
                      <div className="flex items-center justify-between text-[11px] text-neutral-400 pt-3 border-t border-neutral-100">
                        <span>{member.experience} · {member.languages.join(", ")}</span>
                        <span className="text-neutral-900 font-medium flex items-center gap-1 group-hover:underline">
                          Select
                          <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* ========== CHAT ========== */}
        {step === "chat" && (
          <div className="pt-8 animate-fade-up">
            {selectedPro && (
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-white border border-neutral-200 shadow-sm mb-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={selectedPro.image} alt={selectedPro.name} className="w-8 h-8 rounded-lg object-cover" />
                  <div className="text-left">
                    <div className="text-sm font-semibold text-neutral-900">{selectedPro.name}</div>
                    <div className="text-xs text-neutral-500">{selectedPro.role}</div>
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-neutral-900 mb-2">
                  Chat with {selectedPro.name.split(" ")[0]}
                </h2>
                <p className="text-neutral-500">
                  Describe your project in detail — {selectedPro.name.split(" ")[0]} will help scope the automation.
                </p>
              </div>
            )}
            <AIChat
              domain={domain}
              companyName={selectedCompany?.name}
              analysisResult={analysisResult || undefined}
              selectedServices={selectedServices}
              userDescription={userDescription}
              onSubmitRequest={handleRequestSubmit}
            />
          </div>
        )}

        {/* ========== DONE ========== */}
        {step === "done" && (
          <div className="pt-16 text-center max-w-lg mx-auto animate-fade-up">
            <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={36} className="text-green-500" />
            </div>
            <h2 className="text-3xl font-bold text-neutral-900 mb-4">Request submitted!</h2>

            {/* Professional card */}
            {selectedPro && (
              <div className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-white border border-neutral-200 shadow-sm mb-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={selectedPro.image} alt={selectedPro.name} className="w-10 h-10 rounded-xl object-cover" />
                <div className="text-left">
                  <div className="text-sm font-semibold text-neutral-900">{selectedPro.name}</div>
                  <div className="text-xs text-neutral-500">{selectedPro.role}</div>
                </div>
              </div>
            )}

            <p className="text-neutral-500 mb-6 leading-relaxed">
              {selectedPro
                ? <><strong className="text-neutral-900">{selectedPro.name}</strong> will review your request and reach out to <strong className="text-neutral-900">{contactEmail}</strong> within 24 hours.</>
                : <>Our team will review your request and reach out to <strong className="text-neutral-900">{contactEmail}</strong> within 24 hours.</>
              }
            </p>

            <div className="bg-white rounded-xl border border-neutral-200 p-5 mb-6 text-left">
              <h3 className="font-semibold text-neutral-900 mb-3 text-sm">What happens next:</h3>
              <ol className="space-y-2 text-sm text-neutral-600">
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-700 flex items-center justify-center text-xs shrink-0 mt-0.5 font-semibold">1</span>
                  {selectedPro?.name.split(" ")[0] || "Our team"} reviews your request &amp; services
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-700 flex items-center justify-center text-xs shrink-0 mt-0.5 font-semibold">2</span>
                  You receive a custom proposal with pricing &amp; timeline
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-700 flex items-center justify-center text-xs shrink-0 mt-0.5 font-semibold">3</span>
                  We start building — most automations are live within 1-2 weeks
                </li>
              </ol>
            </div>

            {/* Summary pills */}
            {selectedServices.length > 0 && (
              <div className="flex flex-wrap justify-center gap-1.5 mb-6">
                {selectedServices.map((s) => (
                  <span key={s} className="px-3 py-1 rounded-full bg-neutral-100 text-neutral-500 text-xs border border-neutral-200">
                    {s}
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setStep("chat")}
                className="px-5 py-3 bg-white text-neutral-700 rounded-xl border border-neutral-200 hover:bg-neutral-50 transition-colors text-sm font-medium"
              >
                Still have questions? Chat with us
              </button>
              <button
                onClick={() => {
                  setStep("landing");
                  setSelectedCompany(null);
                  setDomain("");
                  setAnalysisResult(null);
                  setSelectedPro(null);
                  setContactName("");
                  setContactEmail("");
                  setContactPhone("");
                  setContactWebsite("");
                  setSelectedServices([]);
                  setUserDescription("");
                }}
                className="px-5 py-3 bg-neutral-900 text-white rounded-xl hover:bg-neutral-800 transition-colors text-sm font-medium"
              >
                Start Another Project
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Chat Widget — always visible */}
      <ChatWidget />
    </div>
  );
}
