"use client";
import { useEffect, useRef, useState } from "react";
import type { InquiryKind } from "./schema";

type Widget = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Widget;
  }
}
let loader: Promise<Widget> | undefined;
function loadWidget() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (loader) return loader;
  loader = new Promise<Widget>((resolve, reject) => {
    const script = document.createElement("script");
    const fail = () => {
      window.clearTimeout(deadline);
      script.onload = null;
      script.onerror = null;
      script.remove();
      loader = undefined;
      reject(new Error("Verification unavailable"));
    };
    const deadline = window.setTimeout(fail, 15000);
    script.src =
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = () => {
      window.clearTimeout(deadline);
      if (window.turnstile) resolve(window.turnstile);
      else fail();
    };
    script.onerror = fail;
    document.head.appendChild(script);
  });
  return loader;
}
export function Challenge({
  kind,
  onToken,
}: {
  kind: InquiryKind;
  onToken: (token: string) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState("Loading verification…");
  const [attempt, setAttempt] = useState(0);
  const [canRetry, setCanRetry] = useState(false);
  useEffect(() => {
    let active = true,
      id: string | undefined,
      widget: Widget | undefined;
    const controller = new AbortController();
    const retry = () => {
      if (active) {
        onToken("");
        setMessage("Verification could not finish. Try loading it again.");
        setCanRetry(true);
      }
    };
    async function setup() {
      const response = await fetch("/api/inquiries/config", {
        cache: "no-store",
        signal: AbortSignal.any([
          controller.signal,
          AbortSignal.timeout(10000),
        ]),
      });
      if (!response.ok) throw new Error();
      const { siteKey } = await response.json();
      if (!active) return;
      if (!siteKey) {
        setMessage("Online sending is currently unavailable.");
        return;
      }
      widget = await loadWidget();
      if (!active || !container.current) return;
      setMessage("");
      id = widget.render(container.current, {
        sitekey: siteKey,
        action: kind,
        theme: "light",
        size: container.current.clientWidth < 300 ? "compact" : "flexible",
        callback: (token: string) => {
          if (active) {
            onToken(token);
            setMessage("");
            setCanRetry(false);
          }
        },
        "expired-callback": () => {
          if (active) {
            onToken("");
            setMessage("Verification expired. Please verify again.");
          }
        },
        "error-callback": () => {
          retry();
          return true;
        },
      });
    }
    setup().catch(retry);
    return () => {
      active = false;
      controller.abort();
      if (id !== undefined) widget?.remove(id);
      onToken("");
    };
  }, [kind, onToken, attempt]);
  return (
    <div className="lead-challenge">
      <div ref={container} />
      <p role="status">{message}</p>
      {canRetry && (
        <button
          className="bb-focus lead-back"
          type="button"
          onClick={() => {
            setCanRetry(false);
            setMessage("Loading verification…");
            setAttempt((n) => n + 1);
          }}
        >
          Reload verification
        </button>
      )}
    </div>
  );
}
