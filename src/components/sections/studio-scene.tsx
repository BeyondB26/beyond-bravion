"use client";

import { SiteLink } from "@/components/shared/site-link";
import { alignPins, layerPins, projectPin } from "./layer-pins";
import Image from "next/image";
import { ArrowDown, Layers3, Orbit } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import type { createSculpture } from "./sculpture";

type Sculpture = ReturnType<typeof createSculpture>;
const clamp = (value: number) => Math.max(0, Math.min(value, 1));

export function StudioScene({
  children,
  services,
}: {
  children: ReactNode;
  services: ReadonlyArray<{ href: string; label: string }>;
}) {
  const layers = layerPins.flatMap((layer, index) => {
    const service = services[index];
    return service ? [{ ...service, layer }] : [];
  });
  const track = useRef<HTMLElement>(null);
  useEffect(() => {
    const section = track.current!;
    const stage = section.querySelector<HTMLElement>(".scene-stage")!;
    const model = section.querySelector<HTMLElement>(".hero-art")!;
    const lines = model.querySelectorAll<SVGLineElement>(
      ".scene-services line",
    );
    const canvas = section.querySelector("canvas")!;
    const button = section.querySelector("button")!;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let sculpture: Sculpture;
    let disposed = false,
      loading = false;
    let frame = 0,
      progress = 0,
      target = 0,
      x = 0,
      y = 0,
      px = 0,
      py = 0;
    let width = 0;
    let manual: number | undefined;
    let size = 0,
      range = 0;

    // The server poster is the exact first frame. Do no GPU work until
    // someone interacts, and keep both stills usable without WebGL.
    function loadScene() {
      if (loading || !motion.matches || disposed) return;
      loading = true;
      import("./sculpture")
        .then(({ createSculpture }) => {
          if (disposed || !motion.matches) {
            loading = false;
            return;
          }
          sculpture = createSculpture(canvas);
          queue();
        })
        .catch(() => {
          /* Keep the illustrated controls available. */
        });
    }

    function paint() {
      frame = 0;
      if (document.hidden) return;
      const animate = motion.matches;
      // Skip rendering while the scene is outside the viewport.
      if (animate && window.scrollY > range + size) return;
      const ease = (value: number, goal: number) =>
        !animate || Math.abs(value - goal) < 0.001
          ? goal
          : value + (goal - value) * 0.18;
      progress = ease(progress, target);
      x = ease(x, px);
      y = ease(y, py);
      stage.style.setProperty("--travel", String(progress));
      const open = progress >= 0.5;
      if (button.getAttribute("aria-pressed") !== String(open))
        button.setAttribute("aria-pressed", String(open));
      stage.toggleAttribute("data-open", open);
      if (animate && sculpture) {
        sculpture.draw(progress, x, y, width);
        canvas.dataset.ready = "";
        if (open) alignPins(lines, progress, x, y);
      } else {
        delete canvas.dataset.ready;
        if (open) alignPins(lines);
      }
      if (progress !== target || x !== px || y !== py) queue();
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function sync() {
      if (!motion.matches) return;
      const top = window.scrollY;
      if (manual !== undefined && (top === 0 || top > size)) manual = undefined;
      const next = manual ?? clamp(top / (range || Math.max(1, size * 0.43)));
      if (target === next) {
        if (progress !== target && top <= size + range) queue();
        return;
      }
      target = next;
      if (next > 0 && top < size + range) loadScene();
      queue();
    }
    function resize() {
      width = Math.min(
        1152,
        Math.round(model.clientWidth * Math.min(2, devicePixelRatio)),
      );
      size = stage.offsetHeight;
      range = section.offsetHeight - size;
      manual = undefined;
      target = 0;
      if (!motion.matches) px = py = 0;
      sync();
      queue();
    }
    function toggle() {
      const goal = target >= 0.5 ? 0 : 1;

      if (motion.matches && range > 0) {
        window.scrollTo({ top: goal * range, behavior: "smooth" });
        return;
      }
      manual = goal;
      target = goal;
      loadScene();
      queue();
    }
    function move(event: PointerEvent) {
      if (!motion.matches || event.pointerType === "touch") return;
      const rect = model.getBoundingClientRect();
      px = 2 * clamp((event.clientX - rect.left) / rect.width) - 1;
      py = 2 * clamp((event.clientY - rect.top) / rect.height) - 1;
      loadScene();
      queue();
    }
    function leave() {
      px = py = 0;
      queue();
    }
    function lost(event: Event) {
      event.preventDefault();
      sculpture = undefined;
      alignPins(lines);
      delete canvas.dataset.ready;
    }
    function restored() {
      loading = false;
      loadScene();
    }
    button.hidden = false;
    resize();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", resize);
    motion.addEventListener("change", resize);
    document.addEventListener("visibilitychange", queue);
    button.addEventListener("click", toggle);
    model.addEventListener("pointermove", move);
    model.addEventListener("pointerleave", leave);
    model.addEventListener("pointercancel", leave);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      sculpture?.dispose();
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", resize);
      motion.removeEventListener("change", resize);
      document.removeEventListener("visibilitychange", queue);
      button.removeEventListener("click", toggle);
      model.removeEventListener("pointermove", move);
      model.removeEventListener("pointerleave", leave);
      model.removeEventListener("pointercancel", leave);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    };
  }, []);
  return (
    <section ref={track} className="scene-track" aria-labelledby="home-title">
      <div className="scene-stage">
        <div className="scene-horizon" aria-hidden="true">
          <span>Beyond</span>
        </div>
        <div className="scene-floor" aria-hidden="true" />
        <div className="scene-speck" aria-hidden="true" />
        <div className="scene-grid bb-container">
          {children}
          <div className="hero-art scene-model">
            <div className="hero-glass" aria-hidden="true">
              <canvas width={1} height={1} />
              <Image
                alt=""
                src="/home/studio-orb.webp"
                width={1080}
                height={1080}
                unoptimized
                preload
              />
              <Image
                alt=""
                src="/home/studio-open.webp"
                width={1080}
                height={1080}
                unoptimized
                loading="lazy"
              />
            </div>
            {services.length > 0 && (
              <nav
                aria-label="Exploded view services"
                id="scene-services"
                className="scene-services"
              >
                <svg aria-hidden="true" viewBox="0 0 100 100" focusable="false">
                  <defs>
                    <marker
                      id="layer-pin"
                      markerWidth="2.7"
                      markerHeight="2.7"
                      refX="1.35"
                      refY="1.35"
                      markerUnits="userSpaceOnUse"
                    >
                      <circle
                        cx="1.35"
                        cy="1.35"
                        r="1.05"
                        fill="#ffdd83"
                        stroke="#350064"
                        strokeWidth=".32"
                      />
                    </marker>
                  </defs>
                  {layers.map(({ href, layer }, index) => {
                    const pin = projectPin(layer);
                    return (
                      <line
                        key={href}
                        x1={index < 2 ? 37 : 63}
                        y1={layer.row}
                        x2={pin.x}
                        y2={pin.y}
                        markerEnd="url(#layer-pin)"
                        vectorEffect="non-scaling-stroke"
                      />
                    );
                  })}
                </svg>
                {layers.map(({ href, label, layer }, index) => (
                  <SiteLink
                    key={href}
                    className="scene-service bb-focus"
                    href={href}
                    style={{ top: layer.row + "%" }}
                  >
                    <span aria-hidden="true">0{index + 1}</span>
                    {label}
                  </SiteLink>
                ))}
              </nav>
            )}
          </div>
        </div>
        <div className="scene-bar bb-container">
          <span className="scene-scroll">
            <ArrowDown aria-hidden size={17} />
            Scroll to explore
          </span>
          <span aria-hidden="true" className="scene-line" />
          <button
            type="button"
            hidden
            className="scene-switch bb-focus"
            aria-pressed="false"
            aria-controls={services.length ? "scene-services" : undefined}
          >
            <span>
              <Layers3 aria-hidden size={18} />
              Exploded view
            </span>
            <span>
              <Orbit aria-hidden size={18} />
              Reassemble
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
