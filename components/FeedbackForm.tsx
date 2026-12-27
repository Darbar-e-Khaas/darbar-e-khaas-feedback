"use client";

import { useRef, useState, type DragEvent, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Paperclip,
  Send,
  Star,
  Trash2,
  Upload,
} from "lucide-react";

const categories = [
  "Catering Experience",
  "Food Quality",
  "Service & Staff",
  "Event Management",
  "Website Feedback",
  "Suggestion",
  "Complaint",
  "Other",
];

const MAX_FILES = 6;
const MAX_FILE_SIZE = 25 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "webp",
  "gif",
  "avif",
  "heic",
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "ppt",
  "pptx",
  "txt",
];

type Attachment = {
  url: string;
  publicId: string;
  resourceType: string;
  name: string;
  bytes: number;
};

type PendingFile = {
  id: string;
  file: File;
  status: "ready" | "uploading" | "uploaded" | "error";
  error?: string;
  attachment?: Attachment;
};

type SuccessState = {
  id: string;
  name: string;
  emailStatus?: string;
};

function validateFile(file: File) {
  if (file.size === 0) return "File is empty";
  if (file.size > MAX_FILE_SIZE) return "File is larger than 25MB";
  const extension = file.name.split(".").pop()?.toLowerCase() || "";
  const typeOk =
    file.type.startsWith("image/") ||
    [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument",
      "application/vnd.ms-excel",
      "application/vnd.ms-powerpoint",
      "text/plain",
    ].some((prefix) => file.type.startsWith(prefix));
  if (!typeOk && !ALLOWED_EXTENSIONS.includes(extension)) {
    return "File type not supported";
  }
  return "";
}

function formatBytes(bytes: number) {
  if (bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function uploadFileToCloudinary(pending: PendingFile): Promise<Attachment> {
  const signatureResponse = await fetch("/api/upload-signature", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  const signature = await signatureResponse.json().catch(() => null);

  if (!signatureResponse.ok || !signature) {
    throw new Error(signature?.error || "Could not prepare the file upload");
  }

  const form = new FormData();
  form.append("file", pending.file);
  form.append("api_key", signature.apiKey);
  form.append("timestamp", String(signature.timestamp));
  form.append("signature", signature.signature);
  form.append("folder", signature.folder);

  const uploadResponse = await fetch(
    `https://api.cloudinary.com/v1_1/${signature.cloudName}/auto/upload`,
    { method: "POST", body: form }
  );
  const result = await uploadResponse.json().catch(() => null);

  if (!uploadResponse.ok || !result?.secure_url) {
    throw new Error(result?.error?.message || "File upload failed");
  }

  return {
    url: result.secure_url,
    publicId: result.public_id,
    resourceType: result.resource_type || "raw",
    name: result.original_filename || pending.file.name,
    bytes: result.bytes || pending.file.size,
  };
}

export function FeedbackForm() {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState<number | null>(null);
  const [files, setFiles] = useState<PendingFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [website, setWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<SuccessState | null>(null);

  const addFiles = (incoming: File[]) => {
    setError("");
    const next = [...files];
    for (const file of incoming) {
      if (next.length >= MAX_FILES) {
        setError(`You can attach up to ${MAX_FILES} files.`);
        break;
      }
      const invalid = validateFile(file);
      if (invalid) {
        setError(`${file.name}: ${invalid}`);
        continue;
      }
      next.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        status: "ready",
      });
    }
    setFiles(next);
  };

  const removeFile = (id: string) => {
    if (submitting) return;
    setFiles((previous) => previous.filter((item) => item.id !== id));
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    if (submitting) return;
    addFiles(Array.from(event.dataTransfer.files || []));
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setPhone("");
    setCategory(categories[0]);
    setSubject("");
    setMessage("");
    setRating(null);
    setFiles([]);
    setWebsite("");
    setError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (website.trim()) {
      setSuccess({ id: "received", name });
      return;
    }

    if (message.trim().length < 10) {
      setError("Please share at least a few sentences in your message.");
      return;
    }

    setSubmitting(true);
    setProgress(0);
    const current = files.map((item) => ({ ...item }));

    try {
      const pendingCount = current.filter(
        (item) => item.status !== "uploaded"
      ).length;
      let completed = 0;

      for (let index = 0; index < current.length; index += 1) {
        if (current[index].status === "uploaded" && current[index].attachment) {
          continue;
        }
        current[index] = {
          ...current[index],
          status: "uploading",
          error: undefined,
        };
        setFiles([...current]);
        setStatusText(
          `Uploading file ${completed + 1} of ${pendingCount}: ${current[index].file.name}`
        );

        try {
          const attachment = await uploadFileToCloudinary(current[index]);
          current[index] = {
            ...current[index],
            status: "uploaded",
            attachment,
          };
        } catch (uploadError) {
          const uploadMessage =
            uploadError instanceof Error
              ? uploadError.message
              : "Upload failed";
          current[index] = {
            ...current[index],
            status: "error",
            error: uploadMessage,
          };
          setFiles([...current]);
          throw new Error(`${current[index].file.name}: ${uploadMessage}`);
        }

        completed += 1;
        setFiles([...current]);
        setProgress(
          pendingCount > 0
            ? Math.round((completed / pendingCount) * 100)
            : 100
        );
      }

      setStatusText("Sending your feedback...");
      const attachments = current
        .map((item) => item.attachment)
        .filter((item): item is Attachment => Boolean(item));

      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          category,
          subject,
          message,
          rating,
          attachments,
          website,
        }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        throw new Error(data?.error || "Could not submit your feedback.");
      }

      const submittedName = name;
      setSuccess({
        id: data.id,
        name: submittedName,
        emailStatus: data.emailStatus,
      });
      resetForm();
      setProgress(100);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not submit your feedback. Please try again."
      );
    } finally {
      setSubmitting(false);
      setStatusText("");
    }
  };

  if (success) {
    const firstName = success.name.trim().split(/\s+/)[0] || "Friend";
    const reference =
      success.id && success.id.length > 3
        ? success.id.slice(-8).toUpperCase()
        : success.id;

    return (
      <div className="card-royal p-7 text-center sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h2 className="mt-5 font-display text-2xl font-semibold tracking-wide text-maroon sm:text-3xl">
          Shukriya, {firstName}!
        </h2>
        <p className="mx-auto mt-3 max-w-lg font-serif text-lg leading-relaxed text-ink-soft">
          Your feedback has been received by the Darbar-E-Khaas team. We truly
          appreciate you taking the time to share your experience.
        </p>
        <p className="mt-3 text-sm font-semibold text-maroon">
          Reference: #{reference}
        </p>
        {success.emailStatus === "sent" ? (
          <p className="mt-2 text-sm text-ink-soft">
            Our team has also been notified by email.
          </p>
        ) : null}
        <div className="mt-7">
          <button
            type="button"
            className="btn-gold"
            onClick={() => {
              setSuccess(null);
              setProgress(0);
            }}
          >
            Submit Another Feedback
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card-royal p-6 sm:p-8">
      <p className="eyebrow">Feedback Form</p>
      <h2 className="mt-2 font-display text-2xl font-semibold tracking-wide text-maroon sm:text-3xl">
        Tell Us About Your Experience
      </h2>
      <p className="mt-2 font-serif text-lg text-ink-soft">
        Fields marked with * are required. Add photos or files if they help tell
        your story.
      </p>

      {error ? (
        <div className="mt-5 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-royal" htmlFor="fb-name">
            Full Name *
          </label>
          <input
            id="fb-name"
            required
            minLength={2}
            className="input-royal"
            placeholder="e.g. Ahmed Raza"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div>
          <label className="label-royal" htmlFor="fb-email">
            Email Address *
          </label>
          <input
            id="fb-email"
            type="email"
            required
            className="input-royal"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div>
          <label className="label-royal" htmlFor="fb-phone">
            Phone Number
          </label>
          <input
            id="fb-phone"
            className="input-royal"
            placeholder="e.g. 0332 1234567"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </div>
        <div>
          <label className="label-royal" htmlFor="fb-category">
            Feedback Category
          </label>
          <select
            id="fb-category"
            className="input-royal"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label-royal" htmlFor="fb-subject">
            Subject *
          </label>
          <input
            id="fb-subject"
            required
            minLength={3}
            className="input-royal"
            placeholder="e.g. Walima catering experience"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <span className="label-royal">
            How Would You Rate Your Experience?
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {[1, 2, 3, 4, 5].map((value) => {
              const active = rating !== null && value <= rating;
              return (
                <button
                  key={value}
                  type="button"
                  aria-label={`${value} star${value > 1 ? "s" : ""}`}
                  onClick={() => setRating(rating === value ? null : value)}
                  className={
                    active
                      ? "flex h-10 w-10 items-center justify-center rounded-full border border-gold bg-gold text-maroon-deeper shadow transition duration-300"
                      : "flex h-10 w-10 items-center justify-center rounded-full border border-gold/35 bg-cream-light text-gold-dark transition duration-300 hover:border-gold hover:bg-cream-dark"
                  }
                >
                  <Star
                    className={active ? "h-5 w-5 fill-current" : "h-5 w-5"}
                  />
                </button>
              );
            })}
            {rating !== null ? (
              <button
                type="button"
                onClick={() => setRating(null)}
                className="ml-1 text-[11px] font-bold uppercase tracking-wider text-ink-soft underline-offset-4 hover:underline"
              >
                Clear
              </button>
            ) : (
              <span className="ml-1 text-xs text-ink-soft">Optional</span>
            )}
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className="label-royal" htmlFor="fb-message">
            Your Message *
          </label>
          <textarea
            id="fb-message"
            required
            minLength={10}
            rows={5}
            className="input-royal resize-y"
            placeholder="Tell us about the food, service, event experience or anything you would like us to improve..."
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </div>

        <div className="sm:col-span-2">
          <span className="label-royal">Attach Photos Or Files</span>
          <div
            onDragOver={(event) => {
              event.preventDefault();
              if (!submitting) setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={
              dragActive
                ? "rounded-3xl border-2 border-dashed border-gold bg-gold/10 p-6 text-center transition"
                : "rounded-3xl border-2 border-dashed border-gold/40 bg-cream p-6 text-center transition hover:border-gold/70"
            }
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
              onChange={(event) => {
                addFiles(Array.from(event.target.files || []));
                if (inputRef.current) inputRef.current.value = "";
              }}
            />
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-cream-light text-maroon">
              <Upload className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-semibold text-maroon">
              Drag &amp; drop files here, or{" "}
              <button
                type="button"
                className="text-gold-dark underline underline-offset-4"
                onClick={() => inputRef.current?.click()}
                disabled={submitting}
              >
                browse
              </button>
            </p>
            <p className="mt-1 text-xs text-ink-soft">
              Up to {MAX_FILES} files · Images, PDF, Word, Excel, PowerPoint or
              TXT · Max 25MB each
            </p>
          </div>

          {files.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {files.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-gold/25 bg-cream-light px-4 py-2.5 text-sm"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    {item.status === "uploading" ? (
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-gold-dark" />
                    ) : item.status === "uploaded" ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-green-700" />
                    ) : item.status === "error" ? (
                      <AlertCircle className="h-4 w-4 shrink-0 text-red-700" />
                    ) : (
                      <FileText className="h-4 w-4 shrink-0 text-gold-dark" />
                    )}
                    <span className="truncate font-semibold text-ink">
                      {item.file.name}
                    </span>
                    <span className="shrink-0 text-xs text-ink-soft">
                      {formatBytes(item.file.size)}
                    </span>
                    {item.status === "error" && item.error ? (
                      <span className="shrink-0 truncate text-xs text-red-700">
                        {item.error}
                      </span>
                    ) : null}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${item.file.name}`}
                    onClick={() => removeFile(item.id)}
                    disabled={submitting}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-red-200 text-red-700 transition hover:bg-red-50 disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="hidden" aria-hidden="true">
          <label htmlFor="fb-website">Website</label>
          <input
            id="fb-website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </div>
      </div>

      {submitting ? (
        <div className="mt-5 rounded-2xl border border-gold/30 bg-cream p-4">
          <div className="flex items-center justify-between gap-3 text-xs font-semibold text-maroon">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              {statusText || "Submitting..."}
            </span>
            <span>{progress}%</span>
          </div>
          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-gold/20">
            <div
              className="h-full rounded-full bg-gold-gradient transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="btn-gold mt-6 w-full !py-4"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {statusText || "Sending Feedback..."}
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Submit Feedback
          </>
        )}
      </button>
      <p className="mt-3 text-center text-xs text-ink-soft">
        <Paperclip className="mr-1 inline h-3 w-3" />
        Attachments are uploaded securely to Cloudinary · We usually reply within
        24–48 hours.
      </p>
    </form>
  );
}
