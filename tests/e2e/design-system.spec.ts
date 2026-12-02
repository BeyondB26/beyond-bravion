import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("supports keyboard editing, selecting, reset and disclosure", async ({
  page,
}) => {
  await page.goto("/design-system");
  const heading = page.getByRole("textbox", { name: "Heading text" });
  const body = page.getByRole("textbox", { name: "Body text" });
  const surface = page.getByRole("combobox", { name: "Preview surface" });
  const reset = page.getByRole("button", { name: "Reset sample" });
  const sample = page.getByRole("group", { name: "Live type sample" });

  await expect(reset).toBeDisabled();
  await page.getByRole("link", { name: "Skip to content" }).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(heading).toBeFocused();
  await expect(heading).toHaveCSS("outline-style", "solid");
  await heading.fill("Design review");
  await page.keyboard.press("Tab");
  await expect(body).toBeFocused();
  await body.fill("An editable sample.");
  await page.keyboard.press("Tab");
  await expect(surface).toBeFocused();
  await surface.selectOption("dark");
  await expect(sample).toContainText("Design review");
  await expect(sample).toContainText("An editable sample.");
  await expect(sample).toHaveCSS("background-color", "rgb(19, 5, 31)");
  await page.keyboard.press("Tab");
  await expect(reset).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(sample).toContainText("BeyondBravion");
  await expect(body).toHaveValue("Elevating Brands, Empowering Business");
  await expect(surface).toHaveValue("light");
  await expect(heading).toBeFocused();
  await expect(reset).toBeDisabled();

  const disclosure = page.locator("summary", {
    hasText: "Typeface and color details",
  });
  await disclosure.focus();
  await page.keyboard.press("Space");
  const details = page.getByText("Headings use Space Grotesk.", {
    exact: false,
  });
  await expect(details).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(details).toBeHidden();
});

test("keeps long samples and expanded controls accessible on a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/design-system");
  await page
    .getByRole("textbox", { name: "Heading text" })
    .fill("BeyondBravion".repeat(10));
  await page.getByRole("combobox").selectOption("dark");
  await page.getByRole("main").locator("summary").click();
  await expect(page.getByRole("main").locator("summary svg")).toHaveCSS(
    "transition-duration",
    "0s",
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations).toEqual([]);
});
