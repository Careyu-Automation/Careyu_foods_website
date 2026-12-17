import { spawn } from "node:child_process";
import { createRequire } from "node:module";

// A non-production NODE_ENV makes `next build` prerender /500 with the
// pages-router <Html> check and fail the deploy.
process.env.NODE_ENV = "production";

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");
const prismaBin = require.resolve("prisma/build/index.js");

function run(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, { stdio: "inherit", env: process.env });
    child.on("error", reject);
    child.on("exit", (code, signal) => {
      if (signal || code) reject(new Error(`${args.join(" ")} exited with ${signal ?? code}`));
      else resolve();
    });
  });
}

if (process.env.DATABASE_URL) {
  await run([prismaBin, "migrate", "deploy"]);
}

await run([nextBin, "build"]);
