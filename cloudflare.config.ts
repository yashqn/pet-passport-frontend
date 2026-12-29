import { bindings, defineConfig, defineWorker } from "cf/config";

/**
 * Cloudflare Worker configuration for the Pet Passport (PetCare Hub) public platform (`pet-passport`).
 * Served publicly exclusively via Cloudflare Pages (`https://pet-passport.pages.dev`)
 * over an internal Service Binding; `.workers.dev` and preview URLs are disabled.
 */
export default defineConfig({
  accountId: "28343b3389626c73a6fb722517cdb65d",
  worker: defineWorker({
    name: "pet-passport",
    entrypoint: "./worker/index.ts",
    compatibilityDate: "2026-12-29",
    compatibilityFlags: ["nodejs_compat"],
    workersDev: false,
    previewUrls: false,
    observability: {
      enabled: true,
      logs: { enabled: true },
      traces: { enabled: true, headSamplingRate: 0.05 },
      issues: { enabled: true },
    },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: [
        "/*",
        "!/_next/static/*",
        "!/*/_next/static/*",
        "!/manifest.webmanifest",
        "!/sw.js",
      ],
    },
    env: {
      ASSETS: bindings.assets(),
      API: bindings.worker({ worker: "pet-passport-api" }),
    },
  }),
});
