/**
 * Daily backup: copies the database (consistent online backup) and the
 * uploaded images to backups/YYYY-MM-DD/. Old backups are NEVER deleted.
 */
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { loadEnv } from "./lib";
loadEnv();

function dirSize(p: string): number {
  if (!fs.existsSync(p)) return 0;
  const st = fs.statSync(p);
  if (st.isFile()) return st.size;
  return fs.readdirSync(p).reduce((acc, f) => acc + dirSize(path.join(p, f)), 0);
}

async function main() {
  const root = process.cwd();
  const dbFile = path.resolve(root, process.env.DATABASE_PATH ?? "./data/recuerdos.db");
  const uploads = path.resolve(root, process.env.UPLOADS_DIR ?? "./data/uploads");
  const day = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" }); // YYYY-MM-DD
  const out = path.resolve(root, "backups", day);
  fs.mkdirSync(out, { recursive: true });
  if (fs.existsSync(dbFile)) {
    const db = new Database(dbFile, { readonly: true, fileMustExist: true });
    await db.backup(path.join(out, "recuerdos.db"));
    db.close();
    console.log(`✔ Base de datos copiada en ${path.join(out, "recuerdos.db")}`);
  } else {
    console.log("! No se encontró la base de datos (¿app sin instalar?).");
  }
  if (fs.existsSync(uploads)) {
    fs.cpSync(uploads, path.join(out, "uploads"), { recursive: true });
    console.log("✔ Imágenes subidas copiadas.");
  }
  const mb = (n: number) => `${(n / 1024 / 1024).toFixed(1)} MB`;
  console.log(`  Esta copia: ${mb(dirSize(out))} · Todas las copias: ${mb(dirSize(path.resolve(root, "backups")))}`);
}
main();
