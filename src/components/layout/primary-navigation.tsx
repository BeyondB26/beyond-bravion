"use client";

import { SiteLink } from "@/components/shared/site-link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { primaryLinks } from "@/config/navigation";

export function PrimaryNavigation({
  mobile = false,
  services,
  links = primaryLinks,
}: {
  mobile?: boolean;
  services: readonly { href: string; label: string }[];
  links?: readonly { href: string; label: string }[];
}) {
  const pathname = usePathname();
  const root = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const submenu = useRef<HTMLDetailsElement>(null);

  function closeAll() {
    if (submenu.current) submenu.current.open = false;
    if (menu.current) menu.current.open = false;
  }

  useEffect(() => {
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        closeAll();
    }
    const breakpoint = window.matchMedia("(min-width: 64rem)");
    document.addEventListener("pointerdown", dismissOutside);
    window.addEventListener("popstate", closeAll);
    breakpoint.addEventListener("change", closeAll);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      window.removeEventListener("popstate", closeAll);
      breakpoint.removeEventListener("change", closeAll);
    };
  }, []);

  function link(href: string, label: string) {
    return (
      <SiteLink
        href={href}
        className="nav-link bb-focus"
        aria-current={pathname === href ? "page" : undefined}
        onClick={closeAll}
      >
        {label}
      </SiteLink>
    );
  }

  const list = (
    <ul className="primary-links">
      {links.map(({ href, label }) => (
        <li key={href}>
          {href === "/services" ? (
            <details
              ref={submenu}
              className="service-disclosure"
              data-current={
                pathname === "/services" ||
                pathname.startsWith("/services/") ||
                undefined
              }
              onBlur={(event) => {
                if (
                  event.relatedTarget &&
                  !event.currentTarget.contains(event.relatedTarget)
                )
                  event.currentTarget.open = false;
              }}
            >
              <summary className="nav-link bb-focus">
                Services <ChevronDown aria-hidden size={16} />
              </summary>
              <ul className="service-links">
                <li>{link(href, "All services")}</li>
                {services.map((service) => (
                  <li key={service.href}>
                    {link(service.href, service.label)}
                  </li>
                ))}
              </ul>
            </details>
          ) : (
            link(href, label)
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <nav
      aria-label="Primary"
      ref={root}
      className={mobile ? "mobile-nav" : "desktop-nav"}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          closeAll();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        const open = submenu.current?.open ? submenu.current : menu.current;
        if (open?.open) {
          event.preventDefault();
          open.open = false;
          open.querySelector("summary")?.focus();
        }
      }}
    >
      {mobile ? (
        <details
          ref={menu}
          className="mobile-disclosure"
          onToggle={(event) => {
            if (!event.currentTarget.open && submenu.current)
              submenu.current.open = false;
          }}
        >
          <summary
            className="menu-trigger bb-focus"
            aria-label="Navigation menu"
          >
            <Menu className="menu-open-icon" aria-hidden size={22} />
            <X className="menu-close-icon" aria-hidden size={22} />
          </summary>
          {list}
        </details>
      ) : (
        list
      )}
    </nav>
  );
}
