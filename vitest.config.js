import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

const migrations = await readD1Migrations("./migrations");

export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: "./wrangler.jsonc" },
      miniflare: {
        bindings: {
          TEST_MIGRATIONS: migrations,
          REALTIME_TICKET_SECRET: "test-realtime-ticket-secret",
          MEDIA_SIGNING_SECRET: "test-media-signing-secret"
        }
      }
    })
  ],
  test: {
    setupFiles: ["./test/setup.js"]
  }
});
