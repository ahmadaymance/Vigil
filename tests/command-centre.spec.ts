import { expect, test } from "@playwright/test";

test("command centre renders, streams and changes traffic windows", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Command Centre" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Threat map" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Review incidents" })).toHaveAttribute("href", "/incidents");
  expect(await page.request.get("/land-dots.svg").then(response => response.ok())).toBe(true);
  await page.getByRole("button", { name: "5m", exact: true }).click();
  await expect(page.getByRole("button", { name: "5m", exact: true })).toHaveAttribute("aria-pressed", "true");
  const clock = page.locator(".utc");
  const first = await clock.innerText();
  await expect(clock).not.toHaveText(first, { timeout: 8000 });
  await expect(page.locator(".recharts-area").first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("mobile command centre fits the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Command Centre" })).toBeVisible();
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});
