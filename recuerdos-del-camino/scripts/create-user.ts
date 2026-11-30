/* Interactive helper used by crear-usuario.command */
import readline from "node:readline/promises";
import { eq } from "drizzle-orm";
import { loadEnv } from "./lib";
loadEnv();
import { getDb, schema } from "../src/db";
import { generatePassword, hashPassword } from "../src/lib/auth/password";

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const username = (await rl.question("Nombre de usuario (sin espacios): ")).trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
    console.log("✖ Usuario no válido: usa letras, números, puntos o guiones (3-32).");
    rl.close();
    return;
  }
  const db = getDb();
  if (db.select().from(schema.users).where(eq(schema.users.username, username)).get()) {
    console.log("✖ Ese usuario ya existe. Para cambiarle la contraseña usa el backoffice (Usuarios › Restablecer contraseña).");
    rl.close();
    return;
  }
  const displayName = (await rl.question("Nombre visible (opcional): ")).trim() || username;
  const demo = (await rl.question("¿Puede usar el modo demo? (s/n): ")).trim().toLowerCase().startsWith("s");
  const admin = (await rl.question("¿Es administrador? (s/n): ")).trim().toLowerCase().startsWith("s");
  const lang = (await rl.question("Idioma (es/en/gl) [es]: ")).trim().toLowerCase();
  rl.close();
  const pass = generatePassword();
  db.insert(schema.users)
    .values({
      username,
      displayName,
      passwordHash: await hashPassword(pass),
      role: admin ? "admin" : "user",
      canDemo: demo,
      locale: lang === "en" || lang === "gl" ? lang : "es",
      mustChangePassword: true,
    })
    .run();
  console.log(`\n✔ Usuario creado.\n  Usuario:    ${username}\n  Contraseña: ${pass}\n(Se muestra una sola vez. Podrá cambiarla desde su perfil.)\n`);
}
main();
