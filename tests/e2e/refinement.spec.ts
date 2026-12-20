import { expect, test } from "@playwright/test";
import { services } from "../../src/config/navigation";

test("public layouts keep navigation and the main content within the five design widths", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const paths = [
    "/",
    "/services",
    ...services.map((s) => s.href),
    "/portfolio",
    "/portfolio/category/business-websites",
    "/about",
    "/blog",
    "/blog/archive/results?q=brand",
    "/contact",
    "/get-a-quote",
    "/privacy-policy",
    "/terms-and-conditions",
  ];
  for (const path of paths) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 810 });
      const bounds = await page.evaluate(() => {
        const quote = document
          .querySelector(".quote-link")!
          .getBoundingClientRect();
        const heading = document
          .querySelector("main h1")!
          .getBoundingClientRect();
        return {
          width: document.documentElement.scrollWidth,
          quoteLeft: quote.left,
          quoteRight: quote.right,
          headingRight: heading.right,
        };
      });
      expect(bounds.width, path + " at " + width).toBeLessThanOrEqual(width);
      expect(bounds.quoteLeft).toBeGreaterThanOrEqual(0);
      expect(bounds.quoteRight).toBeLessThanOrEqual(width + 1);
      expect(bounds.headingRight).toBeLessThanOrEqual(width + 1);
    }
  }
});
test("the tablet service hero places the artwork beside the brief and delivers an appropriate image", async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 850 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/services/branding");
  const copy = await page.locator(".hero-copy").boundingBox(),
    art = await page.locator(".hero-art").boundingBox();
  expect(art!.x).toBeGreaterThanOrEqual(copy!.x + copy!.width);
  const image = await page
    .locator(".hero-art img")
    .evaluate(async (el: HTMLImageElement) => {
      await el.decode();
      return {
        width: el.clientWidth,
        candidate: Number(new URL(el.currentSrc).searchParams.get("w")),
        dpr: devicePixelRatio,
      };
    });
  expect(image.candidate).toBeGreaterThanOrEqual(image.width * image.dpr);
  expect(image.candidate).toBeLessThan(image.width * image.dpr * 1.5);
  await expect(page.locator(".hero-copy .home-button")).toBeInViewport();
});
test("cancelled pointer movement clears its pending frame and reduced motion cancels the decorative rule", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const art = page.locator(".hero-art");
  const arrival = page.locator("[data-arrival]").first();
  await arrival.scrollIntoViewIfNeeded();
  await expect(arrival).toHaveClass(/home-in-view/);
  await art.scrollIntoViewIfNeeded();
  await art.dispatchEvent("pointermove", {
    pointerType: "mouse",
    clientX: 150,
    clientY: 150,
  });
  await expect
    .poll(() =>
      art.evaluate((e) => (e as HTMLElement).style.getPropertyValue("--art-x")),
    )
    .toMatch(/px$/);
  await art.evaluate((el) => {
    el.dispatchEvent(
      new PointerEvent("pointermove", {
        pointerType: "mouse",
        clientX: 42,
        clientY: 36,
      }),
    );
    el.dispatchEvent(
      new PointerEvent("pointercancel", { pointerType: "mouse" }),
    );
  });
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  expect(
    await art.evaluate((el) =>
      (el as HTMLElement).style.getPropertyValue("--art-x"),
    ),
  ).toBe("");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect
    .poll(() =>
      page
        .locator(".home-hero")
        .evaluate((el) => getComputedStyle(el, "::after").animationName),
    )
    .toBe("none");
});
test("short landscape navigation scrolls to the final link and restores keyboard focus on Escape", async ({
  page,
}) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto("/about");
  const nav = page.locator(".mobile-nav");
  const toggle = nav.locator(".menu-trigger");
  await toggle.focus();
  await page.keyboard.press("Enter");
  await nav.locator(".service-disclosure > summary").focus();
  await page.keyboard.press("Enter");
  const contact = nav.getByRole("link", { name: "Contact", exact: true });
  await contact.focus();
  await expect(contact).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(contact).toBeHidden();
});

test("long published contact details wrap within a narrow footer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/contact");
  await page
    .locator(".footer-grid > div")
    .first()
    .evaluate((el) => {
      const link = document.createElement("a");
      link.className = "footer-link bb-focus";
      link.textContent = "a".repeat(60) + "@example.test";
      link.href = "mailto:" + link.textContent;
      el.appendChild(link);
    });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});

test("200% default text size leaves the quote action, menu and content reachable on narrow screens", async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "This check changes Chromium's actual default font size through CDP.",
  );
  const session = await page.context().newCDPSession(page);
  await session.send("Page.setFontSizes", {
    fontSizes: { standard: 32, fixed: 26 },
  });
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 850 });
    for (const path of [
      "/",
      "/services",
      "/services/website-maintenance",
      "/portfolio",
      "/about",
      "/blog",
      "/contact",
      "/get-a-quote",
      "/privacy-policy",
    ]) {
      await page.goto(path);
      await expect(page.locator("html")).toHaveCSS("font-size", "32px");
      await expect(page.locator(".quote-link")).toBeInViewport({ ratio: 1 });
      await expect(page.locator(".menu-trigger")).toBeInViewport({ ratio: 1 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path,
      ).toBe(width);
    }
    const nav = page.locator(".mobile-nav");
    await nav.locator(".menu-trigger").click();
    await nav.locator(".service-disclosure > summary").click();
    const target = nav.getByRole("link", {
      name: "Website Maintenance",
      exact: true,
    });
    await target.focus();
    await expect(target).toBeInViewport({ ratio: 1 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
});

test("hero layers respect motion preferences and service cards still lift after arrival", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const badge = page.locator(".hero-expertise-badge");
  await expect(badge).toHaveCSS("animation-name", "float-in");
  const card = page.locator(".service-entry").first();
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveClass(/home-in-view/);
  await card.hover();
  await expect(card).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, -8)");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(card).toHaveCSS("transform", "none");
  await expect(badge).toHaveCSS("animation-name", "none");
  await expect(page.locator(".hero-sticker")).toHaveCSS(
    "animation-name",
    "none",
  );
});

test("the portfolio hero follows the selected category", async ({ page }) => {
  await page.goto("/portfolio/category/personal-websites");
  const art = page.locator(".hero-glass img");
  const first = page.locator(".work-cover img").first();
  const original = (src: string) =>
    new URL(src, "https://example.test").searchParams.get("url") ?? src;
  const source = original((await first.getAttribute("src"))!);
  expect(original((await art.getAttribute("src"))!)).toBe(source);
});
