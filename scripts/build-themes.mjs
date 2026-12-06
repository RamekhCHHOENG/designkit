#!/usr/bin/env node
// Generates DesignKit's curated CSS theme stylesheets from the single source of truth
// (`src/lib/themes.ts`) into:
//   1. src/themes/themes.css             -- imported by src/index.css (bundled into dist/styles.css)
//   2. shadcn-vue/app/assets/css/themes.css -- imported by Nuxt/Vue docs for 100% parity
//   3. dist/themes.css                   -- standalone all-themes CSS export (@ramekhchhoeng/designkit/themes.css)
//   4. dist/themes/<id>.css              -- standalone per-theme CSS exports (@ramekhchhoeng/designkit/themes/apple.css, etc.)

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { THEME_PRESETS, allPresetsToCss, presetToCss } = await import(
  pathToFileURL(path.join(root, "src/lib/themes.ts")).href
);

const allCss = allPresetsToCss();

// 1. Source CSS for React docs + bundled dist/styles.css
const srcThemesDir = path.join(root, "src/themes");
fs.mkdirSync(srcThemesDir, { recursive: true });
fs.writeFileSync(path.join(srcThemesDir, "themes.css"), allCss, "utf8");

// 2. Vue / Nuxt CSS for 100% dual-framework parity
const vueCssDir = path.join(root, "shadcn-vue/app/assets/css");
if (fs.existsSync(vueCssDir)) {
  fs.writeFileSync(path.join(vueCssDir, "themes.css"), allCss, "utf8");
}

// 3. Standalone package exports in dist/ (when dist exists or always create)
const distDir = path.join(root, "dist");
const distThemesDir = path.join(distDir, "themes");
fs.mkdirSync(distThemesDir, { recursive: true });

fs.writeFileSync(path.join(distDir, "themes.css"), allCss, "utf8");

const cssDts = "declare const styles: string;\nexport default styles;\n";
const cssDcts = "declare const styles: string;\nexport = styles;\n";
fs.writeFileSync(path.join(distDir, "themes.css.d.ts"), cssDts, "utf8");
fs.writeFileSync(path.join(distDir, "themes.css.d.cts"), cssDcts, "utf8");

for (const preset of THEME_PRESETS) {
  const css = presetToCss(preset, { includeRoot: true, includeScoped: true });
  fs.writeFileSync(path.join(distThemesDir, `${preset.id}.css`), css, "utf8");
  fs.writeFileSync(path.join(distThemesDir, `${preset.id}.css.d.ts`), cssDts, "utf8");
  fs.writeFileSync(path.join(distThemesDir, `${preset.id}.css.d.cts`), cssDcts, "utf8");
}

console.log(
  `✅ Generated ${THEME_PRESETS.length} DesignKit themes (${THEME_PRESETS.map((p) => p.id).join(", ")}) for React, Vue/Nuxt, and dist/themes/`
);
