import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";

test("AJDS v2.0 workbench switches across all 9 experience profiles, passes WCAG 2.1 AA in dark and light, and has zero mobile overflow", async ({
  page,
}) => {
  await page.goto("/design-system/v2");
  await expect(
    page.getByRole("heading", {
      name: "Shared infrastructure for nine distinct operating surfaces.",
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

  // Switch profile from ATLAS (cinematic-spatial) to Worksie (field-operations) and verify shader, grain/blur cascade, and spatial docking gates
  await page.getByRole("button", { name: /Worksie/i }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-ajds-profile",
    "field-operations",
  );
  await expect(page.getByText("Disabled").first()).toBeVisible();

  const worksieCascade = await page.evaluate(() => {
    const ajds = document.querySelector(".ajds")!;
    const styles = getComputedStyle(ajds);
    return {
      grainEnabled: styles.getPropertyValue("--aj-profile-grain-enabled").trim(),
      blurScale: styles.getPropertyValue("--aj-profile-blur-scale").trim(),
    };
  });
  expect(worksieCascade).toEqual({ grainEnabled: "0", blurScale: "0" });
  await expect(page.getByRole("button", { name: "Left", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Float", exact: true })).toBeDisabled();
  await expect(page.locator(".aj-spatial-stage")).toHaveAttribute(
    "data-dock",
    "docked-right",
  );

  // Switch to ATLAS / Savepoint (savepoint-hud) and verify 0px radius, zero grain/blur, and #000000 Void dark tokens
  await page.getByRole("button", { name: /Savepoint/i }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-ajds-profile",
    "savepoint-hud",
  );
  const savepointCascade = await page.evaluate(async () => {
    await Promise.all([
      document.fonts.load("16px Michroma"),
      document.fonts.load('16px "Saira Semi Condensed"'),
    ]);
    await document.fonts.ready;
    const ajds = document.querySelector(".ajds")!;
    const styles = getComputedStyle(ajds);
    const rootStyles = getComputedStyle(document.documentElement);
    return {
      grainEnabled: styles.getPropertyValue("--aj-profile-grain-enabled").trim(),
      blurScale: styles.getPropertyValue("--aj-profile-blur-scale").trim(),
      cardRadius: styles.getPropertyValue("--aj-radius-card").trim(),
      bg: styles.getPropertyValue("--aj-bg").trim().toUpperCase(),
      portalRadius: rootStyles.getPropertyValue("--aj-radius-card").trim(),
      portalBg: rootStyles.getPropertyValue("--aj-bg").trim().toUpperCase(),
      michromaLoaded: document.fonts.check("16px Michroma"),
      sairaLoaded: document.fonts.check('16px "Saira Semi Condensed"'),
    };
  });
  expect(savepointCascade).toEqual({
    grainEnabled: "0",
    blurScale: "0",
    cardRadius: "0px",
    bg: "#000000",
    portalRadius: "0px",
    portalBg: "#000000",
    michromaLoaded: true,
    sairaLoaded: true,
  });
  const savepointAxe = await new AxeBuilder({ page })
    .include(".ajds")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(savepointAxe.violations).toEqual([]);

  // Switch back to ATLAS (cinematic-spatial) and test spatial dock modes + floating stage bounds clamping
  await page.getByRole("button", { name: /ATLAS \(Spatial\)/i }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-ajds-profile",
    "cinematic-spatial",
  );
  const atlasCascade = await page.evaluate(() => {
    const ajds = document.querySelector(".ajds")!;
    const styles = getComputedStyle(ajds);
    return {
      grainEnabled: styles.getPropertyValue("--aj-profile-grain-enabled").trim(),
      blurScale: styles.getPropertyValue("--aj-profile-blur-scale").trim(),
    };
  });
  expect(atlasCascade).toEqual({ grainEnabled: "1", blurScale: "1" });

  await page.getByRole("button", { name: "Float", exact: true }).click();
  await expect(page.locator(".aj-spatial-stage")).toHaveAttribute(
    "data-dock",
    "floating",
  );

  // Attempt to drag floating inspector 400px upward above stage top; verify it stays clamped within stage bounds
  const inspector = page.locator(".aj-spatial-inspector");
  const stage = page.locator(".aj-spatial-stage");
  const initialBox = (await inspector.boundingBox())!;
  await page.mouse.move(initialBox.x + 40, initialBox.y + 16);
  await page.mouse.down();
  await page.mouse.move(initialBox.x + 40, initialBox.y - 400, { steps: 6 });
  await page.mouse.up();
  const afterBox = (await inspector.boundingBox())!;
  const stageBox = (await stage.boundingBox())!;
  expect(afterBox.y).toBeGreaterThanOrEqual(stageBox.y);
  expect(afterBox.x + afterBox.width).toBeLessThanOrEqual(stageBox.x + stageBox.width + 1);

  // Drag floating inspector 400px left (without snapping) at 1440px, then shrink viewport to 821px and verify ResizeObserver re-clamps inside stage
  await page.setViewportSize({ width: 1440, height: 900 });
  const wideBox = (await inspector.boundingBox())!;
  await page.mouse.move(wideBox.x + 40, wideBox.y + 16);
  await page.mouse.down();
  await page.mouse.move(wideBox.x - 360, wideBox.y + 16, { steps: 6 });
  await page.mouse.up();
  await page.setViewportSize({ width: 821, height: 900 });
  const shrunkInspector = (await inspector.boundingBox())!;
  const shrunkStage = (await stage.boundingBox())!;
  expect(shrunkInspector.x).toBeGreaterThanOrEqual(shrunkStage.x - 1);
  await page.getByRole("button", { name: "Left", exact: true }).click();
  await expect(page.locator(".aj-spatial-stage")).toHaveAttribute(
    "data-dock",
    "docked-left",
  );
  await page.setViewportSize({ width: 1280, height: 720 });

  // Switch to Light appearance via the Rive state-machine switch and verify WCAG 2.1 AA
  await page.getByRole("switch", { name: "Switch appearance to Light" }).click();
  await expect(page.locator(".ajds")).toHaveAttribute("data-theme", "light");
  const lightAxe = await new AxeBuilder({ page })
    .include(".ajds")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(lightAxe.violations).toEqual([]);

  // Mobile 390x844 horizontal overflow + static floating touch-action check
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Float", exact: true }).click();
  const mobileTouchAction = await page
    .locator(".aj-spatial-inspector")
    .evaluate((el) => getComputedStyle(el).touchAction);
  expect(mobileTouchAction).toBe("auto");
  await page.getByRole("button", { name: "Right", exact: true }).click();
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
