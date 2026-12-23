import { expect, test } from "@playwright/test";

test("filters, SHAP, incident actions and report export", async ({ page }) => {
  await page.goto("/incidents");
  await page.getByLabel("Severity", { exact:true }).selectOption("critical");
  await page.getByLabel("Incident type").selectOption("DDoS");
  await page.getByLabel("Incident device").selectOption("cam");
  await expect(page.getByText("1 incident", { exact:true })).toBeVisible();
  await page.getByRole("button", { name: /Traffic flood detected/ }).click();
  const drawer = page.getByRole("dialog");
  await expect(drawer.getByRole("heading", { name: "SHAP explanation" })).toBeVisible();
  await drawer.getByRole("button", { name: "Acknowledge" }).click();
  await expect(drawer.getByText("Operator acknowledged incident")).toBeVisible();
  await drawer.getByRole("button", { name: "Resolve" }).click();
  await expect(drawer.getByText("Operator resolved incident")).toBeVisible();
  const [download] = await Promise.all([page.waitForEvent("download"), drawer.getByRole("button", { name: "Export report" }).click()]);
  expect(download.suggestedFilename()).toBe("VGL-1042-report.md");
  const content = await download.createReadStream();
  const chunks = [];
  for await (const chunk of content) chunks.push(chunk);
  expect(Buffer.concat(chunks).toString()).toContain("Status: resolved");
  await drawer.getByRole("button", { name: "Close" }).click();
  await page.getByRole("link", { name: "Live Feed" }).click();
  await page.getByLabel("Filter logs").fill("resolved incident");
  await expect(page.getByText(/VGL-1042 · Operator resolved incident/)).toBeVisible();
});

test("live feed freezes, filters and resumes", async ({ page }) => {
  await page.goto("/live-feed");
  await page.getByRole("button", { name: "Pause feed" }).click();
  const terminal = page.getByLabel("Event stream entries");
  const frozen = await terminal.innerText();
  await expect(page.getByText("Paused", { exact:true })).toBeVisible();
  const utc = await page.locator(".utc").innerText();
  await expect(page.locator(".utc")).not.toHaveText(utc, { timeout:8000 });
  expect(await terminal.innerText()).toBe(frozen);
  await page.getByLabel("Log severity").selectOption("critical");
  await expect(terminal.getByText("Traffic flood detected")).toBeVisible();
  await page.getByLabel("Log severity").selectOption("");
  await page.getByRole("button", { name: "Resume feed" }).click();
  await expect(terminal.getByText(/flow sample/).first()).toBeVisible({ timeout:8000 });
});
