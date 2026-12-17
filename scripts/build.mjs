import { spawn } from "node:child_process";
import { createRequire } from "node:module";

// Render (and other hosts) sometimes set NODE_ENV to a custom value.
// next build inlines NODE_ENV. If it is not "production", prerender of the
// internal /500 page throws "<Html> should not be imported outside of pages/_document".
process.env.NODE_ENV = "production";

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");

const child = spawn(process.execPath, [nextBin, "build"], {
  stdio: "inherit",
  env: process.env,
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.exit(1);
  }
  process.exit(code ?? 1);
});
