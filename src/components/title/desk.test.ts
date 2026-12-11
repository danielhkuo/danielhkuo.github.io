import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

// DeskTitle fetches the desktop title's code lazily, so the title's stylesheets and fonts would leave the page's HTML
// with it. It imports them itself; this holds that list to every stylesheet and next/font module the title reaches
// through static imports.

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(here, "../..");

/** A static import's target as a file, or null for a package. */
function resolve(from: string, spec: string): string | null {
  const base = spec.startsWith("@/") ? path.join(src, spec.slice(2)) : spec.startsWith(".") ? path.resolve(path.dirname(from), spec) : null;
  if (!base) return null;
  if (base.endsWith(".css")) return base;
  for (const ext of [".ts", ".tsx", "/index.ts", "/index.tsx"]) if (existsSync(base + ext)) return base + ext;
  return /\.tsx?$/.test(base) && existsSync(base) ? base : null;
}

/** Every static import of a module, type-only imports left out. */
function imports(file: string): string[] {
  const text = readFileSync(file, "utf8");
  return [...text.matchAll(/^\s*(?:import|export)\s+(?!type\b)(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']/gm)].map((m) => m[1]);
}

/** The stylesheets and next/font modules reachable from `entry` through static imports. */
function needs(entry: string): Set<string> {
  const seen = new Set<string>();
  const out = new Set<string>();
  const walk = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    if (/from "next\/font\//.test(readFileSync(file, "utf8"))) out.add(file);
    for (const spec of imports(file)) {
      const target = resolve(file, spec);
      if (!target) continue;
      if (target.endsWith(".css")) out.add(target);
      else walk(target);
    }
  };
  walk(entry);
  return out;
}

test("DeskTitle imports every stylesheet and font the desktop title reaches", () => {
  const desk = path.join(here, "DeskTitle.tsx");
  const own = new Set(imports(desk).map((spec) => resolve(desk, spec)).filter((f): f is string => f !== null));
  const missing = [...needs(path.join(here, "Title.tsx"))].filter((f) => !own.has(f)).map((f) => path.relative(src, f));
  assert.deepEqual(missing, [], "DeskTitle.tsx should import these too");
});
