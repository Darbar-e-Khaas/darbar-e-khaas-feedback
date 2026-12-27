import { connectDB, hasDb } from "@/lib/db";
import { FeedbackModel } from "@/lib/models";
import { feedbackSchema, type FeedbackInput } from "@/lib/validators";
import { getClientIp, isRateLimited } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const FEEDBACK_FOLDER = "darbar-e-khaas/feedback";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildEmailHtml(data: FeedbackInput, id: string) {
  const stars = data.rating
    ? "★".repeat(data.rating) + "☆".repeat(5 - data.rating)
    : "Not provided";
  const attachments =
    data.attachments.length > 0
      ? `<ul>${data.attachments
          .map(
            (attachment) =>
              `<li><a href="${escapeHtml(attachment.url)}">${escapeHtml(
                attachment.name || "Attachment"
              )}</a></li>`
          )
          .join("")}</ul>`
      : "<p>No attachments</p>";

  return `
  <div style="font-family: Arial, sans-serif; background:#f8f1e4; padding:24px; color:#2a1a17;">
    <div style="max-width:640px; margin:0 auto; background:#fffaf2; border:1px solid #e0cf9a; border-radius:18px; overflow:hidden;">
      <div style="background:#260609; color:#fffaf2; padding:20px 24px;">
        <h1 style="margin:0; font-size:20px; letter-spacing:1px;">DARBAR-E-KHAAS — New Feedback</h1>
        <p style="margin:6px 0 0; color:#e6c96f; font-size:12px;">Reference #${escapeHtml(
          id.slice(-8).toUpperCase()
        )}</p>
      </div>
      <div style="padding:22px 24px;">
        <table style="width:100%; border-collapse:collapse; font-size:14px;">
          <tr><td style="padding:6px 0; color:#5a4a44; width:130px;"><strong>Name</strong></td><td>${escapeHtml(
            data.name
          )}</td></tr>
          <tr><td style="padding:6px 0; color:#5a4a44;"><strong>Email</strong></td><td><a href="mailto:${escapeHtml(
            data.email
          )}">${escapeHtml(data.email)}</a></td></tr>
          <tr><td style="padding:6px 0; color:#5a4a44;"><strong>Phone</strong></td><td>${escapeHtml(
            data.phone || "—"
          )}</td></tr>
          <tr><td style="padding:6px 0; color:#5a4a44;"><strong>Category</strong></td><td>${escapeHtml(
            data.category
          )}</td></tr>
          <tr><td style="padding:6px 0; color:#5a4a44;"><strong>Subject</strong></td><td>${escapeHtml(
            data.subject
          )}</td></tr>
          <tr><td style="padding:6px 0; color:#5a4a44;"><strong>Rating</strong></td><td>${stars}</td></tr>
        </table>
        <h2 style="font-size:15px; margin:18px 0 8px;">Message</h2>
        <div style="background:#f8f1e4; border-radius:12px; padding:14px; white-space:pre-wrap; line-height:1.6; font-size:14px;">${escapeHtml(
          data.message
        )}</div>
        <h2 style="font-size:15px; margin:18px 0 8px;">Attachments</h2>
        <div style="font-size:14px;">${attachments}</div>
        <p style="margin-top:22px; font-size:12px; color:#5a4a44;">Submitted via the Darbar-E-Khaas Feedback Portal.</p>
      </div>
    </div>
  </div>`;
}

async function notifyByEmail(data: FeedbackInput, id: string): Promise<string> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return "skipped";

  const recipients = (
    process.env.FEEDBACK_NOTIFY_EMAIL ||
    "darbarekhaas.khi@gmail.com,bookings@darbarekhaas.pk"
  )
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  if (recipients.length === 0) return "skipped";

  const from =
    process.env.FEEDBACK_FROM_EMAIL ||
    "Darbar-E-Khaas Feedback <onboarding@resend.dev>";

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: recipients,
        reply_to: data.email,
        subject: `New Feedback: ${data.subject} [${data.category}]`,
        html: buildEmailHtml(data, id),
      }),
    });

    return response.ok ? "sent" : `failed (${response.status})`;
  } catch {
    return "failed";
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (isRateLimited(`feedback:${ip}`, 10, 10 * 60 * 1000)) {
    return Response.json(
      { error: "Too many submissions. Please try again later." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);

  if (
    body &&
    typeof body === "object" &&
    "website" in body &&
    typeof (body as { website?: unknown }).website === "string" &&
    (body as { website: string }).website.trim()
  ) {
    return Response.json({ success: true, id: "received" }, { status: 201 });
  }

  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 422 }
    );
  }

  const data = parsed.data;
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  if (cloudName) {
    for (const attachment of data.attachments) {
      if (
        !attachment.url.startsWith(
          `https://res.cloudinary.com/${cloudName}/`
        ) ||
        !attachment.publicId.startsWith(FEEDBACK_FOLDER)
      ) {
        return Response.json(
          { error: "Invalid attachment reference." },
          { status: 422 }
        );
      }
    }
  }

  if (!hasDb()) {
    return Response.json(
      { error: "Feedback service is not configured yet." },
      { status: 503 }
    );
  }

  try {
    await connectDB();
    const doc = await FeedbackModel.create({
      name: data.name,
      email: data.email,
      phone: data.phone,
      category: data.category,
      subject: data.subject,
      message: data.message,
      rating: data.rating,
      attachments: data.attachments,
      status: "new",
      emailStatus: "pending",
    });

    const id = String(doc._id);
    const emailStatus = await notifyByEmail(data, id);
    await FeedbackModel.updateOne({ _id: doc._id }, { $set: { emailStatus } });

    return Response.json(
      { success: true, id, emailStatus },
      { status: 201 }
    );
  } catch (error) {
    console.error("[feedback submit error]", error);
    return Response.json(
      { error: "Could not submit feedback right now. Please try again." },
      { status: 500 }
    );
  }
}
