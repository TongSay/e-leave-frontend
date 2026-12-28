import { defineConfig } from "@playwright/test";
import { loadEnvFile } from "node:process";
loadEnvFile("../../.env");
export default defineConfig({
  testDir: "./e2e",
  timeout: 16000,
  workers: 1,
  use: {
    baseURL: process.env.PREVIEW_URL || "http://localhost:5173",
    viewport: { width: 1360, height: 930 },
  },
});
