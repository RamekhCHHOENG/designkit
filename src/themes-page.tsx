import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { CheckIcon, CopyIcon, MoonIcon, RotateCcwIcon, SparklesIcon, SunIcon } from "lucide-react";
import { ChartBarMultiple } from "@/charts/chart-bar-multiple";
import { ChartPieDonut } from "@/charts/chart-pie-donut";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDesignKitTheme } from "@/components/ui/theme-provider";
import {
  THEME_PRESETS,
  accents,
  bases,
  buildTheme,
  defaultOptions,
  getPresetContrast,
  getThemePreset,
  isHex,
  radii,
  themeToCss,
  type BaseName,
  type ChartMode,
  type ThemeOptions,
  type ThemePresetId,
} from "@/theme";

const STORAGE_KEY = "designkit-theme-custom";

function loadOptions(): ThemeOptions {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    if (stored && isHex(stored.accent) && stored.base in bases && typeof stored.radius === "number") {
      return { ...defaultOptions, ...stored };
    }
  } catch {
    // Storage blocked or corrupt -- fall back to defaults.
  }
  return defaultOptions;
}

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
        active ? "border-foreground bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

function Preview() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Create deployment</CardTitle>
          <CardDescription>Ship your React or Nuxt workspace in one click.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="theme-name">Project name</Label>
            <Input id="theme-name" placeholder="acme-dashboard" defaultValue="designkit-portal" />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="theme-terms" defaultChecked />
            <Label htmlFor="theme-terms">Enable automatic preview deployments</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="theme-notify" defaultChecked />
            <Label htmlFor="theme-notify">Instant release notifications</Label>
          </div>
          <Progress value={72} aria-label="Deployment build progress" />
        </CardContent>
        <CardFooter className="flex-wrap gap-2">
          <Button>Deploy</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Delete</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>System tokens &amp; surfaces</CardTitle>
          <CardDescription>Badges, tabs, alerts, focus rings and typography.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="destructive">Destructive</Badge>
          </div>
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="tokens">Tokens</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="pt-2 text-sm text-muted-foreground">
              Typography, corner radius, borders, and primary actions adapt immediately to the active theme preset.
            </TabsContent>
            <TabsContent value="analytics" className="pt-2 text-sm text-muted-foreground">
              Chart series below read <code className="rounded bg-muted px-1">--chart-1</code> through{" "}
              <code className="rounded bg-muted px-1">--chart-5</code>.
            </TabsContent>
            <TabsContent value="tokens" className="pt-2 text-sm text-muted-foreground">
              Every token is calibrated in perceptual OKLCH space for WCAG AA+ readability in light and dark modes.
            </TabsContent>
          </Tabs>
          <Alert>
            <SparklesIcon className="size-4" />
            <AlertTitle>Cross-framework ready</AlertTitle>
            <AlertDescription>
              Use the exact same CSS theme tokens in React, Next.js, Vite, Nuxt 4, and Vue 3 projects.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <ChartBarMultiple />
      <ChartPieDonut />
    </div>
  );
}

export function ThemesPage() {
  const { theme: siteTheme, setTheme: setSiteTheme } = useDesignKitTheme();
  const [selectedPreset, setSelectedPreset] = useState<ThemePresetId | "custom">(siteTheme);
  const [options, setOptions] = useState<ThemeOptions>(loadOptions);
  const [mode, setMode] = useState<"light" | "dark">("light");
  const [hexDraft, setHexDraft] = useState(options.accent);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setSelectedPreset(siteTheme);
  }, [siteTheme]);

  const activePreset = selectedPreset === "custom" ? null : getThemePreset(selectedPreset);
  const customTheme = useMemo(() => buildTheme(options), [options]);

  const theme = useMemo(() => {
    if (activePreset) {
      return {
        light: activePreset.light,
        dark: activePreset.dark,
        contrast: getPresetContrast(activePreset),
      };
    }
    return customTheme;
  }, [activePreset, customTheme]);

  const css = useMemo(() => themeToCss(theme), [theme]);

  const setCustom = (patch: Partial<ThemeOptions>) => {
    setSelectedPreset("custom");
    setOptions((prev) => ({ ...prev, ...patch }));
  };

  const pickPreset = (id: ThemePresetId) => {
    const preset = getThemePreset(id);
    setSelectedPreset(id);
    setOptions(preset.options);
    setHexDraft(preset.options.accent);
    setSiteTheme(id);
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(options));
    } catch {
      // Storage blocked
    }
    setHexDraft(options.accent);
  }, [options]);

  const ratio = theme.contrast[mode];
  const previewStyle = theme[mode] as CSSProperties;
  const presetIdForSnippet: ThemePresetId = activePreset ? activePreset.id : "apple";

  const reactSnippet = activePreset
    ? `// Option 1: Drop-in theme stylesheet (React / Next.js / Vite)
import "@ramekhchhoeng/designkit/styles.css";
import "@ramekhchhoeng/designkit/themes/${presetIdForSnippet}.css";

// Option 2: Dynamic multi-theme switching with DesignKitThemeProvider
import { DesignKitThemeProvider, ThemePresetPicker } from "@ramekhchhoeng/designkit";
import "@ramekhchhoeng/designkit/styles.css";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <DesignKitThemeProvider defaultTheme="${presetIdForSnippet}">
      {children}
    </DesignKitThemeProvider>
  );
}`
    : `/* Paste the custom CSS variables tab into your global stylesheet (src/index.css or app/globals.css) */`;

  const nuxtSnippet = activePreset
    ? `// 1. nuxt.config.ts — load DesignKit theme CSS
export default defineNuxtConfig({
  css: [
    "~/assets/css/tailwind.css",
    "@ramekhchhoeng/designkit/themes/${presetIdForSnippet}.css",
  ],
});

// 2. Or enable instant switching across all 8 themes with data-theme:
// In app.vue or layout:
useHead({
  htmlAttrs: { "data-theme": "${presetIdForSnippet}" },
});`
    : `/* Paste the custom CSS variables tab into app/assets/css/tailwind.css */`;

  const copySnippet = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="flex flex-col">
      <section className="border-b">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-3 px-6 py-12 text-center md:py-16">
          <Badge variant="secondary" className="rounded-full px-3 py-0.5 text-xs">
            8 Curated Design Systems · React &amp; Nuxt/Vue Ready
          </Badge>
          <h1 className="text-4xl leading-tight font-semibold tracking-tight text-balance lg:text-5xl">
            Design System Themes
          </h1>
          <p className="max-w-2xl text-base text-balance text-muted-foreground sm:text-lg">
            Switch instantly between Apple Cupertino HIG, Vercel Geist, Linear, Stripe, Supabase, GitHub Primer,
            Raycast, or craft your own OKLCH theme — then drop it into any React or Nuxt project.
          </p>
        </div>
      </section>

      {/* Curated Presets Showcase Grid */}
      <section className="border-b bg-muted/20">
        <div className="mx-auto w-full max-w-screen-2xl px-4 py-6 lg:px-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">Curated Presets</h2>
              <p className="text-xs text-muted-foreground">
                Clicking a preset applies it live across this entire docs site and updates the export snippets below.
              </p>
            </div>
            <span className="text-xs text-muted-foreground">
              Active site theme:{" "}
              <strong className="font-semibold text-foreground">{getThemePreset(siteTheme).name}</strong>
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {THEME_PRESETS.map((preset) => {
              const isSelected = selectedPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => pickPreset(preset.id)}
                  className={`group flex flex-col gap-2.5 rounded-xl border bg-card p-3.5 text-left transition-all hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isSelected ? "border-primary ring-2 ring-primary/30 shadow-sm" : "border-border"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        aria-hidden="true"
                        className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-border/80 shadow-2xs"
                        style={{ backgroundColor: preset.preview.lightBg }}
                      >
                        <span
                          className="size-3.5 rounded-full"
                          style={{ backgroundColor: preset.preview.lightAccent }}
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-semibold text-foreground">{preset.name}</span>
                          <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                            {preset.badge}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                      <span
                        className="size-3.5 rounded-full border border-border/80"
                        title="Light canvas"
                        style={{ backgroundColor: preset.preview.lightBg }}
                      />
                      <span
                        className="size-3.5 rounded-full border border-border/80"
                        title="Dark canvas"
                        style={{ backgroundColor: preset.preview.darkBg }}
                      />
                      <span
                        className="size-3.5 rounded-full border border-border/80"
                        title="Dark accent"
                        style={{ backgroundColor: preset.preview.darkAccent }}
                      />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{preset.tagline}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-screen-2xl gap-8 px-4 py-8 lg:grid-cols-[320px_1fr] lg:px-6">
        <aside className="flex flex-col gap-6 lg:sticky lg:top-20 lg:h-fit">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Fine-tune tokens
            </span>
            {selectedPreset === "custom" && (
              <Badge variant="outline" className="text-[10px]">
                Custom
              </Badge>
            )}
          </div>

          <Field label="Accent color">
            <div className="flex flex-wrap gap-2">
              {accents.map((accent) => (
                <button
                  key={accent.name}
                  type="button"
                  title={accent.name}
                  aria-label={accent.name}
                  aria-pressed={options.accent.toLowerCase() === accent.hex}
                  onClick={() => setCustom({ accent: accent.hex })}
                  className={`size-7 rounded-full border-2 transition-transform hover:scale-110 ${
                    options.accent.toLowerCase() === accent.hex ? "border-foreground" : "border-transparent"
                  }`}
                  style={{ backgroundColor: accent.hex }}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label="Custom accent color"
                value={options.accent}
                onChange={(event) => setCustom({ accent: event.target.value })}
                className="size-9 cursor-pointer rounded-md border bg-transparent p-0.5"
              />
              <Input
                aria-label="Accent hex value"
                value={hexDraft}
                maxLength={7}
                onChange={(event) => {
                  setHexDraft(event.target.value);
                  if (isHex(event.target.value)) setCustom({ accent: event.target.value.toLowerCase() });
                }}
                className="h-9 w-28 font-mono text-xs"
              />
            </div>
          </Field>

          <Field label="Base gray">
            <div className="flex flex-wrap gap-2">
              {(Object.keys(bases) as BaseName[]).map((name) => (
                <Choice key={name} active={options.base === name} onClick={() => setCustom({ base: name })}>
                  {bases[name].label}
                </Choice>
              ))}
            </div>
          </Field>

          <Field label="Radius">
            <div className="flex flex-wrap gap-2">
              {radii.map((radius) => (
                <Choice key={radius} active={options.radius === radius} onClick={() => setCustom({ radius })}>
                  {radius === 0.625 ? "0.625 (default)" : radius}
                </Choice>
              ))}
            </div>
          </Field>

          <Field label="Chart colors">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["ramp", "Accent ramp"],
                  ["multicolor", "Multicolor"],
                ] as [ChartMode, string][]
              ).map(([value, label]) => (
                <Choice key={value} active={options.charts === value} onClick={() => setCustom({ charts: value })}>
                  {label}
                </Choice>
              ))}
            </div>
          </Field>

          <div className="flex items-center gap-2 text-xs text-muted-foreground" data-testid="contrast">
            Primary contrast:
            <span className="font-mono font-medium text-foreground">{ratio.toFixed(2)}:1</span>
            <Badge variant={ratio >= 4.5 ? "secondary" : "destructive"}>
              {ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : "Low contrast"}
            </Badge>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => pickPreset("default")}
            className="w-fit"
          >
            <RotateCcwIcon /> Reset to Default
          </Button>
        </aside>

        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-medium text-muted-foreground">Live Preview</h2>
              {activePreset && (
                <Badge variant="outline" className="text-[11px]">
                  {activePreset.name} · {activePreset.badge}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1 rounded-full border p-0.5">
              {(["light", "dark"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mode === m}
                  onClick={() => setMode(m)}
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                    mode === m ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {m === "light" ? <SunIcon className="size-3.5" /> : <MoonIcon className="size-3.5" />}
                  {m === "light" ? "Light" : "Dark"}
                </button>
              ))}
            </div>
          </div>

          <div
            data-testid="theme-preview"
            data-theme={activePreset ? activePreset.id : undefined}
            className={`rounded-xl border bg-background p-4 text-foreground md:p-6 transition-colors ${mode === "dark" ? "dark" : ""}`}
            style={{
              ...previewStyle,
              fontFamily: activePreset?.fontSans,
            }}
          >
            <Preview />
          </div>

          <section className="flex flex-col gap-3">
            <Tabs defaultValue="css">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <TabsList>
                  <TabsTrigger value="css">CSS Variables</TabsTrigger>
                  <TabsTrigger value="react">React / Next.js</TabsTrigger>
                  <TabsTrigger value="nuxt">Nuxt / Vue</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="css" className="mt-3 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    Paste over <code className="rounded bg-muted px-1 py-0.5">:root</code> and{" "}
                    <code className="rounded bg-muted px-1 py-0.5">.dark</code> in your global CSS.
                  </p>
                  <Button size="sm" onClick={() => copySnippet("css", css)}>
                    {copiedKey === "css" ? <CheckIcon /> : <CopyIcon />}
                    {copiedKey === "css" ? "Copied" : "Copy CSS"}
                  </Button>
                </div>
                <pre
                  data-testid="theme-css"
                  className="max-h-[26rem] overflow-auto rounded-xl border bg-muted/40 p-4 text-xs leading-relaxed"
                >
                  <code>{css}</code>
                </pre>
              </TabsContent>

              <TabsContent value="react" className="mt-3 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    Drop into any React 18/19, Next.js App Router, or Vite app.
                  </p>
                  <Button size="sm" onClick={() => copySnippet("react", reactSnippet)}>
                    {copiedKey === "react" ? <CheckIcon /> : <CopyIcon />}
                    {copiedKey === "react" ? "Copied" : "Copy React"}
                  </Button>
                </div>
                <pre className="max-h-[26rem] overflow-auto rounded-xl border bg-muted/40 p-4 text-xs leading-relaxed">
                  <code>{reactSnippet}</code>
                </pre>
              </TabsContent>

              <TabsContent value="nuxt" className="mt-3 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    Drop into any Nuxt 3/4 or Vue 3 app using DesignKit tokens.
                  </p>
                  <Button size="sm" onClick={() => copySnippet("nuxt", nuxtSnippet)}>
                    {copiedKey === "nuxt" ? <CheckIcon /> : <CopyIcon />}
                    {copiedKey === "nuxt" ? "Copied" : "Copy Nuxt"}
                  </Button>
                </div>
                <pre className="max-h-[26rem] overflow-auto rounded-xl border bg-muted/40 p-4 text-xs leading-relaxed">
                  <code>{nuxtSnippet}</code>
                </pre>
              </TabsContent>
            </Tabs>
          </section>
        </div>
      </div>
    </div>
  );
}
