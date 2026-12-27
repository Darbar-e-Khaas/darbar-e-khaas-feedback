import {
  Clock,
  Lock,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Upload,
} from "lucide-react";
import { Emblem } from "@/components/Emblem";
import { FeedbackForm } from "@/components/FeedbackForm";
import { Ornament } from "@/components/Ornament";
import { PortalEffects } from "@/components/PortalEffects";

export default function FeedbackPortalPage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-cream">
      <PortalEffects />

      <header className="sticky top-0 z-40 border-b border-gold/20 bg-maroon-deeper/95 text-cream backdrop-blur-xl">
        <div className="shell flex h-20 items-center justify-between gap-4">
          <a href="/" className="group flex items-center gap-3">
            <Emblem className="h-12 w-12 shrink-0 text-gold-light transition-transform duration-500 group-hover:rotate-6 group-hover:scale-105" />
            <span className="leading-tight">
              <span className="block whitespace-nowrap font-display text-base font-bold tracking-[0.06em] text-cream-light sm:text-xl">
                DARBAR-E-KHAAS
              </span>
              <span className="text-[8px] font-semibold uppercase tracking-[0.22em] text-gold-light sm:text-[9px] sm:tracking-[0.24em]">
                Feedback Portal
              </span>
            </span>
          </a>
          <a
            href="https://darbarekhaas.app"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline-gold !px-4 !py-2.5 !text-[10px] sm:!px-5 sm:!text-[11px]"
          >
            Visit Website
          </a>
        </div>
      </header>

      <main>
        <section
          data-portal-hero
          className="relative overflow-hidden rounded-b-[2.5rem] bg-maroon-deeper text-cream sm:rounded-b-[3rem]"
        >
          <div className="royal-pattern absolute inset-0 opacity-60" />
          <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 animate-pulse-soft rounded-full border border-gold/15" />
          <div className="pointer-events-none absolute -right-20 top-1/3 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />
          <div className="pointer-events-none absolute left-1/4 top-10 h-2 w-2 rounded-full bg-gold-light/70 shadow-[0_0_18px_6px_rgba(230,201,111,0.35)]" />

          <div className="shell relative z-10 py-16 text-center sm:py-20">
            <div data-p-emblem className="inline-block">
              <Emblem className="mx-auto h-16 w-16 text-gold-light drop-shadow-[0_0_18px_rgba(201,162,39,0.35)]" />
            </div>
            <p data-p-eyebrow className="eyebrow mt-5 text-gold-light">
              We Value Your Voice
            </p>
            <h1
              data-p-title
              className="mx-auto mt-3 max-w-3xl font-display text-4xl font-semibold leading-tight tracking-wide text-cream-light sm:text-5xl"
            >
              Share Your Experience With{" "}
              <span className="gold-text">Darbar-E-Khaas</span>
            </h1>
            <p
              data-p-sub
              className="mx-auto mt-5 max-w-2xl font-serif text-lg leading-relaxed text-cream/75 sm:text-xl"
            >
              Your feedback helps us perfect every plate and every celebration.
              Tell us what you loved, what we can improve, and attach photos or
              files if helpful.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
              {[
                { icon: Clock, label: "Reply within 24–48 hours" },
                { icon: Upload, label: "Attach photos & documents" },
                { icon: Lock, label: "Private & confidential" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <span
                    key={item.label}
                    data-p-pill
                    className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-gold-pale"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </span>
                );
              })}
            </div>

            <div className="mt-8 flex justify-center">
              <Ornament />
            </div>
          </div>
        </section>

        <section className="py-14 sm:py-20">
          <div className="shell grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10">
            <div data-portal-reveal className="space-y-6">
              <div className="card-royal p-6 sm:p-7">
                <p className="eyebrow">Your Feedback Matters</p>
                <h2 className="mt-2 font-display text-2xl font-semibold tracking-wide text-maroon">
                  Help Us Keep The Royal Standard
                </h2>
                <span className="mt-3 block h-0.5 w-12 bg-gold" />
                <ul className="mt-5 space-y-4 text-sm text-ink">
                  {[
                    {
                      icon: Star,
                      title: "Every message is read",
                      text: "Our team personally reviews all feedback about food, service and events.",
                    },
                    {
                      icon: Upload,
                      title: "Photos & files welcome",
                      text: "Attach images, PDFs or documents to help us understand your experience.",
                    },
                    {
                      icon: Sparkles,
                      title: "We act on it",
                      text: "Your suggestions shape our menus, live stations and guest service.",
                    },
                    {
                      icon: ShieldCheck,
                      title: "Stays between us",
                      text: "Your details are only used by Darbar-E-Khaas to follow up with you.",
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.title} className="flex gap-3.5">
                        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-cream text-maroon">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span>
                          <span className="block font-semibold text-maroon">
                            {item.title}
                          </span>
                          <span className="mt-0.5 block text-ink-soft">
                            {item.text}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="relative overflow-hidden rounded-3xl bg-maroon p-6 text-cream shadow-royal sm:p-7">
                <div className="royal-pattern absolute inset-0 opacity-50" />
                <div className="relative z-10">
                  <p className="eyebrow text-gold-light">
                    Need A Quick Reply?
                  </p>
                  <h3 className="mt-2 font-display text-xl font-semibold tracking-wide text-cream-light">
                    Talk To Our Team
                  </h3>
                  <p className="mt-2 font-serif text-lg text-cream/75">
                    For bookings or urgent feedback, reach us directly.
                  </p>
                  <div className="mt-5 space-y-3 text-sm">
                    <a
                      href="tel:+923322169408"
                      className="flex items-center gap-2.5 transition hover:text-gold-light"
                    >
                      <Phone className="h-4 w-4 text-gold-light" />
                      0332 2169408
                    </a>
                    <a
                      href="https://wa.me/923322169408"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 transition hover:text-gold-light"
                    >
                      <MessageCircle className="h-4 w-4 text-gold-light" />
                      WhatsApp Us
                    </a>
                    <a
                      href="mailto:bookings@darbarekhaas.pk"
                      className="flex items-center gap-2.5 break-all transition hover:text-gold-light"
                    >
                      <Mail className="h-4 w-4 text-gold-light" />
                      bookings@darbarekhaas.pk
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div data-portal-reveal>
              <FeedbackForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="relative overflow-hidden rounded-t-[2.5rem] border-t border-gold/20 bg-maroon-deeper text-cream sm:rounded-t-[3rem]">
        <div className="royal-pattern absolute inset-0 opacity-50" />
        <div className="shell relative z-10 flex flex-col items-center justify-between gap-4 py-10 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-3">
            <Emblem className="h-11 w-11 text-gold-light" />
            <div>
              <p className="font-display text-base font-bold tracking-[0.08em] text-cream-light">
                DARBAR-E-KHAAS
              </p>
              <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-gold-light">
                Premium Catering &amp; Luxury Events
              </p>
            </div>
          </div>
          <p className="gold-text font-display text-xs font-bold uppercase tracking-[0.22em]">
            Taste That Makes Memories
          </p>
        </div>
      </footer>
    </div>
  );
}
