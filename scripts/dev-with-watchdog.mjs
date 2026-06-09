#!/usr/bin/env node
/**
 * Dev server watchdog.
 *
 * - Runs `vite dev` as a child process.
 * - Watches stdout/stderr for the recurring 504 Vite dep transform error
 *   (e.g. `/node_modules/.vite/deps/react.js?v=...` returning 504, or
 *   "Failed to reload" / "Pre-transform error" coming from the deps cache).
 * - When detected, kills the child, removes `node_modules/.vite`, and
 *   restarts the dev server automatically.
 *
 * The `predev` npm hook (see package.json) already clears the cache once
 * before each `bun run dev`; this watchdog handles the case where the
 * cache goes stale mid-session.
 */
import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
import { join } from "node:path";

const VITE_CACHE = join(process.cwd(), "node_modules", ".vite");

// Patterns that indicate the Vite dep cache is corrupt / stale.
const TRIGGER_PATTERNS = [
  /504 .*\/node_modules\/\.vite\/deps\//i,
  /\/node_modules\/\.vite\/deps\/.*\b504\b/i,
  /Pre-transform error.*\/node_modules\/\.vite\/deps\//i,
  /Failed to reload.*\/node_modules\/\.vite\/deps\//i,
  /Optimized dependencies changed\. reloading/i,
];

const MAX_RESTARTS = 5;
const RESTART_WINDOW_MS = 60_000;
const restartTimestamps = [];

function clearViteCache() {
  try {
    rmSync(VITE_CACHE, { recursive: true, force: true });
    console.log("[watchdog] Cleared node_modules/.vite");
  } catch (err) {
    console.warn("[watchdog] Failed to clear .vite cache:", err?.message);
  }
}

let child = null;
let restarting = false;

function shouldThrottle() {
  const now = Date.now();
  while (restartTimestamps.length && now - restartTimestamps[0] > RESTART_WINDOW_MS) {
    restartTimestamps.shift();
  }
  return restartTimestamps.length >= MAX_RESTARTS;
}

function start() {
  console.log("[watchdog] Starting vite dev…");
  child = spawn("npx", ["vite", "dev"], {
    stdio: ["inherit", "pipe", "pipe"],
    env: process.env,
    shell: false,
  });

  const onData = (buf) => {
    const text = buf.toString();
    process.stdout.write(text);
    if (restarting) return;
    if (TRIGGER_PATTERNS.some((re) => re.test(text))) {
      restarting = true;
      console.log("\n[watchdog] Detected stale Vite dep cache (504/transform). Restarting…");
      if (shouldThrottle()) {
        console.error("[watchdog] Too many restarts in the last minute. Aborting auto-restart.");
        process.exit(1);
      }
      restartTimestamps.push(Date.now());
      try {
        child.kill("SIGTERM");
      } catch {}
      setTimeout(() => {
        clearViteCache();
        restarting = false;
        start();
      }, 500);
    }
  };

  child.stdout.on("data", onData);
  child.stderr.on("data", (buf) => {
    process.stderr.write(buf);
    onData(buf);
  });

  child.on("exit", (code, signal) => {
    if (restarting) return;
    console.log(`[watchdog] vite exited (code=${code}, signal=${signal})`);
    process.exit(code ?? 0);
  });
}

for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => {
    if (child) child.kill(sig);
    process.exit(0);
  });
}

start();
