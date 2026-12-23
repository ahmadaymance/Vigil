import { expect, test } from "@playwright/test";

test("capture README screenshots", async ({ page }) => {
  test.skip(process.env.VIGIL_SCREENSHOTS !== "1", "README screenshot capture is opt-in");
  await page.emulateMedia({ reducedMotion:"reduce" });
  await page.goto("/");
  await expect(page.locator(".recharts-area").first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.screenshot({ path:"docs/screenshots/command-centre.jpg", type:"jpeg", quality:88, fullPage:true, animations:"disabled" });
  await page.getByRole("link", { name:"View topology" }).click();
  await expect(page.getByRole("heading", { name:"Network graph" })).toBeVisible();
  await page.screenshot({ path:"docs/screenshots/topology.jpg", type:"jpeg", quality:88, animations:"disabled" });
  await page.getByRole("link", { name:"Incidents" }).click();
  await page.getByRole("button", { name:/Traffic flood detected/ }).click();
  await expect(page.getByRole("heading", { name:"SHAP explanation" })).toBeVisible();
  await page.getByRole("dialog").screenshot({ path:"docs/screenshots/incident.jpg", type:"jpeg", quality:88, animations:"disabled" });
});
