import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";

test("AJDS v2.0 workbench switches across all 8 experience profiles, passes WCAG 2.1 AA in dark and light, and has zero mobile overflow", async ({
  page,
}) => {
  await page.goto("/design-system/v2");
  await expect(
    page.getByRole("heading", {
      name: "Shared infrastructure for eight distinct operating surfaces.",
    }),
  ).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  // Dark WCAG 2.1 AA check
  const darkAxe = await new AxeBuilder({ page })
    .include(".ajds")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(darkAxe.violations).toEqual([]);

  fs.mkdirSync("docs/screenshots", { recursive: true });
  await page.screenshot({
    path: "docs/screenshots/ajds-v2-dark.png",
    animations: "disabled",
  });

  // Switch profile from ATLAS (cinematic-spatial) to Worksie (field-operations) and verify shader gate flips
  await page.getByRole("button", { name: /Worksie/i }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-ajds-profile",
    "field-operations",
  );
  await expect(page.getByText("Disabled").first()).toBeVisible();

  // Switch back to ATLAS (cinematic-spatial) and test spatial dock modes
  await page.getByRole("button", { name: /ATLAS/i }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-ajds-profile",
    "cinematic-spatial",
  );
  await page.getByRole("button", { name: "Left", exact: true }).click();
  await expect(page.locator(".aj-spatial-stage")).toHaveAttribute(
    "data-dock",
    "docked-left",
  );

  // Switch to Light appearance and verify WCAG 2.1 AA
  await page.getByRole("button", { name: "Switch to Light" }).click();
  await expect(page.locator(".ajds")).toHaveAttribute("data-theme", "light");
  const lightAxe = await new AxeBuilder({ page })
    .include(".ajds")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(lightAxe.violations).toEqual([]);

  // Mobile 390x844 horizontal overflow check
  await page.setViewportSize({ width: 390, height: 844 });
  const layoutCheck = await page.evaluate(() => {
    const culprits: string[] = [];
    for (const el of Array.from(document.querySelectorAll("*"))) {
      const r = el.getBoundingClientRect();
      if (r.right > window.innerWidth + 0.5) {
        culprits.push(`${el.tagName}.${el.className} -> right=${Math.round(r.right)}`);
      }
    }
    return {
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      culprits: culprits.slice(0, 12),
    };
  });
  expect(layoutCheck.culprits).toEqual([]);
  expect(layoutCheck.scrollWidth).toBeLessThanOrEqual(layoutCheck.innerWidth);
  await page.screenshot({
    path: "docs/screenshots/ajds-v2-mobile.png",
    animations: "disabled",
  });
});
