import { NextRequest, NextResponse } from "next/server";

// Scrapes a website's HTML to extract real meta info, tech stack, and security headers
export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();
    if (!url) {
      return NextResponse.json({ error: "URL required" }, { status: 400 });
    }

    let targetUrl = url.trim();
    if (!targetUrl.startsWith("http")) {
      targetUrl = `https://${targetUrl}`;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const res = await fetch(targetUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; AIForCompanies/1.0; +https://aiforcompanies.com)",
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
    });

    clearTimeout(timeout);

    const headers: Record<string, string> = {};
    res.headers.forEach((value, key) => {
      headers[key.toLowerCase()] = value;
    });

    const html = await res.text();

    // Extract meta info
    const title = extractTag(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
    const metaDescription =
      extractMeta(html, "description") ||
      extractMeta(html, "og:description");
    const ogTitle = extractMeta(html, "og:title");
    const ogImage = extractMeta(html, "og:image");
    const ogSiteName = extractMeta(html, "og:site_name");
    const keywords = extractMeta(html, "keywords");
    const author = extractMeta(html, "author");
    const generator = extractMeta(html, "generator");

    // Detect tech stack from HTML
    const techStack: string[] = [];
    const htmlLower = html.toLowerCase();

    // Frameworks / Libraries
    if (htmlLower.includes("__next") || htmlLower.includes("_next/static"))
      techStack.push("Next.js");
    else if (htmlLower.includes("react") || htmlLower.includes("reactdom"))
      techStack.push("React");

    if (htmlLower.includes("__nuxt") || htmlLower.includes("nuxt"))
      techStack.push("Nuxt.js");
    else if (htmlLower.includes("vue.js") || htmlLower.includes("vue.min.js") || htmlLower.includes("v-cloak"))
      techStack.push("Vue.js");

    if (htmlLower.includes("ng-version") || htmlLower.includes("angular"))
      techStack.push("Angular");
    if (htmlLower.includes("svelte") || htmlLower.includes("__svelte"))
      techStack.push("Svelte");
    if (htmlLower.includes("gatsby")) techStack.push("Gatsby");
    if (htmlLower.includes("jquery") || htmlLower.includes("jquery.min"))
      techStack.push("jQuery");

    // CMS
    if (htmlLower.includes("wp-content") || htmlLower.includes("wordpress"))
      techStack.push("WordPress");
    if (htmlLower.includes("shopify") || htmlLower.includes("cdn.shopify"))
      techStack.push("Shopify");
    if (htmlLower.includes("wix.com") || htmlLower.includes("wixstatic"))
      techStack.push("Wix");
    if (htmlLower.includes("squarespace")) techStack.push("Squarespace");
    if (htmlLower.includes("webflow")) techStack.push("Webflow");
    if (htmlLower.includes("drupal")) techStack.push("Drupal");
    if (htmlLower.includes("joomla")) techStack.push("Joomla");
    if (htmlLower.includes("magento")) techStack.push("Magento");
    if (htmlLower.includes("bigcommerce")) techStack.push("BigCommerce");
    if (htmlLower.includes("woocommerce")) techStack.push("WooCommerce");
    if (generator?.toLowerCase().includes("wordpress")) techStack.push("WordPress");
    if (generator?.toLowerCase().includes("drupal")) techStack.push("Drupal");

    // CSS
    if (htmlLower.includes("tailwind") || htmlLower.includes("tailwindcss"))
      techStack.push("Tailwind CSS");
    if (htmlLower.includes("bootstrap")) techStack.push("Bootstrap");
    if (htmlLower.includes("materialize")) techStack.push("Materialize");

    // Analytics & Tools
    if (htmlLower.includes("google-analytics") || htmlLower.includes("gtag") || htmlLower.includes("googletagmanager"))
      techStack.push("Google Analytics");
    if (htmlLower.includes("hotjar")) techStack.push("Hotjar");
    if (htmlLower.includes("segment.com") || htmlLower.includes("analytics.js"))
      techStack.push("Segment");
    if (htmlLower.includes("hubspot")) techStack.push("HubSpot");
    if (htmlLower.includes("intercom")) techStack.push("Intercom");
    if (htmlLower.includes("zendesk")) techStack.push("Zendesk");
    if (htmlLower.includes("drift")) techStack.push("Drift");
    if (htmlLower.includes("crisp")) techStack.push("Crisp");
    if (htmlLower.includes("tawk.to") || htmlLower.includes("tawk"))
      techStack.push("Tawk.to");
    if (htmlLower.includes("stripe")) techStack.push("Stripe");
    if (htmlLower.includes("paypal")) techStack.push("PayPal");
    if (htmlLower.includes("recaptcha")) techStack.push("reCAPTCHA");
    if (htmlLower.includes("cloudflare")) techStack.push("Cloudflare");
    if (htmlLower.includes("fastly")) techStack.push("Fastly");
    if (htmlLower.includes("akamai")) techStack.push("Akamai");

    // Server detection from headers
    const server = headers["server"] || headers["x-powered-by"] || "";
    if (server) techStack.push(`Server: ${server}`);
    if (headers["x-powered-by"]) techStack.push(headers["x-powered-by"]);

    // Security analysis from headers
    const security: { header: string; present: boolean; value?: string }[] = [
      { header: "Strict-Transport-Security (HSTS)", present: !!headers["strict-transport-security"], value: headers["strict-transport-security"] },
      { header: "Content-Security-Policy", present: !!headers["content-security-policy"], value: headers["content-security-policy"]?.substring(0, 100) },
      { header: "X-Frame-Options", present: !!headers["x-frame-options"], value: headers["x-frame-options"] },
      { header: "X-Content-Type-Options", present: !!headers["x-content-type-options"], value: headers["x-content-type-options"] },
      { header: "X-XSS-Protection", present: !!headers["x-xss-protection"], value: headers["x-xss-protection"] },
      { header: "Referrer-Policy", present: !!headers["referrer-policy"], value: headers["referrer-policy"] },
      { header: "Permissions-Policy", present: !!headers["permissions-policy"], value: headers["permissions-policy"]?.substring(0, 100) },
    ];

    const securityScore = Math.round(
      (security.filter((s) => s.present).length / security.length) * 100
    );

    const isHttps = targetUrl.startsWith("https");

    // ── Business type detection ──
    const businessSignals: Record<string, number> = {
      ecommerce: 0,
      saas: 0,
      blog: 0,
      agency: 0,
      restaurant: 0,
      healthcare: 0,
      finance: 0,
      education: 0,
      realestate: 0,
      logistics: 0,
    };

    // E-commerce signals
    if (htmlLower.match(/add.to.cart|buy.now|shop.now|checkout|cart|product|shopify|woocommerce|magento|bigcommerce/)) businessSignals.ecommerce += 3;
    if (htmlLower.match(/price|pricing|\$\d|€\d|£\d|sku|inventory/)) businessSignals.ecommerce += 2;
    if (htmlLower.match(/shipping|fulfil|order|tracking|delivery/)) businessSignals.ecommerce += 2;
    if (techStack.some(t => ["Shopify", "WooCommerce", "Magento", "BigCommerce"].includes(t))) businessSignals.ecommerce += 5;
    if (htmlLower.includes("stripe") || htmlLower.includes("paypal")) businessSignals.ecommerce += 1;

    // SaaS signals
    if (htmlLower.match(/sign.up|get.started|free.trial|start.free|dashboard|log.in|login/)) businessSignals.saas += 3;
    if (htmlLower.match(/pricing.plan|per.month|\/mo|monthly|annually|subscription/)) businessSignals.saas += 3;
    if (htmlLower.match(/api|integration|developer|documentation|docs/)) businessSignals.saas += 2;
    if (htmlLower.match(/feature|solution|platform|tool/)) businessSignals.saas += 1;

    // Blog / Content
    if (htmlLower.match(/blog|article|post|author|publish|category|tag/)) businessSignals.blog += 3;
    if (htmlLower.match(/read.more|continue.reading|written.by|editor/)) businessSignals.blog += 2;
    if (techStack.includes("WordPress") && !htmlLower.includes("woocommerce")) businessSignals.blog += 2;

    // Agency / Services
    if (htmlLower.match(/our.services|our.work|portfolio|case.study|client|project/)) businessSignals.agency += 3;
    if (htmlLower.match(/agency|consult|we.help|we.build|our.team|about.us/)) businessSignals.agency += 2;
    if (htmlLower.match(/contact.us|get.in.touch|request.a.quote|free.consultation/)) businessSignals.agency += 1;

    // Restaurant / Food
    if (htmlLower.match(/menu|reserv|book.a.table|dine|restaurant|cuisine|dish/)) businessSignals.restaurant += 3;
    if (htmlLower.match(/delivery|takeout|order.online|food/)) businessSignals.restaurant += 2;

    // Healthcare
    if (htmlLower.match(/patient|appointment|doctor|clinic|health|medical|therapy|wellness/)) businessSignals.healthcare += 3;
    if (htmlLower.match(/book.appointment|schedule|treatment|diagnosis/)) businessSignals.healthcare += 2;

    // Finance
    if (htmlLower.match(/invest|portfolio|trading|banking|loan|mortgage|insurance|fintech/)) businessSignals.finance += 3;
    if (htmlLower.match(/roi|return|asset|fund|capital/)) businessSignals.finance += 2;

    // Education
    if (htmlLower.match(/course|learn|student|enroll|curriculum|class|lesson|tutor/)) businessSignals.education += 3;
    if (htmlLower.match(/certificate|diploma|training|workshop|webinar/)) businessSignals.education += 2;

    // Real Estate
    if (htmlLower.match(/property|listing|real.estate|rent|lease|apartment|house|bedroom/)) businessSignals.realestate += 3;
    if (htmlLower.match(/sqft|square.feet|agent|broker|mortgage/)) businessSignals.realestate += 2;

    // Logistics
    if (htmlLower.match(/logistics|supply.chain|warehouse|freight|fleet|shipping.solution/)) businessSignals.logistics += 3;
    if (htmlLower.match(/tracking|carrier|dispatch|route/)) businessSignals.logistics += 2;

    // Determine primary + secondary types
    const sortedTypes = Object.entries(businessSignals)
      .filter(([, score]) => score > 0)
      .sort((a, b) => b[1] - a[1]);

    const detectedTypes = sortedTypes
      .filter(([, score]) => score >= 2)
      .slice(0, 3)
      .map(([type]) => type);

    if (detectedTypes.length === 0) detectedTypes.push("general");

    // Map business types to suggested services
    const serviceMap: Record<string, string[]> = {
      ecommerce: ["E-Commerce Automation", "Smart Fulfillment & Tracking", "AI Customer Support", "Data Extraction & Validation"],
      saas: ["AI Customer Support", "API & System Integration", "Monitoring & Analytics", "n8n Workflow Automation"],
      blog: ["Social Media Automation", "n8n Workflow Automation", "Revenue Generation"],
      agency: ["n8n Workflow Automation", "PDF & Document Automation", "Social Media Automation", "AI Customer Support"],
      restaurant: ["AI Customer Support", "Social Media Automation", "n8n Workflow Automation"],
      healthcare: ["ID & Passport Verification", "PDF & Document Automation", "AI Customer Support", "n8n Workflow Automation"],
      finance: ["ID & Passport Verification", "Data Extraction & Validation", "PDF & Document Automation", "Monitoring & Analytics"],
      education: ["AI Customer Support", "PDF & Document Automation", "n8n Workflow Automation", "Social Media Automation"],
      realestate: ["AI Customer Support", "PDF & Document Automation", "Social Media Automation", "n8n Workflow Automation"],
      logistics: ["Smart Fulfillment & Tracking", "Monitoring & Analytics", "API & System Integration", "n8n Workflow Automation"],
      general: ["n8n Workflow Automation", "AI Customer Support", "Social Media Automation"],
    };

    const suggestedServices = [...new Set(detectedTypes.flatMap(t => serviceMap[t] || serviceMap.general))];

    // Readable labels
    const typeLabels: Record<string, string> = {
      ecommerce: "E-Commerce",
      saas: "SaaS / Software",
      blog: "Blog / Content",
      agency: "Agency / Services",
      restaurant: "Restaurant / Food",
      healthcare: "Healthcare",
      finance: "Finance",
      education: "Education",
      realestate: "Real Estate",
      logistics: "Logistics",
      general: "Business",
    };

    return NextResponse.json({
      success: true,
      url: targetUrl,
      meta: {
        title: title || ogTitle || "",
        description: metaDescription || "",
        siteName: ogSiteName || "",
        image: ogImage || "",
        keywords: keywords || "",
        author: author || "",
        generator: generator || "",
      },
      techStack: [...new Set(techStack)],
      security: {
        https: isHttps,
        score: securityScore,
        headers: security,
      },
      businessDetection: {
        types: detectedTypes.map(t => ({ id: t, label: typeLabels[t] || t })),
        suggestedServices,
      },
      statusCode: res.status,
      redirected: res.redirected,
      finalUrl: res.url,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `Could not reach website: ${message}` },
      { status: 422 }
    );
  }
}

function extractTag(html: string, regex: RegExp): string {
  const match = html.match(regex);
  return match ? match[1].trim() : "";
}

function extractMeta(html: string, name: string): string {
  // Match both name="" and property=""
  const regex = new RegExp(
    `<meta[^>]*(?:name|property)=["']${name}["'][^>]*content=["']([^"']*)["']|<meta[^>]*content=["']([^"']*)["'][^>]*(?:name|property)=["']${name}["']`,
    "i"
  );
  const match = html.match(regex);
  return match ? (match[1] || match[2] || "").trim() : "";
}
