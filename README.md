# Darbar-E-Khaas — Feedback Portal

A standalone, Vercel-ready feedback form for **Darbar-E-Khaas** (planned production URL: `https://feedback.darbarekhaas.app`). Visitors can share feedback, attach images/files, and submissions are saved to the same MongoDB database used by the Darbar-E-Khaas CMS — where they appear under **Admin → Feedback**.

## Features

- Premium maroon/gold animated UI (Lenis smooth scroll, GSAP entrances, magnetic buttons, rounded cards)
- Feedback form: name, email, phone, category, subject, message, optional 1–5 star rating
- Multiple file uploads (images, PDF, Word, Excel, PowerPoint, TXT — max 6 files, 25MB each)
- Direct signed uploads from the browser to Cloudinary (no Vercel request body limit)
- Saves submissions to MongoDB collection `feedbacks` (`status: "new"`)
- Email notification via **Resend** (configurable recipients)
- Honeypot + per-IP rate limiting
- Success state with reference number

## Admin integration

The Darbar-E-Khaas CMS reads the same `feedbacks` collection from MongoDB. Open:

- **Admin → Feedback** (`/admin/feedback`) to view entries, preview attachments, update status (New / Reviewed / Resolved), reply by email, or delete (also deletes Cloudinary attachments).

The standalone portal does not need to be on the same domain as the CMS — it only needs the same `MONGODB_URI`, `MONGODB_DB` and Cloudinary credentials.

## Environment Variables

Copy `.env.example` to `.env.local`:

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | Same MongoDB Atlas URI as the main website |
| `MONGODB_DB` | Same database name (`darbar_e_khaas`) |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Cloudinary credentials (uploads go to `darbar-e-khaas/feedback`) |
| `RESEND_API_KEY` | Resend API key for email notifications (optional — without it feedback is still saved + visible in CMS) |
| `FEEDBACK_NOTIFY_EMAIL` | Comma-separated recipients, e.g. `darbarekhaas.khi@gmail.com,bookings@darbarekhaas.pk` |
| `FEEDBACK_FROM_EMAIL` | Verified Resend sender. Use `onboarding@resend.dev` for testing (delivers to your Resend account email) or a verified domain sender for production |

## Local Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

> `npm run dev` forces `NODE_ENV=development` via `scripts/dev.mjs`.

## Deploying on Vercel

1. Push this folder to its own GitHub repository (separate from the main site) or deploy it as a separate Vercel project from the repo subfolder.
2. In Vercel, create a new project pointing to `darbar-e-khaas-feedback`.
3. Add all variables from `.env.local`/`.env.example` in Vercel Project Settings → Environment Variables.
4. In MongoDB Atlas → Network Access, allow Vercel connections (`0.0.0.0/0` or Vercel's IP ranges).
5. Deploy. Share the Vercel URL as your feedback form link. Add custom domain `feedback.darbarekhaas.app` in Vercel → Project → Settings → Domains and create a DNS-only `CNAME` record in Cloudflare: `feedback` → `cname.vercel-dns.com`.
6. For email notifications: create a Resend account, add `RESEND_API_KEY`, and verify your sending domain (or use `onboarding@resend.dev` for testing to your Resend account email).

### Cloudinary notes

- Uploads are signed server-side (`POST /api/upload-signature`) and sent directly from the browser to Cloudinary (`auto/upload`), so large files don't hit Vercel's 4.5MB body limit.
- For PDF/ZIP delivery, make sure "Allow delivery of PDF and ZIP files" is enabled in Cloudinary Settings → Security if you attach PDFs.
