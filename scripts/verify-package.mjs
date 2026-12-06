import { access, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const themeIds = [
  "default",
  "apple",
  "vercel",
  "linear",
  "stripe",
  "supabase",
  "github",
  "raycast",
];

const requiredArtifacts = [
  "dist/index.js",
  "dist/index.cjs",
  "dist/index.d.ts",
  "dist/index.d.cts",
  "dist/styles.css",
  "dist/themes.css",
  "dist/themes.css.d.ts",
  "dist/themes.css.d.cts",
  ...themeIds.flatMap((id) => [
    `dist/themes/${id}.css`,
    `dist/themes/${id}.css.d.ts`,
    `dist/themes/${id}.css.d.cts`,
  ]),
];

await Promise.all(requiredArtifacts.map((path) => access(new URL(path, root))));

const esmSource = await readFile(new URL("dist/index.js", root), "utf8");
if (!esmSource.startsWith('"use client";')) {
  throw new Error('dist/index.js must preserve the Next.js "use client" boundary.');
}

const stylesSource = await readFile(new URL("dist/styles.css", root), "utf8");
for (const id of themeIds.filter((t) => t !== "default")) {
  if (!stylesSource.includes(`[data-theme="${id}"]`) && !stylesSource.includes(`[data-theme=${id}]`)) {
    throw new Error(`dist/styles.css is missing bundled theme rules for "${id}".`);
  }
}

const themesCss = await readFile(new URL("dist/themes.css", root), "utf8");
if (!themesCss.includes('[data-theme="apple"]') || !themesCss.includes('[data-theme="vercel"]')) {
  throw new Error("dist/themes.css must include Apple and Vercel theme definitions.");
}

const expectedExports = [
  "Accordion", "Alert", "AlertDialog", "AspectRatio", "Attachment", "AutoComplete",
  "Avatar", "Badge", "Breadcrumb", "Bubble", "Button", "ButtonGroup", "Calendar",
  "Card", "Carousel", "ChartContainer", "ChatContainer", "ChatMessage", "Checkbox",
  "CheckboxCard", "Collapsible", "Combobox", "Command", "ContextMenu", "DesignKitLogo",
  "DesignKitThemeProvider", "DESIGNKIT_THEMES", "Dialog", "DirectionProvider", "Drawer",
  "DropdownMenu", "Empty", "Field", "HoverCard", "Input", "InputGroup", "InputOTP",
  "Item", "Kbd", "Label", "Marker", "Menubar", "Message", "MessageScroller",
  "NativeSelect", "NavigationMenu", "Pagination", "Popconfirm", "Popover", "Progress",
  "Questionnaire", "RadioCard", "RadioCardGroup", "RadioGroup", "ResizablePanel",
  "ScrollArea", "ScrollProgress", "ScrollShadow", "Select", "Separator", "Sheet",
  "Sidebar", "Skeleton", "Slider", "Toaster", "Spinner", "Switch", "THEME_PRESETS",
  "Table", "Tabs", "Terminal", "Textarea", "ThemePresetPicker", "TimePicker", "Toast",
  "ToastToaster", "Toggle", "ToggleGroup", "ToolCallCard", "Tooltip", "TreeSelect",
  "applyDesignKitTheme", "buildTheme", "cn", "themeToCss", "useDesignKitTheme",
];

const MIN_EXPORT_COUNT = 420;

const esm = await import(new URL("dist/index.js", root));
const require = createRequire(import.meta.url);
const cjs = require(fileURLToPath(new URL("dist/index.cjs", root)));

for (const name of expectedExports) {
  if (!(name in esm)) throw new Error(`Missing ESM export: ${name}`);
  if (!(name in cjs)) throw new Error(`Missing CommonJS export: ${name}`);
}

const actualCount = Object.keys(esm).length;
if (actualCount < MIN_EXPORT_COUNT) {
  throw new Error(`Expected at least ${MIN_EXPORT_COUNT} runtime exports, found ${actualCount}.`);
}

console.log(
  `Package artifacts verified (${actualCount} public runtime exports + ${themeIds.length} CSS theme exports).`
);
