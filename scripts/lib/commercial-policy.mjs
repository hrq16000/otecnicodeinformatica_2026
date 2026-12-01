// Leitura Node da mesma fonte usada pelo frontend (config/commercial-policy.json).
import { readFileSync } from "node:fs";

export const commercialConfig = JSON.parse(
  readFileSync(new URL("../../config/commercial-policy.json", import.meta.url), "utf8"),
);
export default commercialConfig;
