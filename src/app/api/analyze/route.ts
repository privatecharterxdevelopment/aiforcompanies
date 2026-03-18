import { NextRequest, NextResponse } from "next/server";

const PAGESPEED_API = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";

interface LighthouseCategory {
  score: number | null;
}

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    // Normalize URL
    let targetUrl = url.trim();
    if (!targetUrl.startsWith("http")) {
      targetUrl = `https://${targetUrl}`;
    }

    // Fetch both mobile and desktop in parallel
    const [mobileRes, desktopRes] = await Promise.all([
      fetch(
        `${PAGESPEED_API}?url=${encodeURIComponent(targetUrl)}&strategy=mobile&category=performance&category=seo&category=accessibility&category=best-practices`,
        { next: { revalidate: 0 } }
      ),
      fetch(
        `${PAGESPEED_API}?url=${encodeURIComponent(targetUrl)}&strategy=desktop&category=performance&category=seo&category=accessibility&category=best-practices`,
        { next: { revalidate: 0 } }
      ),
    ]);

    if (!mobileRes.ok && !desktopRes.ok) {
      const errorData = await mobileRes.json().catch(() => ({}));
      return NextResponse.json(
        {
          error: "Could not analyze this website. Make sure the URL is accessible.",
          details: errorData,
        },
        { status: 422 }
      );
    }

    const mobileData = mobileRes.ok ? await mobileRes.json() : null;
    const desktopData = desktopRes.ok ? await desktopRes.json() : null;

    // Use whichever succeeded, prefer desktop for main scores
    const primary = desktopData || mobileData;
    const categories = primary.lighthouseResult?.categories || {};
    const audits = primary.lighthouseResult?.audits || {};

    const getScore = (cat: LighthouseCategory | undefined) =>
      cat?.score != null ? Math.round(cat.score * 100) : null;

    const performance = getScore(categories["performance"]);
    const seo = getScore(categories["seo"]);
    const accessibility = getScore(categories["accessibility"]);
    const bestPractices = getScore(categories["best-practices"]);

    // Mobile score
    const mobileCategories = mobileData?.lighthouseResult?.categories || {};
    const mobilePerformance = getScore(mobileCategories["performance"]);

    // Extract specific metrics
    const fcp = audits["first-contentful-paint"];
    const lcp = audits["largest-contentful-paint"];
    const tbt = audits["total-blocking-time"];
    const cls = audits["cumulative-layout-shift"];
    const si = audits["speed-index"];
    const tti = audits["interactive"];
    const serverResponseTime = audits["server-response-time"];

    // Extract tech detection from audits
    const techDetected: string[] = [];
    const stackPacks = primary.lighthouseResult?.stackPacks;
    if (stackPacks && Array.isArray(stackPacks)) {
      stackPacks.forEach((pack: { title?: string }) => {
        if (pack.title) techDetected.push(pack.title);
      });
    }

    // Check for common tech indicators in network requests
    const networkAudit = audits["network-requests"];
    if (networkAudit?.details?.items) {
      const urls = networkAudit.details.items.map((i: Record<string, unknown>) => String(i.url || "")).join(" ");
      if (urls.includes("react")) techDetected.push("React");
      if (urls.includes("vue")) techDetected.push("Vue.js");
      if (urls.includes("angular")) techDetected.push("Angular");
      if (urls.includes("jquery")) techDetected.push("jQuery");
      if (urls.includes("wordpress") || urls.includes("wp-content")) techDetected.push("WordPress");
      if (urls.includes("shopify")) techDetected.push("Shopify");
      if (urls.includes("bootstrap")) techDetected.push("Bootstrap");
      if (urls.includes("tailwind")) techDetected.push("Tailwind CSS");
    }

    // Build issues list from failed audits
    const issues: { severity: string; message: string; metric?: string }[] = [];

    if (performance !== null && performance < 50) {
      issues.push({ severity: "critical", message: "Very poor performance score — site is slow to load", metric: "performance" });
    } else if (performance !== null && performance < 80) {
      issues.push({ severity: "warning", message: "Performance could be improved", metric: "performance" });
    }

    if (lcp?.numericValue && lcp.numericValue > 4000) {
      issues.push({ severity: "critical", message: `Largest Contentful Paint is ${(lcp.numericValue / 1000).toFixed(1)}s (should be < 2.5s)`, metric: "LCP" });
    } else if (lcp?.numericValue && lcp.numericValue > 2500) {
      issues.push({ severity: "warning", message: `Largest Contentful Paint is ${(lcp.numericValue / 1000).toFixed(1)}s (should be < 2.5s)`, metric: "LCP" });
    }

    if (fcp?.numericValue && fcp.numericValue > 3000) {
      issues.push({ severity: "critical", message: `First Contentful Paint is ${(fcp.numericValue / 1000).toFixed(1)}s (should be < 1.8s)`, metric: "FCP" });
    }

    if (tbt?.numericValue && tbt.numericValue > 600) {
      issues.push({ severity: "critical", message: `Total Blocking Time is ${Math.round(tbt.numericValue)}ms (should be < 200ms)`, metric: "TBT" });
    } else if (tbt?.numericValue && tbt.numericValue > 200) {
      issues.push({ severity: "warning", message: `Total Blocking Time is ${Math.round(tbt.numericValue)}ms (should be < 200ms)`, metric: "TBT" });
    }

    if (cls?.numericValue && cls.numericValue > 0.25) {
      issues.push({ severity: "critical", message: `Cumulative Layout Shift is ${cls.numericValue.toFixed(3)} (should be < 0.1)`, metric: "CLS" });
    } else if (cls?.numericValue && cls.numericValue > 0.1) {
      issues.push({ severity: "warning", message: `Cumulative Layout Shift is ${cls.numericValue.toFixed(3)} (should be < 0.1)`, metric: "CLS" });
    }

    if (seo !== null && seo < 80) {
      issues.push({ severity: "warning", message: `SEO score is ${seo}/100 — missing meta tags or structured data`, metric: "SEO" });
    }

    if (accessibility !== null && accessibility < 80) {
      issues.push({ severity: "warning", message: `Accessibility score is ${accessibility}/100 — contrast or ARIA issues`, metric: "a11y" });
    }

    if (serverResponseTime?.numericValue && serverResponseTime.numericValue > 600) {
      issues.push({ severity: "warning", message: `Server response time is ${Math.round(serverResponseTime.numericValue)}ms (should be < 600ms)`, metric: "TTFB" });
    }

    // AI opportunities based on real data
    const opportunities: string[] = [];
    if (performance !== null && performance < 80) {
      opportunities.push("AI-powered performance optimization could improve load times by 40-60%");
    }
    opportunities.push("AI chatbot could handle customer inquiries 24/7, reducing support costs by up to 40%");
    opportunities.push("Automated content generation and SEO optimization with AI");
    if (mobilePerformance !== null && mobilePerformance < 70) {
      opportunities.push("AI-driven mobile experience optimization for better conversion rates");
    }
    opportunities.push("Predictive analytics for user behavior and conversion optimization");
    opportunities.push("AI-powered process automation for repetitive business workflows");

    const overall =
      performance !== null && seo !== null && accessibility !== null && bestPractices !== null
        ? Math.round((performance + seo + accessibility + bestPractices) / 4)
        : performance || 0;

    return NextResponse.json({
      success: true,
      url: targetUrl,
      scores: {
        overall,
        performance,
        seo,
        accessibility,
        bestPractices,
        mobilePerformance,
      },
      metrics: {
        firstContentfulPaint: fcp?.displayValue || null,
        largestContentfulPaint: lcp?.displayValue || null,
        totalBlockingTime: tbt?.displayValue || null,
        cumulativeLayoutShift: cls?.displayValue || null,
        speedIndex: si?.displayValue || null,
        timeToInteractive: tti?.displayValue || null,
        serverResponseTime: serverResponseTime?.displayValue || null,
      },
      techStack: [...new Set(techDetected)],
      issues,
      opportunities,
    });
  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      { error: "Failed to analyze website. Please try again." },
      { status: 500 }
    );
  }
}
