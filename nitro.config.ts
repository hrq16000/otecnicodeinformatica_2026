// Client-only modules must not enter Nitro's implicit root assets:server mount.
// Nitro 3 raw imports wrap CSS in JavaScript, which Vite then parses as CSS.
// A module runs after asset resolution without overriding Cloudflare preset hooks.
import { resolve } from "node:path";
import { defineNitroConfig } from "nitro/config";

const leadClientAssets = [
  "css/lead-toasts.css",
  "js/lead-engine.js",
  "js/whatsapp-modal.js",
];

export default defineNitroConfig({
  modules: [
    {
      name: "oti-lead-client-assets",
      setup(nitro) {
        const rootAssets = resolve(nitro.options.rootDir, "assets");
        for (const asset of nitro.options.serverAssets) {
          if (asset.baseName !== "server" || resolve(asset.dir) !== rootAssets)
            continue;
          asset.ignore = [...new Set([...(asset.ignore ?? []), ...leadClientAssets])];
        }
      },
    },
  ],
});
