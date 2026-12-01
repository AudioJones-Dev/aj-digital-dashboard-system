import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";

test.beforeEach(async ({ page }) => {
  await page.goto("/design-system");
  await expect(page.getByRole("heading", { name: "One language. Every surface." })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
});

for (const theme of ["dark", "light"] as const) {
  test(`${theme} command menu visibly identifies the keyboard destination`, async ({ page }) => {
    await page.getByRole("button", { name: theme === "dark" ? "Dark" : "Light", exact: true }).click();
    await page.keyboard.press("Control+k");
    const input = page.getByPlaceholder("Find a component or pattern…");
    const active = page.locator('[cmdk-item][data-selected=true]');
    const initialId = await active.getAttribute("id");
    await page.keyboard.press("ArrowDown");
    await expect(input).toBeFocused();
    await expect(active).not.toHaveAttribute("id", initialId!);
    await expect(input).toHaveAttribute("aria-activedescendant", (await active.getAttribute("id"))!);
    const indicator = await active.evaluate(el => {
      const style = getComputedStyle(el);
      const luminance = (color: string) => {
        const channels = color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(v => {
          const s = v / 255;
          return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        });
        return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
      };
      const contrast = (a: string, b: string) => {
        const values = [luminance(a), luminance(b)].sort((a, b) => b - a);
        return (values[0] + 0.05) / (values[1] + 0.05);
      };
      return {
        style: style.outlineStyle,
        width: parseFloat(style.outlineWidth),
        contrast: contrast(style.outlineColor, style.backgroundColor),
      };
    });
    expect(indicator.style).toBe("solid");
    expect(indicator.width).toBeGreaterThanOrEqual(2);
    expect(indicator.contrast).toBeGreaterThanOrEqual(3);
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect(page.getByRole("heading", { name: "Clarity under pressure." })).toBeFocused();
  });

  test(`${theme} appearance has accessible semantics and a captured baseline`, async ({ page }) => {
    await page.getByRole("button", { name: theme === "dark" ? "Dark" : "Light", exact: true }).click();
    await expect(page.locator(".ajds")).toHaveAttribute("data-theme", theme);
    const result = await new AxeBuilder({ page }).include(".ajds").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(result.violations).toEqual([]);
    fs.mkdirSync("docs/screenshots", { recursive: true });
    await page.screenshot({ path: `docs/screenshots/ajds-${theme}.png`, animations: "disabled" });
    // Baselines are platform-specific; establishing one is not evidence of prior regression coverage.
    if (process.platform === "win32") await expect(page).toHaveScreenshot(`${theme}.png`, { animations: "disabled", maxDiffPixelRatio: 0.005 });
  });
}

test("appearance persists across reload without changing canonical signal", async ({ page }) => {
  await page.getByRole("button", { name: "Light", exact: true }).click();
  await page.reload();
  await expect(page.locator(".ajds")).toHaveAttribute("data-theme", "light");
  expect(await page.locator(".ajds").evaluate(el => getComputedStyle(el).getPropertyValue("--aj-signal").trim().toUpperCase())).toBe("#E8FF5A");
});

test("table filters, empty state, clear and density are wired", async ({ page }) => {
  await page.getByLabel("Filter custody records").fill("no matching fixture");
  await expect(page.getByRole("heading", { name: "No matching records" })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator("tbody tr")).toHaveCount(4);
  await page.getByLabel("Custody state", { exact: true }).selectOption("Reconcile");
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await page.getByRole("button", { name: "Compact rows" }).click();
  await expect(page.locator(".aj-table")).toHaveAttribute("data-density", "compact");
});

test("inspector traps focus, labels evidence honestly and restores focus", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Inspect SYN-001" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Registry projection" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("None. This gallery cannot authorize operations.")).toBeVisible();
  await page.screenshot({ path: "docs/screenshots/ajds-inspector-dark.png", animations: "disabled" });
  const violations = await new AxeBuilder({ page }).include(".aj-dialog").withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(violations.violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test("keyboard command search navigates and closes", async ({ page }) => {
  await page.keyboard.press("Control+k");
  await page.getByPlaceholder("Find a component or pattern…").fill("Token registry");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(page.locator('nav a[href="#tokens"]')).toHaveAttribute("aria-current", "location");
  await expect(page.getByRole("heading", { name: "One source. Zero drift." })).toBeFocused();
});

test("playback, navigation, feedback and release-example controls are wired", async ({ page }) => {
  await page.getByRole("button", { name: "Play preview" }).click();
  await expect(page.getByRole("button", { name: "Pause preview" })).toBeVisible();
  await page.getByRole("button", { name: "Pause preview" }).click();
  await page.getByRole("button", { name: "Mute preview" }).click();
  await expect(page.getByRole("button", { name: "Unmute preview" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Evidence", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Trace every important state." })).toBeVisible();
  await page.getByRole("button", { name: "Show feedback" }).click();
  await expect(page.getByText("Preview saved", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Inspect requirements" }).click();
  await expect(page.getByRole("dialog", { name: "Scoped release requirements" })).toBeVisible();
  await expect(page.getByText("No deployment or authorization action is available in this gallery.")).toBeVisible();
});

test("mobile layout avoids page overflow and honors reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.locator(".ajds").evaluate(el => getComputedStyle(el).getPropertyValue("--aj-motion-standard").trim())).toBe("0ms");
  await page.getByRole("button", { name: "Light", exact: true }).click();
  const result = await new AxeBuilder({ page }).include(".ajds").withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(result.violations).toEqual([]);
  await page.screenshot({ path: "docs/screenshots/ajds-mobile-light.png", animations: "disabled" });
});

test("gallery isolation preserves existing hub navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("navigation").getByRole("link", { name: "Dashboard", exact: true })).toBeVisible();
  await expect(page.locator(".ajds")).toHaveCount(0);
});
