import { expect, test, type Page } from "@playwright/test";
import Database from "better-sqlite3";
import path from "node:path";

const PASS = "e2e-password-123";

async function login(page: Page, username: string) {
  await page.goto("/login");
  await page.fill("#username", username);
  await page.fill("#password", PASS);
  await page.click("button[type=submit]");
  await page.waitForURL((u) => !u.pathname.startsWith("/login"));
}

async function openDemo(page: Page) {
  await page.getByTestId("demo-open").click();
  await expect(page.getByRole("dialog", { name: "Modo demo" })).toBeVisible();
}

test("recorrido completo: demo, recoger, álbum, compartir, idiomas y backoffice", async ({ page }, info) => {
  const user = `e2e-${info.project.name}`;
  await login(page, user);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  // 1) Demo mode: simulate being in Portomarín
  await openDemo(page);
  await page.getByTestId("demo-location").selectOption("memory:el-puente");
  await page.keyboard.press("Escape");

  // 2) Collect the keepsake with the real flow and animation
  await page.goto("/recuerdo/el-puente");
  await page.getByTestId("collect-el-puente").click();
  const overlay = page.getByTestId("unlock-overlay");
  await expect(overlay).toBeVisible({ timeout: 20_000 });
  await expect(overlay).toContainText("¡Nuevo recuerdo!");
  await overlay.getByRole("link", { name: "Ir a Mi Camino" }).click();

  // 3) It is in My Camino
  await page.waitForURL("**/mi-camino");
  await expect(page.getByTestId("album-progress")).toContainText("1/14");
  await expect(page.getByTestId("album-card-el-puente")).toHaveAttribute("data-owned", "1");
  await expect(page.getByTestId("album-card-la-flecha")).toHaveAttribute("data-owned", "0");

  // Privacy: no coordinates stored anywhere outside the catalogue tables
  const db = new Database(path.resolve("data/e2e.db"), { readonly: true });
  const tables = db.prepare("select name from sqlite_master where type='table'").all() as { name: string }[];
  for (const { name } of tables) {
    if (["localities", "milestones", "milestone_points"].includes(name)) continue;
    const cols = (db.prepare(`pragma table_info(${name})`).all() as { name: string }[]).map((c) => c.name);
    expect(cols.filter((c) => /lat|lon|coord|position/i.test(c)), `columnas de ${name}`).toEqual([]);
  }
  const row = db.prepare("select um.* from user_memories um join users u on u.id = um.user_id where u.username = ?").get(user) as Record<string, unknown>;
  expect(Object.keys(row).sort()).toEqual(["accuracy_band", "collected_at", "id", "is_demo", "memory_id", "milestone_id", "user_id"]);
  db.close();

  // 4) Scenario "Halfway (4/7)"
  await openDemo(page);
  await page.getByTestId("demo-scenario-halfway").click();
  await expect(page.getByRole("status").filter({ hasText: "Escenario aplicado" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.getByTestId("album-progress")).toContainText("9/14");
  await expect(page.getByText("4/7 etapas").first()).toBeVisible();
  await expect(page.getByTestId("badge-golden_shell")).toHaveAttribute("data-earned", "1");
  await expect(page.getByTestId("album-card-la-llegada")).toHaveAttribute("data-owned", "0");

  // 5) Share (download fallback in this browser)
  const downloadPromise = page.waitForEvent("download");
  await page.getByTestId("share-button").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("mi-camino.png");

  // 6) Languages
  await page.getByRole("button", { name: "Galego" }).first().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("O meu Camiño");
  await page.getByRole("button", { name: "English" }).first().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("My Camino");
  await page.getByRole("button", { name: "Español" }).first().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mi Camino");

  // 7) Back office: edit radius and deactivate a milestone
  await page.goto("/admin/recuerdos");
  await page.getByTestId("admin-edit-la-ultima-etapa").click();
  await page.getByTestId("admin-radius").fill("350");
  await page.locator("#location").getByTestId("admin-save").click();
  await expect(page.locator("#location")).toContainText("Cambios guardados");
  await page.goto("/admin/recuerdos");
  await expect(page.getByTestId("admin-memory-la-ultima-etapa")).toContainText("350 m");
  await page.getByTestId("admin-toggle-la-ultima-etapa").click();
  await expect(page.getByTestId("admin-memory-la-ultima-etapa").getByTestId("admin-status")).toHaveText("Inactivo");

  // 8) It is no longer available to collect
  await page.goto("/recuerdo/la-ultima-etapa");
  await expect(page.getByTestId("collect-la-ultima-etapa")).toHaveCount(0);
  await expect(page.getByText("No disponible ahora").first()).toBeVisible();
  await page.goto("/");
  await expect(page.getByTestId("list-item-la-ultima-etapa")).toHaveAttribute("data-state", "inactive");

  // Restore for the next project
  await page.goto("/admin/recuerdos");
  await page.getByTestId("admin-toggle-la-ultima-etapa").click();
  await expect(page.getByTestId("admin-memory-la-ultima-etapa").getByTestId("admin-status")).toHaveText("Activo");
  await page.getByTestId("admin-edit-la-ultima-etapa").click();
  await page.getByTestId("admin-radius").fill("400");
  await page.locator("#location").getByTestId("admin-save").click();
  await expect(page.locator("#location")).toContainText("Cambios guardados");
});

test("errores de ubicación en modo demo y usuario sin demo", async ({ page }, info) => {
  await login(page, `e2e-${info.project.name}`);
  await openDemo(page);
  await page.getByTestId("demo-reset").click();
  await expect(page.getByRole("status").filter({ hasText: "Demo reiniciada" })).toBeVisible();
  await page.getByTestId("demo-location").selectOption("off_route");
  await page.keyboard.press("Escape");
  await page.goto("/recuerdo/la-mochila");
  await page.getByTestId("collect-la-mochila").click();
  await expect(page.getByTestId("collect-error")).toContainText(/Estás a .* km de Sarria/);
  await page.getByRole("button", { name: "Cerrar" }).click();

  // second reading flow (fair signal) then success
  await openDemo(page);
  await page.getByTestId("demo-location").selectOption("fair_signal");
  await page.keyboard.press("Escape");
  await page.getByTestId("collect-la-mochila").click();
  await expect(page.locator("#collect-title")).toContainText("Afinando la señal", { timeout: 10_000 });
  await expect(page.getByTestId("unlock-overlay")).toBeVisible({ timeout: 25_000 });
  await page.getByRole("button", { name: "Cerrar" }).click();

  await openDemo(page);
  await page.getByTestId("demo-location").selectOption("poor_signal");
  await page.keyboard.press("Escape");
  await page.goto("/recuerdo/mojon-100");
  await page.getByTestId("collect-mojon-100").click();
  await expect(page.getByTestId("collect-error")).toContainText("señal GPS es débil");
  await page.getByRole("button", { name: "Cerrar" }).click();

  // Reset for a clean state
  await openDemo(page);
  await page.getByTestId("demo-reset").click();

  // A user without demo permission never sees the demo controls
  await page.context().clearCookies();
  await login(page, "e2e-nodemo");
  await expect(page).toHaveURL(/perfil\?bienvenida=1/);
  await expect(page.getByTestId("first-login")).toBeVisible();
  await page.goto("/");
  await expect(page.getByTestId("demo-open")).toHaveCount(0);
  const res = await page.request.post("/api/demo", { data: { action: "reset" } });
  expect(res.status()).toBe(404);
});

test("acceso privado: sin sesión no se ve nada", async ({ page }) => {
  for (const p of ["/", "/mi-camino", "/recuerdo/el-puente", "/admin", "/privacidad", "/photos/puente-1.webp"]) {
    await page.goto(p);
    await expect(page).toHaveURL(/\/login$/);
  }
  const api = await page.request.post("/api/collect", { data: { memorySlug: "el-puente", readings: [] } });
  expect(api.status()).toBe(401);
  const robots = await page.request.get("/robots.txt");
  expect(await robots.text()).toContain("Disallow: /");
  const res = await page.request.get("/login");
  expect(res.headers()["x-robots-tag"]).toContain("noindex");
});

test("bloqueo tras 5 intentos fallidos", async ({ page }) => {
  await page.goto("/login");
  for (let i = 0; i < 5; i++) {
    await page.fill("#username", "e2e-nodemo");
    await page.fill("#password", "mala-clave");
    await Promise.all([
      page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/login")),
      page.click("button[type=submit]"),
    ]);
    await expect(page.locator("button[type=submit]")).toBeEnabled();
  }
  await expect(page.locator("form [role=alert]")).toContainText("Demasiados intentos");
  // unlock for the other project
  const db = new Database(path.resolve("data/e2e.db"));
  db.prepare("update users set locked_until = null, failed_attempts = 0 where username = 'e2e-nodemo'").run();
  db.close();
});

test("backoffice: crear un usuario y borrarlo con su historial", async ({ page }, info) => {
  await login(page, `e2e-${info.project.name}`);
  const username = `tmp-${info.project.name}`;
  await page.goto("/admin/usuarios");
  await page.getByTestId("new-username").fill(username);
  await page.getByTestId("create-user").click();
  await expect(page.getByTestId("password-value")).toHaveText(/^[A-Za-z0-9-]{19}$/);
  await expect(page.getByTestId(`user-${username}`)).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page.getByTestId(`delete-user-${username}`).click();
  await expect(page.getByTestId(`user-${username}`)).toHaveCount(0);
});
