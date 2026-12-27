"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function PortalEffects() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const cleanups: Array<() => void> = [];

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.08 });
      tl.from("[data-p-emblem]", {
        autoAlpha: 0,
        scale: 0.4,
        rotate: -25,
        duration: 0.9,
        ease: "back.out(1.6)",
      })
        .from(
          "[data-p-eyebrow]",
          { autoAlpha: 0, y: 16, duration: 0.55 },
          "-=0.45"
        )
        .from(
          "[data-p-title]",
          { autoAlpha: 0, y: 40, duration: 0.9 },
          "-=0.35"
        )
        .from(
          "[data-p-sub]",
          { autoAlpha: 0, y: 22, duration: 0.75 },
          "-=0.55"
        )
        .from(
          "[data-p-pill]",
          { autoAlpha: 0, y: 14, stagger: 0.08, duration: 0.5 },
          "-=0.4"
        );

      gsap.utils
        .toArray<HTMLElement>("[data-portal-reveal]")
        .forEach((el) => {
          gsap.fromTo(
            el,
            { autoAlpha: 0, y: 32 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.9,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            }
          );
        });

      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        document.querySelectorAll<HTMLElement>(".btn-gold").forEach((button) => {
          const xTo = gsap.quickTo(button, "x", {
            duration: 0.45,
            ease: "power3.out",
          });
          const yTo = gsap.quickTo(button, "y", {
            duration: 0.45,
            ease: "power3.out",
          });
          const onMove = (event: MouseEvent) => {
            if ((button as HTMLButtonElement).disabled) return;
            const rect = button.getBoundingClientRect();
            xTo(
              gsap.utils.clamp(
                -8,
                8,
                (event.clientX - (rect.left + rect.width / 2)) * 0.2
              )
            );
            yTo(
              gsap.utils.clamp(
                -5,
                5,
                (event.clientY - (rect.top + rect.height / 2)) * 0.25
              )
            );
          };
          const onLeave = () => {
            xTo(0);
            yTo(0);
          };
          button.addEventListener("mousemove", onMove);
          button.addEventListener("mouseleave", onLeave);
          cleanups.push(() => {
            button.removeEventListener("mousemove", onMove);
            button.removeEventListener("mouseleave", onLeave);
            gsap.killTweensOf(button);
          });
        });
      }
    });

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 300);

    return () => {
      window.clearTimeout(refreshTimer);
      cleanups.forEach((cleanup) => cleanup());
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  return null;
}
