/* Daily privacy maintenance: deletes data past the retention period. */
import { loadEnv } from "./lib";
loadEnv();
import { purgeInactive, retentionDays } from "../src/lib/privacy/retention";

const r = purgeInactive();
console.log(
  `✔ Conservación de datos (${retentionDays()} días): ${r.usersDeleted} cuenta(s) inactiva(s) y ${r.attemptsDeleted} registro(s) de intentos antiguos eliminados.`,
);
