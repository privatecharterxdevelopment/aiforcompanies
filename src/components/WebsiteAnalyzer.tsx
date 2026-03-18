"use client";

import { useState, useEffect } from "react";
import {
  Zap,
  Shield,
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle,
  Lightbulb,
  ArrowRight,
  Globe,
  Clock,
  Gauge,
  Eye,
  Lock,
  Unlock,
  RefreshCw,
  Server,
} from "lucide-react";

export interface RealAnalysisResult {
  url: string;
  scores: {
    overall: number;
    performance: number | null;
    seo: number | null;
    accessibility: number | null;
    bestPractices: number | null;
    mobilePerformance: number | null;
    security: number;
  };
  metrics: {
    firstContentfulPaint: string | null;
    largestContentfulPaint: string | null;
    totalBlockingTime: string | null;
    cumulativeLayoutShift: string | null;
    speedIndex: string | null;
    timeToInteractive: string | null;
    serverResponseTime: string | null;
  };
  meta: {
    title: string;
    description: string;
    siteName: string;
    image: string;
    generator: string;
  };
  techStack: string[];
  securityHeaders: { header: string; present: boolean }[];
  isHttps: boolean;
  issues: { severity: string; message: string }[];
  opportunities: string[];
  businessTypes: { id: string; label: string }[];
  suggestedServices: string[];
}

interface Props {
  domain: string;
  companyName?: string;
  onComplete: (result: RealAnalysisResult) => void;
}

function ScoreRing({
  score,
  size = 120,
  label,
}: {
  score: number | null;
  size?: number;
  label: string;
}) {
  const displayScore = score ?? 0;
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayScore / 100) * circumference;
  const color =
    displayScore >= 90
      ? "#22c55e"
      : displayScore >= 50
        ? "#f59e0b"
        : "#ef4444";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(0,0,0,0.06)"
            strokeWidth="8"
          />
          {score !== null && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-1000 ease-out"
            />
          )}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          {score !== null ? (
            <span className="text-2xl font-bold" style={{ color }}>
              {score}
            </span>
          ) : (
            <span className="text-sm text-neutral-400">N/A</span>
          )}
        </div>
      </div>
      <span className="text-xs text-neutral-500 uppercase tracking-wider font-medium">
        {label}
      </span>
    </div>
  );
}

export default function WebsiteAnalyzer({ domain, companyName, onComplete }: Props) {
  const [scanning, setScanning] = useState(true);
  const [scanStep, setScanStep] = useState("Initializing...");
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<RealAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function runAnalysis() {
      const updateStep = (label: string, pct: number) => {
        if (!cancelled) {
          setScanStep(label);
          setProgress(pct);
        }
      };

      updateStep("Fetching website HTML & headers...", 8);

      // Run scrape + PageSpeed in parallel
      const scrapePromise = fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: domain }),
      }).then((r) => r.json()).catch(() => null);

      updateStep("Connecting to Google PageSpeed Insights...", 15);

      const pagespeedPromise = fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: domain }),
      }).then((r) => r.json()).catch(() => null);

      // Wait for scrape first (faster)
      updateStep("Analyzing HTML structure & tech stack...", 30);
      const scrapeData = await scrapePromise;

      if (!cancelled) updateStep("Checking security headers...", 45);

      // Show scrape progress while waiting for PageSpeed
      if (!cancelled && scrapeData?.success) {
        updateStep(`Found ${scrapeData.techStack?.length || 0} technologies — waiting for performance data...`, 55);
      }

      if (!cancelled) updateStep("Running Lighthouse performance audit...", 65);

      const pagespeedData = await pagespeedPromise;

      if (!cancelled) updateStep("Calculating AI integration potential...", 85);

      // Check if we have at least some data
      if (!scrapeData?.success && !pagespeedData?.success) {
        if (!cancelled) {
          setError(
            scrapeData?.error ||
            pagespeedData?.error ||
            "Could not reach this website. Check the URL and try again."
          );
          setScanning(false);
        }
        return;
      }

      if (!cancelled) updateStep("Generating report...", 95);
      await new Promise((r) => setTimeout(r, 400));

      // Merge tech stacks from both sources
      const techFromScrape: string[] = scrapeData?.techStack || [];
      const techFromPagespeed: string[] = pagespeedData?.techStack || [];
      const allTech = [...new Set([...techFromScrape, ...techFromPagespeed])];

      // Merge issues
      const issues: { severity: string; message: string }[] =
        pagespeedData?.issues || [];

      // Add security issues from scrape
      if (scrapeData?.success) {
        if (!scrapeData.security.https) {
          issues.push({ severity: "critical", message: "Website is not using HTTPS" });
        }
        if (scrapeData.security.score < 30) {
          issues.push({ severity: "critical", message: `Only ${scrapeData.security.headers.filter((h: { present: boolean }) => h.present).length}/7 security headers present` });
        } else if (scrapeData.security.score < 60) {
          issues.push({ severity: "warning", message: `Missing some security headers (${scrapeData.security.score}/100)` });
        }
        if (!scrapeData.meta.description) {
          issues.push({ severity: "warning", message: "No meta description found — hurts SEO" });
        }
      }

      const opportunities: string[] = pagespeedData?.opportunities || [];
      if (!opportunities.some((o) => o.includes("chatbot"))) {
        opportunities.push(
          "AI chatbot could handle customer inquiries 24/7, reducing support costs by up to 40%"
        );
      }

      const securityScore = scrapeData?.security?.score ?? 0;

      const scores = {
        overall: pagespeedData?.scores?.overall ?? 0,
        performance: pagespeedData?.scores?.performance ?? null,
        seo: pagespeedData?.scores?.seo ?? null,
        accessibility: pagespeedData?.scores?.accessibility ?? null,
        bestPractices: pagespeedData?.scores?.bestPractices ?? null,
        mobilePerformance: pagespeedData?.scores?.mobilePerformance ?? null,
        security: securityScore,
      };

      const combined: RealAnalysisResult = {
        url: pagespeedData?.url || scrapeData?.url || domain,
        scores,
        metrics: pagespeedData?.metrics || {
          firstContentfulPaint: null,
          largestContentfulPaint: null,
          totalBlockingTime: null,
          cumulativeLayoutShift: null,
          speedIndex: null,
          timeToInteractive: null,
          serverResponseTime: null,
        },
        meta: scrapeData?.meta || {
          title: "",
          description: "",
          siteName: "",
          image: "",
          generator: "",
        },
        techStack: allTech,
        securityHeaders: scrapeData?.security?.headers || [],
        isHttps: scrapeData?.security?.https ?? true,
        issues,
        opportunities,
        businessTypes: scrapeData?.businessDetection?.types || [{ id: "general", label: "Business" }],
        suggestedServices: scrapeData?.businessDetection?.suggestedServices || ["n8n Workflow Automation", "AI Customer Support"],
      };

      if (!cancelled) {
        setProgress(100);
        setResult(combined);
        setScanning(false);
      }
    }

    runAnalysis();
    return () => { cancelled = true; };
  }, [domain]);

  const severityIcon: Record<string, React.ReactNode> = {
    critical: <AlertCircle size={16} className="text-red-500" />,
    warning: <AlertTriangle size={16} className="text-amber-500" />,
    info: <Info size={16} className="text-neutral-400" />,
  };

  // Scanning
  if (scanning) {
    return (
      <div className="w-full max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl border border-neutral-200 p-8 shadow-sm">
          <div className="relative mb-8">
            <div className="w-full h-48 rounded-xl bg-neutral-50 border border-neutral-200 overflow-hidden relative">
              <div className="flex items-center gap-2 px-4 py-2 bg-neutral-100 border-b border-neutral-200">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                  <div className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                  <div className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                </div>
                <div className="flex-1 flex items-center gap-2 px-3 py-1 bg-white rounded text-xs text-neutral-500 border border-neutral-200">
                  <Globe size={10} />
                  {domain}
                </div>
              </div>
              <div className="p-4 space-y-3">
                <div className="h-4 bg-neutral-200 rounded w-3/4 animate-pulse" />
                <div className="h-3 bg-neutral-100 rounded w-full animate-pulse" />
                <div className="h-3 bg-neutral-100 rounded w-5/6 animate-pulse" />
                <div className="flex gap-3 mt-4">
                  <div className="h-16 bg-neutral-100 rounded flex-1 animate-pulse" />
                  <div className="h-16 bg-neutral-100 rounded flex-1 animate-pulse" />
                  <div className="h-16 bg-neutral-100 rounded flex-1 animate-pulse" />
                </div>
              </div>
              <div
                className="absolute left-0 right-0 h-0.5 bg-neutral-900"
                style={{
                  top: `${progress}%`,
                  transition: "top 1s ease-out",
                  boxShadow: "0 0 12px rgba(0,0,0,0.2)",
                }}
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-neutral-600">{scanStep}</span>
              <span className="text-neutral-900 font-mono font-medium">{progress}%</span>
            </div>
            <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-neutral-900 rounded-full transition-all duration-700 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <p className="text-center text-sm text-neutral-400 mt-6">
            Scraping {companyName || domain} + running Google Lighthouse — this takes 15-30 seconds...
          </p>
        </div>
      </div>
    );
  }

  // Error
  if (error) {
    return (
      <div className="w-full max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl border border-neutral-200 p-8 shadow-sm text-center">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={28} className="text-red-500" />
          </div>
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">Analysis Failed</h3>
          <p className="text-neutral-500 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!result) return null;

  const { scores, metrics, meta, techStack, securityHeaders, isHttps, issues, opportunities } = result;

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-up">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-neutral-900 mb-2">
          Analysis Complete for {companyName || domain}
        </h2>
        <p className="text-neutral-500">
          Real data from Google Lighthouse + live website scan
        </p>
        {meta.description && (
          <p className="text-sm text-neutral-400 mt-2 max-w-xl mx-auto italic">
            &ldquo;{meta.description.substring(0, 150)}{meta.description.length > 150 ? "..." : ""}&rdquo;
          </p>
        )}
      </div>

      {/* Score overview */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-center gap-8">
          <ScoreRing score={scores.overall} size={140} label="Overall" />
          <div className="flex flex-wrap justify-center gap-6">
            <ScoreRing score={scores.performance} size={90} label="Performance" />
            <ScoreRing score={scores.seo} size={90} label="SEO" />
            <ScoreRing score={scores.accessibility} size={90} label="Accessibility" />
            <ScoreRing score={scores.bestPractices} size={90} label="Best Practices" />
            <ScoreRing score={scores.mobilePerformance} size={90} label="Mobile" />
            <ScoreRing score={scores.security} size={90} label="Security" />
          </div>
        </div>

        {/* Core Web Vitals */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-neutral-100">
          {[
            { icon: <Clock size={14} />, label: "First Paint", value: metrics.firstContentfulPaint },
            { icon: <Gauge size={14} />, label: "Largest Paint", value: metrics.largestContentfulPaint },
            { icon: <Zap size={14} />, label: "Blocking Time", value: metrics.totalBlockingTime },
            { icon: <Eye size={14} />, label: "Layout Shift", value: metrics.cumulativeLayoutShift },
          ].map((m) => (
            <div key={m.label} className="text-center">
              <div className="flex items-center justify-center gap-1.5 text-neutral-400 mb-1">
                {m.icon}
              </div>
              <div className="text-lg font-bold text-neutral-900">{m.value || "—"}</div>
              <div className="text-xs text-neutral-400">{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Three columns */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Issues */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
          <h3 className="font-semibold text-neutral-900 mb-4 flex items-center gap-2">
            <AlertTriangle size={18} className="text-amber-500" />
            Issues ({issues.length})
          </h3>
          {issues.length === 0 ? (
            <div className="flex items-center gap-2 text-sm text-green-600">
              <CheckCircle size={16} />
              No major issues
            </div>
          ) : (
            <div className="space-y-3">
              {issues.map((issue, i) => (
                <div key={i} className="flex items-start gap-2.5 text-sm">
                  {severityIcon[issue.severity] || severityIcon.info}
                  <span className="text-neutral-600">{issue.message}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tech Stack */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
          <h3 className="font-semibold text-neutral-900 mb-4 flex items-center gap-2">
            <Server size={18} className="text-neutral-900" />
            Tech Stack ({techStack.length})
          </h3>
          {techStack.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {techStack.map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-1 rounded-lg bg-neutral-100 text-neutral-700 text-xs border border-neutral-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-neutral-400">No technologies detected</p>
          )}
          {meta.generator && (
            <p className="text-xs text-neutral-400 mt-3">Generator: {meta.generator}</p>
          )}
        </div>

        {/* Security */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
          <h3 className="font-semibold text-neutral-900 mb-4 flex items-center gap-2">
            <Shield size={18} className="text-neutral-900" />
            Security Headers
          </h3>
          <div className="flex items-center gap-2 mb-3 text-sm">
            {isHttps ? (
              <Lock size={14} className="text-green-500" />
            ) : (
              <Unlock size={14} className="text-red-500" />
            )}
            <span className={isHttps ? "text-green-600" : "text-red-600"}>
              {isHttps ? "HTTPS Active" : "No HTTPS!"}
            </span>
          </div>
          <div className="space-y-2">
            {securityHeaders.map((h) => (
              <div key={h.header} className="flex items-center gap-2 text-xs">
                {h.present ? (
                  <CheckCircle size={12} className="text-green-500 shrink-0" />
                ) : (
                  <AlertCircle size={12} className="text-red-400 shrink-0" />
                )}
                <span className={h.present ? "text-neutral-600" : "text-neutral-400"}>
                  {h.header}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Additional metrics */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
        <h3 className="font-semibold text-neutral-900 mb-4">Additional Metrics</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          {metrics.speedIndex && (
            <div className="flex justify-between p-3 bg-neutral-50 rounded-lg">
              <span className="text-neutral-500">Speed Index</span>
              <span className="font-medium text-neutral-900">{metrics.speedIndex}</span>
            </div>
          )}
          {metrics.timeToInteractive && (
            <div className="flex justify-between p-3 bg-neutral-50 rounded-lg">
              <span className="text-neutral-500">Time to Interactive</span>
              <span className="font-medium text-neutral-900">{metrics.timeToInteractive}</span>
            </div>
          )}
          {metrics.serverResponseTime && (
            <div className="flex justify-between p-3 bg-neutral-50 rounded-lg">
              <span className="text-neutral-500">Server Response</span>
              <span className="font-medium text-neutral-900">{metrics.serverResponseTime}</span>
            </div>
          )}
        </div>
      </div>

      {/* AI Opportunities */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
        <h3 className="font-semibold text-neutral-900 mb-4 flex items-center gap-2">
          <Lightbulb size={18} className="text-amber-500" />
          AI Integration Opportunities
        </h3>
        <div className="grid md:grid-cols-2 gap-4">
          {opportunities.map((opp, i) => (
            <div
              key={i}
              className="flex items-start gap-3 p-4 rounded-xl bg-neutral-50 border border-neutral-100"
            >
              <div className="mt-0.5 w-6 h-6 rounded-full bg-neutral-900 flex items-center justify-center text-xs text-white font-bold shrink-0">
                {i + 1}
              </div>
              <span className="text-sm text-neutral-600">{opp}</span>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="text-center">
        <button
          onClick={() => onComplete(result)}
          className="inline-flex items-center gap-3 px-8 py-4 bg-neutral-900 text-white rounded-xl font-semibold text-lg hover:bg-neutral-800 transition-all duration-300 shadow-lg"
        >
          Let&apos;s Build Your AI Solution
          <ArrowRight size={20} />
        </button>
        <p className="text-sm text-neutral-400 mt-3">
          Chat with us to create your custom integration plan
        </p>
      </div>
    </div>
  );
}
