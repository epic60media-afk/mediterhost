import { expect, test, type Page } from "@playwright/test";

// Visual review helper: SCREENSHOT_DIR=/some/dir npx playwright test screens
const DIR = process.env.SCREENSHOT_DIR;
test.skip(!DIR, "Set SCREENSHOT_DIR to capture screenshots");

async function shot(page: Page, name: string, full = true) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.querySelectorAll("img[loading=lazy]").forEach((i) => ((i as HTMLImageElement).loading = "eager")));
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${DIR}/${test.info().project.name}-${name}.png`, fullPage: full });
}

test("capturas de pantallas clave", async ({ page }, info) => {
  const user = `e2e-${info.project.name}`;
  await page.goto("/login");
  await shot(page, "01-login", false);
  await page.fill("#username", user);
  await page.fill("#password", "e2e-password-123");
  await page.click("button[type=submit]");
  await page.waitForURL("/");
  await page.getByTestId("demo-open").click();
  await page.getByTestId("demo-scenario-halfway").click();
  await expect(page.getByRole("status").filter({ hasText: "Escenario aplicado" })).toBeVisible();
  await shot(page, "02-demo-panel", false);
  await page.getByTestId("demo-location").selectOption("memory:el-encuentro");
  await page.keyboard.press("Escape");
  await page.goto("/");
  await shot(page, "03-home");
  if (info.project.name === "iphone14") {
    await page.getByRole("tab", { name: "Listado" }).click();
    await shot(page, "04-home-list");
    await page.getByRole("tab", { name: "Mapa" }).click();
  }
  await page.getByTestId("map-marker-la-ultima-etapa").click();
  await shot(page, "05-map-preview", false);
  await page.goto("/recuerdo/la-ultima-etapa");
  await shot(page, "06-detail-locked");
  await page.goto("/recuerdo/el-encuentro");
  await shot(page, "07-detail-collected");
  await page.goto("/recuerdo/la-flecha");
  await shot(page, "08-detail-quiz");
  await page.goto("/mi-camino");
  await shot(page, "09-album-halfway");
  await page.getByTestId("demo-open").click();
  await page.getByTestId("demo-scenario-almost").click();
  await expect(page.getByRole("status").filter({ hasText: "Escenario aplicado" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.goto("/recuerdo/la-llegada");
  await page.getByTestId("demo-open").click();
  await page.getByTestId("demo-location").selectOption("memory:la-llegada");
  await page.keyboard.press("Escape");
  await page.getByTestId("collect-la-llegada").click();
  await expect(page.getByTestId("unlock-overlay")).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(1800);
  await shot(page, "10-unlock", false);
  await page.goto("/mi-camino");
  await shot(page, "11-album-arrived");
  await page.getByTestId("demo-open").click();
  await page.getByTestId("demo-scenario-complete").click();
  await expect(page.getByRole("status").filter({ hasText: "Escenario aplicado" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.reload();
  await shot(page, "12-album-complete");
  await page.goto("/como-funciona");
  await shot(page, "13-how");
  await page.goto("/perfil");
  await shot(page, "14-profile");
  await page.goto("/creditos");
  await shot(page, "15-credits");
  await page.goto("/admin");
  await shot(page, "16-admin");
  await page.goto("/admin/recuerdos");
  await shot(page, "17-admin-list");
  await page.getByTestId("admin-edit-el-puente").click();
  await shot(page, "18-admin-edit");
  await page.goto("/admin/usuarios");
  await shot(page, "19-admin-users");
  await page.getByRole("button", { name: "Galego" }).first().click();
  await page.goto("/mi-camino");
  await shot(page, "20-album-gl", false);
  await page.getByRole("button", { name: "English" }).first().click();
  await page.goto("/");
  await shot(page, "21-home-en", false);
  await page.getByRole("button", { name: "Español" }).first().click();
  await page.getByTestId("demo-open").click();
  await page.getByTestId("demo-reset").click();
});
