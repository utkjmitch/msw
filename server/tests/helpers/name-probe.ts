// Run through tsx by page-functions.test.ts: opens a page and lists its options, with cookies declined.
import { chromium } from "playwright";
import { collectOptions } from "../../src/browser/options.js";
import { setupConditions } from "../../src/browser/conditions.js";
import { Conditions } from "../../src/formats/schemas.js";
const b = await chromium.launch();
try {
  const context = await b.newContext(); const page = await context.newPage(); const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  await setupConditions(context, page, { cookies: "declined" } as Conditions);
  await page.goto(process.argv[2]);
  const options = await collectOptions(page, [], 1);
  const cookie = await page.evaluate(() => { document.cookie = "seen=1"; return document.cookie; });
  console.log(JSON.stringify({ options: options.length, cookie, errors }));
} finally { await b.close(); }
