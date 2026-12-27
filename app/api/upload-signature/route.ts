import crypto from "node:crypto";
import { getClientIp, isRateLimited } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const FEEDBACK_FOLDER = "darbar-e-khaas/feedback";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (isRateLimited(`upload-signature:${ip}`, 30, 10 * 60 * 1000)) {
    return Response.json(
      { error: "Too many uploads. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return Response.json(
      { error: "File uploads are not configured right now." },
      { status: 503 }
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = `folder=${FEEDBACK_FOLDER}&timestamp=${timestamp}`;
  const signature = crypto
    .createHash("sha1")
    .update(`${paramsToSign}${apiSecret}`)
    .digest("hex");

  return Response.json({
    cloudName,
    apiKey,
    timestamp,
    signature,
    folder: FEEDBACK_FOLDER,
  });
}
