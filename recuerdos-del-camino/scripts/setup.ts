/**
 * First-time setup (idempotent):
 *  - creates .env.local with strong random secrets if it does not exist
 *  - applies database migrations and loads the content (non-destructive seed)
 *  - creates the admin user and two test users if they don't exist
 * New passwords are printed ONCE. The admin password is also kept in .env.local.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { loadEnv } from "./lib";
import { generatePassword, hashPassword } from "../src/lib/auth/password";

const envFile = path.resolve(process.cwd(), ".env.local");

function ensureEnv(): boolean {
  if (fs.existsSync(envFile)) return false;
  const admin = generatePassword(5, 4);
  const content = [
    "# Generado automáticamente por la instalación. No lo compartas.",
    "ADMIN_USERNAME=admin",
    `ADMIN_INITIAL_PASSWORD=${admin}`,
    `SESSION_SECRET=${crypto.randomBytes(32).toString("hex")}`,
    "# Modo demo para presentaciones (true/false). Pon false para producción.",
    "DEMO_MODE_ENABLED=true",
    "DATABASE_PATH=./data/recuerdos.db",
    "PORT=3000",
    "",
  ].join("\n");
  fs.writeFileSync(envFile, content, { mode: 0o600 });
  return true;
}

async function main() {
  const createdEnv = ensureEnv();
  loadEnv();
  const { getDb, schema } = await import("../src/db");
  const { seed } = await import("./seed");
  const db = getDb();
  seed();

  const shown: { user: string; pass: string; note: string }[] = [];
  const adminName = process.env.ADMIN_USERNAME || "admin";
  if (!db.select().from(schema.users).where(eq(schema.users.username, adminName)).get()) {
    const pass = process.env.ADMIN_INITIAL_PASSWORD || generatePassword(5, 4);
    db.insert(schema.users)
      .values({ username: adminName, displayName: "Administración", passwordHash: await hashPassword(pass), role: "admin", canDemo: true, mustChangePassword: false })
      .run();
    shown.push({ user: adminName, pass, note: "administrador (backoffice + modo demo)" });
  }
  const testUsers = [
    { username: "presentador", displayName: "Presentador", canDemo: true, note: "usuario de prueba CON modo demo" },
    { username: "peregrino", displayName: "Peregrino", canDemo: false, note: "usuario de prueba SIN modo demo" },
  ];
  for (const u of testUsers) {
    if (!db.select().from(schema.users).where(eq(schema.users.username, u.username)).get()) {
      const pass = generatePassword();
      db.insert(schema.users)
        .values({ username: u.username, displayName: u.displayName, passwordHash: await hashPassword(pass), role: "user", canDemo: u.canDemo, mustChangePassword: true })
        .run();
      shown.push({ user: u.username, pass, note: u.note });
    }
  }

  if (createdEnv) console.log("✔ Creado .env.local con claves nuevas.");
  if (shown.length) {
    console.log("\n================  CREDENCIALES (se muestran UNA sola vez)  ================");
    for (const s of shown) console.log(`  ${s.user.padEnd(12)}  ${s.pass}   ← ${s.note}`);
    console.log("===========================================================================");
    console.log("Guárdalas ahora en un lugar seguro. La del admin también está en .env.local.\n");
  } else {
    console.log("✔ Usuarios ya existentes: no se ha cambiado ninguna contraseña.");
  }
}
main();
