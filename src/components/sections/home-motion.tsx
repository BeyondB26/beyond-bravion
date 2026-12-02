"use client";

import { useEffect, useRef } from "react";

// Text and artwork render on the server. This island only enhances their movement.
export function HomeMotion() {
  const anchor = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const home = anchor.current?.parentElement;
    if (!home) return;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const art = home.querySelector<HTMLElement>(".hero-art");
    const sections = home.querySelectorAll<HTMLElement>(
      ".home-section-intro, .service-entry, .studio-copy, .home-process li, .home-faq, .contact-layout",
    );
    let observer: IntersectionObserver | undefined;

    function resetArt() {
      art?.style.removeProperty("--art-x");
      art?.style.removeProperty("--art-y");
    }
    function tilt(event: PointerEvent) {
      if (
        !art ||
        !motion.matches ||
        !pointer.matches ||
        event.pointerType === "touch"
      )
        return;
      const box = art.getBoundingClientRect();
      art.style.setProperty(
        "--art-x",
        `${((event.clientX - box.left) / box.width - 0.5) * 16}px`,
      );
      art.style.setProperty(
        "--art-y",
        `${((event.clientY - box.top) / box.height - 0.5) * 12}px`,
      );
    }
    function configure() {
      observer?.disconnect();
      resetArt();
      if (!motion.matches || !("IntersectionObserver" in window)) return;
      observer = new IntersectionObserver(
        (entries, current) => {
          entries.forEach(({ target, isIntersecting }) => {
            if (!isIntersecting) return;
            target.classList.add("home-in-view");
            current.unobserve(target);
          });
        },
        { threshold: 0.12 },
      );
      sections.forEach((section) => observer?.observe(section));
    }
    configure();
    motion.addEventListener("change", configure);
    art?.addEventListener("pointermove", tilt);
    art?.addEventListener("pointerleave", resetArt);
    return () => {
      observer?.disconnect();
      motion.removeEventListener("change", configure);
      art?.removeEventListener("pointermove", tilt);
      art?.removeEventListener("pointerleave", resetArt);
      resetArt();
    };
  }, []);
  return <span hidden ref={anchor} />;
}
