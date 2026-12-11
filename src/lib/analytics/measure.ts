import { services } from "@/config/navigation";
export type Action =
  | "quote_start"
  | "quote_submit"
  | "generate_lead"
  | "contact_click"
  | "whatsapp_click";
type View = "page_view" | "service_view" | "portfolio_view";
type EventName = Action | View;
type Kind = "contact" | "quote";
export const preferenceKey = "beyondbravion:analytics:v1";
const receiptsKey = "beyondbravion:measured-leads:v1";
const staticPaths = new Set([
  "/",
  "/about",
  "/services",
  "/portfolio",
  "/blog",
  "/contact",
  "/get-a-quote",
]);
export function reportingPath(path: string) {
  if (staticPaths.has(path) || services.some((s) => s.href === path))
    return path;
  if (/^\/portfolio\/category\/[a-z0-9-]+$/.test(path))
    return "/portfolio/category";
  if (/^\/portfolio\/[a-z0-9-]+$/.test(path)) return "/portfolio/project";
  if (/^\/blog\/[a-z0-9-]+$/.test(path)) return "/blog/article";
  return null;
}
export function choice() {
  try {
    const preference = localStorage.getItem(preferenceKey);
    return preference === "granted" || preference === "denied"
      ? preference
      : null;
  } catch {
    return null;
  }
}
type TagWindow = Window & {
  dataLayer?: IArguments[];
  gtag?: (...args: unknown[]) => void;
};
let frame: HTMLIFrameElement | null = null,
  tagWindow: TagWindow | null = null;
let queue: Array<() => void> = [],
  activeId = "",
  currentPath = "",
  lastDocumentPath = "";
const seen = new Set<string>();
function send(name: EventName, kind?: Kind) {
  if (!frame || !currentPath) return;
  const path = currentPath;
  const emit = () =>
    tagWindow?.gtag?.("event", name, {
      page_location: location.origin + path,
      page_title: path,
      page_referrer: "",
      ...(kind ? { inquiry_type: kind } : {}),
    });
  if (tagWindow) emit();
  else queue.push(emit);
}
export function stopMeasurement(clearCookies = false) {
  if (tagWindow && activeId)
    Reflect.set(tagWindow, "ga-disable-" + activeId, true);
  frame?.remove();
  frame = null;
  tagWindow = null;
  queue = [];
  currentPath = "";
  lastDocumentPath = "";
  activeId = "";
  if (!clearCookies) return;
  seen.clear();
  try {
    sessionStorage.removeItem(receiptsKey);
  } catch {
    /* Storage may be blocked. */
  }
  for (const part of document.cookie.split(";")) {
    const name = part.split("=")[0]?.trim();
    if (name && /^bb_ga(?:_|$)/.test(name))
      document.cookie = name + "=; Max-Age=0; Path=/; SameSite=Lax";
  }
}
export function measurePage(id: string, path: string) {
  const safe = reportingPath(path);
  if (!safe) {
    stopMeasurement();
    return;
  }
  if (!frame) {
    activeId = id;
    const element = document.createElement("iframe");
    frame = element;
    element.hidden = true;
    element.title = "Site analytics";
    element.referrerPolicy = "no-referrer";
    element.src = "/analytics/frame";
    element.onload = () => {
      if (frame !== element) return;
      const target = element.contentWindow as TagWindow | null;
      if (
        !target ||
        !element.contentDocument ||
        target.location.pathname !== "/analytics/frame"
      )
        return;
      target.dataLayer = [];
      // Google's queue consumes the arguments object in the dedicated document.
      target.gtag = function () {
        // eslint-disable-next-line prefer-rest-params -- gtag consumes an Arguments object.
        target.dataLayer!.push(arguments);
      };
      tagWindow = target;
      target.gtag("consent", "default", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
      target.gtag("js", new Date());
      target.gtag("config", id, {
        send_page_view: false,
        page_location: location.origin + safe,
        page_title: safe,
        page_referrer: "",
        cookie_domain: "none",
        cookie_prefix: "bb",
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
      const script = element.contentDocument.createElement("script");
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
      element.contentDocument.head.appendChild(script);
      for (const emit of queue) emit();
      queue = [];
    };
    document.body.appendChild(element);
  }
  if (lastDocumentPath === path) return;
  lastDocumentPath = path;
  // Only the reporting path enters GA. Published client/project slugs stay in the page.
  currentPath = safe;
  send("page_view");
  if (path.startsWith("/services/")) send("service_view");
  if (path === "/portfolio" || path.startsWith("/portfolio/"))
    send("portfolio_view");
}
export function measureAction(action: Action) {
  send(action);
}
export function acceptedLead(kind: Kind, id: string) {
  if (!frame || seen.has(id)) return;
  try {
    const previous: unknown = JSON.parse(
      sessionStorage.getItem(receiptsKey) ?? "[]",
    );
    if (Array.isArray(previous)) {
      if (previous.includes(id)) return;
      sessionStorage.setItem(
        receiptsKey,
        JSON.stringify([...previous.slice(-99), id]),
      );
    }
  } catch {
    /* In-memory deduplication still covers this page. */
  }
  seen.add(id);
  send("generate_lead", kind);
  if (kind === "quote") send("quote_submit", kind);
}
