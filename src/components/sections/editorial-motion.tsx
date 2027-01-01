"use client";

import { useEffect, useRef } from "react";

export function EditorialMotion() {
  const anchor = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = anchor.current?.parentElement;
    if (!root) return;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const art = root.querySelector<HTMLElement>(".hero-art");
    // Observe the outer section once when headings or cards are nested.
    const targets = [
      "[data-arrival]",
      ".home-heading",
      ".studio-layout > .studio-visual",
      ".portfolio-section-head",
      ".document-links",
      ".journal-related header",
      ".case-gallery > *",
      ".case-body aside",
      ".contact-layout",
      ".journal-prose > :is(h2,figure,blockquote)",
      ".case-cover",
      ".journal-cover",
      ".legal-text section",
      ".journal-index-head",
    ].join(",");
    const sections = Array.from(
      root.querySelectorAll<HTMLElement>(targets),
    ).filter((section) => !section.parentElement?.closest(targets));
    let observer: IntersectionObserver | undefined;
    let frame: number | undefined;
    let clientX = 0,
      clientY = 0;

    function resetArt() {
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = undefined;
      art?.style.removeProperty("--art-x");
      art?.style.removeProperty("--art-y");
    }
    function paint() {
      frame = undefined;
      if (!art) return;
      const rect = art.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      art.style.setProperty(
        "--art-x",
        `${((clientX - rect.left) / rect.width - 0.5) * 16}px`,
      );
      art.style.setProperty(
        "--art-y",
        `${((clientY - rect.top) / rect.height - 0.5) * 12}px`,
      );
    }
    function tilt(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      clientX = event.clientX;
      clientY = event.clientY;
      if (frame === undefined) frame = requestAnimationFrame(paint);
    }
    function release() {
      observer?.disconnect();
      art?.removeEventListener("pointermove", tilt);
      art?.removeEventListener("pointerleave", resetArt);
      art?.removeEventListener("pointercancel", resetArt);
      resetArt();
    }
    function configure() {
      release();
      if (!motion.matches || document.hidden) return;
      if (pointer.matches) {
        art?.addEventListener("pointermove", tilt, { passive: true });
        art?.addEventListener("pointerleave", resetArt);
        art?.addEventListener("pointercancel", resetArt);
      }
      if (!("IntersectionObserver" in window)) return;
      observer = new IntersectionObserver(
        (entries, current) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            // Avoid replaying entrances near the top on reload or history restore.
            if (entry.boundingClientRect.top > window.innerHeight * 0.55)
              entry.target.classList.add("enter-section");
            entry.target.classList.add("home-in-view");
            current.unobserve(entry.target);
          }
        },
        { threshold: 0.12 },
      );
      for (const section of sections)
        if (!section.classList.contains("home-in-view"))
          observer.observe(section);
    }
    configure();
    motion.addEventListener("change", configure);
    pointer.addEventListener("change", configure);
    document.addEventListener("visibilitychange", configure);
    return () => {
      motion.removeEventListener("change", configure);
      pointer.removeEventListener("change", configure);
      document.removeEventListener("visibilitychange", configure);
      release();
    };
  }, []);
  return <span hidden ref={anchor} />;
}
