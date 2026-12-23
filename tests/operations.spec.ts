import { expect, test } from "@playwright/test";

test("all four scenarios emit incidents, alerts and analytics", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/");
  for (const [name,title] of [
    ["Port scan","Unusual port sweep"], ["DDoS","Traffic flood detected"],
    ["Brute force","Repeated authentication failures"], ["IoT anomaly","Unusual device beaconing"],
  ]) {
    await page.getByRole("button", { name:"Run scenario" }).click();
    await page.getByRole("dialog").getByRole("button", { name:new RegExp(name,"i") }).click();
    await expect(page.locator(".toast")).toContainText(title);
  }
  await page.getByRole("link", { name:"Open incident" }).click();
  await expect(page.getByRole("dialog").getByRole("heading", { name:"Unusual device beaconing" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name:"Analytics" }).click();
  await expect(page.getByRole("heading", { name:"Severity trend" })).toBeVisible();
  await page.getByRole("button", { name:"24h", exact:true }).click();
  await expect(page.getByRole("button", { name:"24h", exact:true })).toHaveAttribute("aria-pressed","true");
  await expect(page.getByRole("heading", { name:"Protocol breakdown" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("mobile theme and sound persist, search and shortcuts navigate", async ({ page }) => {
  await page.setViewportSize({ width:390, height:844 });
  await page.goto("/");
  await page.getByRole("button", { name:"Switch to light theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme","light");
  await page.getByRole("button", { name:"Alert sound" }).click();
  await expect(page.getByRole("button", { name:"Alert sound" })).toHaveAttribute("aria-pressed","true");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme","light");
  await expect(page.getByRole("button", { name:"Alert sound" })).toHaveAttribute("aria-pressed","true");
  await page.keyboard.press("Control+k");
  const search = page.getByLabel("Search pages, devices and incidents");
  await search.fill("10.42.0.32");
  await search.press("Enter");
  await expect(page.getByRole("dialog").getByRole("heading", { name:"Camera North" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.keyboard.press("Alt+5");
  await expect(page.getByRole("heading", { name:"Analytics", exact:true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
