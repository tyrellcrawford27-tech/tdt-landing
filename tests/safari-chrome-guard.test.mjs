// Guard for CONTRIBUTING-SAFARI.md. iOS 26 Safari tints its status bar and
// floating toolbar from html/body or from a fixed/sticky box touching those
// edges, and can keep a stale colour across a soft navigation.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), "utf8");
function walk(dir, out = []) {
  for (const n of readdirSync(join(root, dir))) {
    const p = join(dir, n);
    if (statSync(join(root, p)).isDirectory()) walk(p, out);
    else if (/\.(tsx?|css)$/.test(n)) out.push(p);
  }
  return out;
}
const files = [...walk("app"), ...walk("components")];

test("each page family is its own root layout with a fixed --chrome-bg", () => {
  assert.throws(() => read("app/layout.tsx"), "no shared root layout: home <-> apply must be a full page load");
  assert.match(read("app/(site)/layout.tsx"), /CHROME_BG = "#000000"/);
  assert.match(read("app/(apply)/layout.tsx"), /CHROME_BG = "#FBF6F2"/);
  assert.match(read("components/RootDocument.tsx"), /"--chrome-bg": chromeBg/);
  assert.match(read("app/globals.css"), /html,\s*body\s*\{\s*background-color: var\(--chrome-bg/);
});

test("nothing changes the bar colour after load", () => {
  for (const f of files) {
    const t = read(f);
    assert.doesNotMatch(t, /(documentElement|body)\.style\.(backgroundColor|background)\s*=/, f);
    assert.doesNotMatch(t, /setProperty\(\s*['"]--(chrome-bg|page-surface)/, f);
    assert.doesNotMatch(t, /theme-color[^\n]*setAttribute/, f);
  }
});

test("no maximum-scale; text fields are 16px on touch screens", () => {
  for (const f of files) assert.doesNotMatch(read(f), /maximumScale|maximum-scale|userScalable/, f);
  assert.match(read("app/globals.css"), /@media \(pointer: coarse\)[\s\S]*?textarea\s*\{\s*font-size: 16px !important;/);
});

test("no fixed box on the top edge paints an opaque colour", () => {
  const bad = [];
  for (const f of files) {
    const t = read(f);
    for (const m of t.matchAll(/position:\s*['"]?fixed['"]?[^}\n]*?\btop:\s*0\b[^}\n]*?background(?:Color)?:\s*['"]?(#[0-9a-f]{3,6}\b|rgb\()/gi)) bad.push(`${f}: ${m[0].slice(0, 80)}`);
    for (const m of t.matchAll(/position:\s*fixed;\s*inset:\s*0[ ;][^}]*background:\s*(#[0-9a-f]{3,6}\b)/gi)) bad.push(`${f}: ${m[0].slice(0, 80)}`);
  }
  assert.deepEqual(bad, [], "Use var(--chrome-bg), an rgba backdrop, or inset it by env(safe-area-inset-top).");
});
