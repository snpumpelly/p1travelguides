import { writeFileSync } from "node:fs";
import { domain } from "../site.config.mjs";

if (!domain || /\s|todo/i.test(domain) || !domain.includes(".")) {
  console.error("Set a real domain in site.config.mjs before building.");
  process.exit(1);
}

writeFileSync(new URL("../public/CNAME", import.meta.url), `${domain}\n`);
console.log(`Wrote public/CNAME for ${domain}`);
