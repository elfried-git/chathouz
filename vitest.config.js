import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

const migrations = await readD1Migrations("./migrations");

export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: "./wrangler.test.jsonc" },
      miniflare: {
        bindings: {
          TEST_MIGRATIONS: migrations,
          REALTIME_TICKET_SECRET: "test-realtime-ticket-secret",
          MEDIA_SIGNING_SECRET: "test-media-signing-secret",
          VAPID_PUBLIC_KEY: "BKktRfZu2L8AmPFFOauskHH_w-LRuQVAMfg1pN3cS-YKlSwXYNcY2QTzA_2ZsFjVccGKNFtkEKW2EOcjFvLzxKc",
          VAPID_PRIVATE_KEY: "0pWwYQcTyG2gT9tbRrWn2UIe1c1uPeNHxYbBYFCFsjc",
          VAPID_SUBJECT: "mailto:test@chathouz.local"
        }
      }
    })
  ],
  test: {
    setupFiles: ["./test/setup.js"]
  }
});
