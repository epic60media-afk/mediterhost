// Helpers for configurar-tailscale.command (reads Tailscale JSON from stdin).
//   node funnel.mjs pick <ourPort>  → prints the public HTTPS port to use (443, 8443 or 10000),
//                                    keeping other projects' existing Funnel/Serve setups untouched
//   node funnel.mjs host            → prints this machine's tailnet DNS name
import fs from "node:fs";

const [mode, ourPort] = process.argv.slice(2);
const input = fs.readFileSync(0, "utf8").trim();
const data = input ? JSON.parse(input) : {};

if (mode === "host") {
  console.log(String(data?.Self?.DNSName ?? "").replace(/\.$/, ""));
} else if (mode === "pick") {
  const mine = new RegExp(`(127\\.0\\.0\\.1|localhost):${ourPort}(/|$)`);
  const used = new Map(); // https port -> belongs to us?
  for (const [hostPort, web] of Object.entries(data.Web ?? {})) {
    const port = Number(hostPort.split(":").pop());
    const proxies = Object.values(web?.Handlers ?? {}).map((h) => String(h?.Proxy ?? ""));
    used.set(port, proxies.length > 0 && proxies.every((p) => mine.test(p)));
  }
  for (const port of Object.keys(data.TCP ?? {}).map(Number)) if (!used.has(port)) used.set(port, false);
  const choice = [443, 8443, 10000].find((p) => !used.has(p) || used.get(p) === true);
  console.log(choice ?? "");
}
