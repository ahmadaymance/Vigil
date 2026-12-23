import { expect, test } from "@playwright/test";

test("topology selects a node, pauses packets and hands off to inventory", async ({ page }) => {
  await page.goto("/topology");
  await page.getByRole("button", { name: "Camera North", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Camera North" })).toBeVisible();
  await page.getByRole("button", { name: "Pause packet flow" }).click();
  await expect(page.getByText("Packets paused")).toBeVisible();
  await page.getByLabel("Topology segment").selectOption("Industrial");
  await expect(page.getByRole("button", { name: "Camera North", exact: true })).toHaveClass(/faded/);
  await page.getByRole("link", { name: "Open device inventory" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("10.42.0.32")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
});

test("device search, status and list mode work on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/devices");
  await page.getByLabel("Device status").selectOption("offline");
  await expect(page.getByText("1 device", { exact:true })).toBeVisible();
  await page.getByRole("button", { name: "List view" }).click();
  await expect(page.getByRole("table").getByText("Badge Reader 03")).toBeVisible();
  await page.getByLabel("Find devices").fill("no such device");
  await expect(page.getByText("No devices match these filters.")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
