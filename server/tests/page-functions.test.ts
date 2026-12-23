import { test, expect, beforeAll, afterAll } from "vitest";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { join } from "node:path";
import { serve } from "./helpers/serve.js";

let s: Awaited<ReturnType<typeof serve>>;
beforeAll(async () => { s = await serve(); });
afterAll(async () => { await s.close(); });

// Protects against: tsx wraps a function named inside a page function in __name, which the page doesn't have. From
// 2026-11-26 every walk whose server ran through tsx failed on its first look, and only the Linux-only tests saw it.
test("page functions work when the server runs through tsx, which keeps function names", async () => {
  const { stdout } = await promisify(execFile)(process.execPath, ["--import", "tsx", join(import.meta.dirname, "helpers/name-probe.ts"), `${s.url}/index.html`],
    { cwd: join(import.meta.dirname, "..") });
  const r = JSON.parse(stdout.trim().split("\n").at(-1)!);
  expect(r.errors).toEqual([]);
  expect(r.options).toBeGreaterThan(0);
  expect(r.cookie).toBe("");
}, 60_000);
