import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const TEAM_EMAIL = process.env.TEAM_EMAIL || "team@aiforcompanies.com";
const FROM_EMAIL = process.env.FROM_EMAIL || "noreply@aiforcompanies.com";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      email,
      phone,
      website,
      services,
      professional,
      businessTypes,
      userDescription,
      messages,
      source, // "widget" | "main"
    } = body;

    if (!name || !email) {
      return NextResponse.json(
        { error: "Name and email are required" },
        { status: 400 }
      );
    }

    // Always log
    console.log("\n========== NEW REQUEST ==========");
    console.log(`Source:        ${source || "unknown"}`);
    console.log(`Name:          ${name}`);
    console.log(`Email:         ${email}`);
    console.log(`Phone:         ${phone || "N/A"}`);
    console.log(`Website:       ${website || "N/A"}`);
    console.log(`Professional:  ${professional?.name || "N/A"} (${professional?.role || ""})`);
    console.log(`Services:      ${services?.join(", ") || "N/A"}`);
    console.log(`Business Type: ${businessTypes || "N/A"}`);
    console.log(`Description:   ${userDescription || "N/A"}`);
    if (messages && messages.length > 0) {
      console.log("--- Conversation ---");
      for (const msg of messages) {
        console.log(`[${msg.role}]: ${msg.content}`);
      }
    }
    console.log("==================================\n");

    // Build team notification email
    const servicesHtml = services?.length
      ? services.map((s: string) => `<li>${s}</li>`).join("")
      : "<li>Not specified</li>";

    const chatHtml = messages?.length
      ? messages
          .map(
            (m: { role: string; content: string }) =>
              `<div style="margin:4px 0;padding:8px 12px;border-radius:8px;${
                m.role === "user"
                  ? "background:#f5f5f5;margin-left:20px"
                  : "background:#e8f5e9;margin-right:20px"
              }"><b>${m.role === "user" ? name : "AI"}:</b> ${m.content}</div>`
          )
          .join("")
      : "";

    const teamHtml = `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto">
        <div style="background:#171717;color:white;padding:24px 32px;border-radius:12px 12px 0 0">
          <h1 style="margin:0;font-size:20px">New Automation Request</h1>
        </div>
        <div style="background:white;padding:32px;border:1px solid #e5e5e5;border-top:none;border-radius:0 0 12px 12px">
          <table style="width:100%;border-collapse:collapse;font-size:14px">
            <tr><td style="padding:8px 0;color:#737373;width:120px">Name</td><td style="padding:8px 0;font-weight:600">${name}</td></tr>
            <tr><td style="padding:8px 0;color:#737373">Email</td><td style="padding:8px 0"><a href="mailto:${email}" style="color:#171717">${email}</a></td></tr>
            ${phone ? `<tr><td style="padding:8px 0;color:#737373">Phone</td><td style="padding:8px 0">${phone}</td></tr>` : ""}
            ${website ? `<tr><td style="padding:8px 0;color:#737373">Website</td><td style="padding:8px 0"><a href="https://${website}" style="color:#171717">${website}</a></td></tr>` : ""}
            ${businessTypes ? `<tr><td style="padding:8px 0;color:#737373">Business Type</td><td style="padding:8px 0">${businessTypes}</td></tr>` : ""}
            ${professional ? `<tr><td style="padding:8px 0;color:#737373">Chosen Pro</td><td style="padding:8px 0;font-weight:600">${professional.name} — ${professional.role}</td></tr>` : ""}
          </table>

          ${userDescription ? `<div style="margin-top:20px;padding:16px;background:#fafafa;border-radius:8px;border:1px solid #e5e5e5"><div style="font-size:12px;color:#737373;margin-bottom:4px">USER DESCRIPTION</div><div style="font-size:14px">${userDescription}</div></div>` : ""}

          <div style="margin-top:20px">
            <div style="font-size:12px;color:#737373;margin-bottom:8px">REQUESTED SERVICES</div>
            <ul style="margin:0;padding-left:20px;font-size:14px">${servicesHtml}</ul>
          </div>

          ${chatHtml ? `<div style="margin-top:20px"><div style="font-size:12px;color:#737373;margin-bottom:8px">CHAT CONVERSATION</div>${chatHtml}</div>` : ""}

          <div style="margin-top:24px;padding-top:16px;border-top:1px solid #e5e5e5;font-size:12px;color:#a3a3a3">
            Reply directly to this email to respond to ${name} at ${email}
          </div>
        </div>
      </div>
    `;

    // Build confirmation email for user
    const userHtml = `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto">
        <div style="background:#171717;color:white;padding:24px 32px;border-radius:12px 12px 0 0">
          <h1 style="margin:0;font-size:20px">We got your request!</h1>
        </div>
        <div style="background:white;padding:32px;border:1px solid #e5e5e5;border-top:none;border-radius:0 0 12px 12px">
          <p style="font-size:16px;margin-top:0">Hi ${name.split(" ")[0]},</p>
          <p style="font-size:14px;color:#525252;line-height:1.6">
            Thanks for reaching out! We&apos;ve received your automation request and
            ${professional ? `<strong>${professional.name}</strong> (${professional.role})` : "our team"}
            will review it and get back to you within <strong>24 hours</strong>.
          </p>

          <div style="margin:24px 0;padding:16px;background:#fafafa;border-radius:8px;border:1px solid #e5e5e5">
            <div style="font-size:12px;color:#737373;margin-bottom:8px">YOUR REQUEST SUMMARY</div>
            <ul style="margin:0;padding-left:20px;font-size:14px;color:#525252">${servicesHtml}</ul>
          </div>

          <p style="font-size:14px;color:#525252;line-height:1.6">
            In the meantime, feel free to reply to this email if you have any additional details to share.
          </p>

          <p style="font-size:14px;color:#737373;margin-bottom:0">
            — The AI for Companies Team
          </p>
        </div>
      </div>
    `;

    if (resend) {
      // Send team notification (reply-to = user's email)
      await resend.emails.send({
        from: FROM_EMAIL,
        to: TEAM_EMAIL,
        replyTo: email,
        subject: `New Request: ${name}${professional ? ` → ${professional.name}` : ""} — ${services?.slice(0, 2).join(", ") || "Automation"}`,
        html: teamHtml,
      });

      // Send confirmation to user
      await resend.emails.send({
        from: FROM_EMAIL,
        to: email,
        subject: "We received your automation request!",
        html: userHtml,
      });
    } else {
      console.log("[Resend] No API key set — emails skipped. Set RESEND_API_KEY in .env.local");
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact API error:", error);
    return NextResponse.json(
      { error: "Failed to process request" },
      { status: 500 }
    );
  }
}
