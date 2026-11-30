/* Creates a fresh database for the end-to-end tests with known users. */
import fs from "node:fs";
import path from "node:path";

const file = path.resolve(process.cwd(), process.env.DATABASE_PATH ?? "./data/e2e.db");
for (const f of [file, `${file}-wal`, `${file}-shm`]) if (fs.existsSync(f)) fs.rmSync(f);

async function main() {
  const { getDb, schema } = await import("../../src/db");
  const { seed } = await import("../../scripts/seed");
  const { hashPassword } = await import("../../src/lib/auth/password");
  getDb();
  seed(() => {});
  const db = getDb();
  for (const username of ["e2e-iphone14", "e2e-desktop-1440"]) {
    db.insert(schema.users)
      .values({ username, displayName: "Peregrina E2E", passwordHash: await hashPassword("e2e-password-123"), role: "admin", canDemo: true, mustChangePassword: false })
      .run();
  }
  db.insert(schema.users)
    .values({ username: "e2e-nodemo", displayName: "Sin demo", passwordHash: await hashPassword("e2e-password-123"), role: "user", canDemo: false, mustChangePassword: true })
    .run();
  console.log("E2E database ready:", file);
}
main();
