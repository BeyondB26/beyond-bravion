"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  choice,
  measurePage,
  measureAction,
  preferenceKey,
  stopMeasurement,
} from "./measure";
export function Consent({ id }: { id: string }) {
  const path = usePathname();
  const [preference, setPreference] = useState<"granted" | "denied" | null>(
    null,
  );
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    const sync = () => {
      const value = choice();
      setPreference(value);
      if (value !== "granted") stopMeasurement(true);
    };
    sync();
    const changed = (e: StorageEvent) => {
      if (e.key === preferenceKey || e.key === null) sync();
    };
    window.addEventListener("storage", changed);
    return () => {
      window.removeEventListener("storage", changed);
      stopMeasurement();
    };
  }, []);
  useEffect(() => {
    if (preference !== "granted") return;
    const marker = document.querySelector<HTMLScriptElement>(
      "script[data-public-page]",
    );
    if (marker?.dataset.publicPage !== path) {
      stopMeasurement();
      return;
    }
    measurePage(id, path);
    const click = (event: MouseEvent) => {
      const link =
        event.target instanceof Element ? event.target.closest("a") : null;
      if (!link) return;
      if (link.hasAttribute("data-whatsapp")) measureAction("whatsapp_click");
      else if (
        link.protocol === "mailto:" ||
        link.protocol === "tel:" ||
        (link.origin === location.origin && link.pathname === "/contact")
      )
        measureAction("contact_click");
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, [id, path, preference]);
  function choose(value: "granted" | "denied") {
    if (value === "denied") stopMeasurement(true);
    try {
      localStorage.setItem(preferenceKey, value);
    } catch {
      /* Use the choice for this document. */
    }
    setPreference(value);
    setEditing(false);
  }
  return (
    <aside
      className="bg-surface px-6 py-4 text-foreground"
      aria-label="Analytics preferences"
    >
      {preference && !editing ? (
        <button
          type="button"
          className="bb-focus underline"
          onClick={() => setEditing(true)}
        >
          Analytics preferences
        </button>
      ) : (
        <>
          <p>
            Allow optional analytics to help BeyondBravion understand which
            pages and services visitors use?
          </p>
          <div className="mt-2 flex flex-wrap gap-4">
            {(["granted", "denied"] as const).map((p) => (
              <button
                key={p}
                className="bb-focus rounded border px-4 py-2"
                type="button"
                onClick={() => choose(p)}
              >
                {p === "granted" ? "Allow analytics" : "Decline analytics"}
              </button>
            ))}
          </div>
        </>
      )}
    </aside>
  );
}
