// Unified DesignKit Theme Engine & Curated Design System Presets.
// Shared across React (@ramekhchhoeng/designkit) and Vue/Nuxt (shadcn-vue).
// Turns curated design system presets (Apple, Vercel, Linear, Stripe, Supabase,
// GitHub, Raycast, Default) or custom OKLCH parameters into semantic CSS tokens.

export interface Oklch {
  l: number
  c: number
  h: number
}

export type BaseName = "neutral" | "zinc" | "slate" | "stone"
export type ChartMode = "ramp" | "multicolor"
export type TokenMap = Record<string, string>

export type ThemePresetId =
  | "default"
  | "apple"
  | "vercel"
  | "linear"
  | "stripe"
  | "supabase"
  | "github"
  | "raycast"

export interface ThemeOptions {
  /** Accent color as #rrggbb. */
  accent: string
  base: BaseName
  /** Corner radius in rem. */
  radius: number
  charts: ChartMode
}

export interface Theme {
  light: TokenMap
  dark: TokenMap
  /** Contrast of the primary color against its foreground, per mode. */
  contrast: { light: number; dark: number }
}

export interface ThemePreset {
  id: ThemePresetId
  name: string
  tagline: string
  description: string
  badge: string
  fontSans: string
  fontMono: string
  preview: {
    lightBg: string
    lightSurface: string
    lightAccent: string
    darkBg: string
    darkSurface: string
    darkAccent: string
  }
  options: ThemeOptions
  light: TokenMap
  dark: TokenMap
  /** Optional extra CSS scoped to `[data-theme="<id>"]` for signature visual craft. */
  signatureCss?: string
}

// --- Color math (sRGB <-> OKLCH, https://bottosson.github.io/posts/oklab/) --------

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const fromLinear = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

export function isHex(value: string) {
  return /^#[0-9a-f]{6}$/i.test(value)
}

export function hexToOklch(hex: string): Oklch {
  const [r, g, b] = [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255)) as [number, number, number]
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const c = Math.hypot(a, bb)
  return { l: L, c, h: c < 1e-4 ? 0 : ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360 }
}

/** Parse an `oklch(L C H)` or `oklch(L C H / A%)` token into its OKLCH components. */
export function parseOklch(value: string): Oklch | null {
  const m = value.match(/oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/i)
  if (!m) return null
  return { l: Number(m[1]), c: Number(m[2]), h: Number(m[3]) }
}

/** Linear-light sRGB for an OKLCH color, clipped to the gamut. */
function oklchToLinearRgb({ l, c, h }: Oklch): [number, number, number] {
  const a = c * Math.cos((h * Math.PI) / 180)
  const b = c * Math.sin((h * Math.PI) / 180)
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    clamp(4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_, 0, 1),
    clamp(-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_, 0, 1),
    clamp(-0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_, 0, 1),
  ]
}

export function oklchToHex(color: Oklch) {
  return (
    "#" +
    oklchToLinearRgb(color)
      .map((v) => Math.round(fromLinear(v) * 255).toString(16).padStart(2, "0"))
      .join("")
  )
}

/** WCAG contrast ratio between two OKLCH colors. */
export function contrastRatio(a: Oklch, b: Oklch) {
  const luminance = (color: Oklch) => {
    const [r, g, bl] = oklchToLinearRgb(color)
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

const num = (v: number, digits: number) => String(Number(v.toFixed(digits)))

export function formatOklch({ l, c, h }: Oklch, alpha?: number) {
  const chroma = c < 0.0005 ? "0" : num(c, 3)
  const hue = c < 0.0005 ? "" : ` ${num(h, 1)}`
  return `oklch(${num(l, 3)} ${chroma}${c < 0.0005 ? " 0" : hue}${alpha === undefined ? "" : ` / ${alpha}%`})`
}

// --- Custom Builder Presets -------------------------------------------------------

export const accents = [
  { name: "Neutral", hex: "#262626" },
  { name: "Apple Blue", hex: "#0071e3" },
  { name: "Vercel Black", hex: "#000000" },
  { name: "Linear Indigo", hex: "#5e6ad2" },
  { name: "Stripe Blurple", hex: "#635bff" },
  { name: "Supabase Emerald", hex: "#10b981" },
  { name: "Rose", hex: "#e11d48" },
  { name: "Orange", hex: "#ea580c" },
  { name: "Amber", hex: "#d97706" },
  { name: "Teal", hex: "#0d9488" },
] as const

/** Hue / chroma used to tint the grays. */
export const bases: Record<BaseName, { label: string; h: number; c: number }> = {
  neutral: { label: "Neutral", h: 0, c: 0 },
  zinc: { label: "Zinc", h: 286, c: 0.01 },
  slate: { label: "Slate", h: 255, c: 0.025 },
  stone: { label: "Stone", h: 60, c: 0.01 },
}

export const radii = [0, 0.375, 0.5, 0.625, 0.75, 1] as const

export const defaultOptions: ThemeOptions = { accent: "#262626", base: "neutral", radius: 0.625, charts: "ramp" }

// --- Curated Design System Theme Presets ------------------------------------------

const GEIST_SANS = "'Geist Variable', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
const APPLE_SANS = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', 'Helvetica Neue', system-ui, sans-serif"
const SYSTEM_MONO = "ui-monospace, 'SFMono-Regular', 'Geist Mono', Menlo, Monaco, Consolas, monospace"

export const THEME_PRESETS: readonly ThemePreset[] = [
  {
    id: "default",
    name: "DesignKit",
    tagline: "Balanced Nova neutral system",
    description: "Clean neutral monochrome foundation with Geist typography and balanced 10px corners.",
    badge: "Default",
    fontSans: GEIST_SANS,
    fontMono: SYSTEM_MONO,
    preview: {
      lightBg: "#ffffff",
      lightSurface: "#f5f5f5",
      lightAccent: "#171717",
      darkBg: "#0a0a0a",
      darkSurface: "#171717",
      darkAccent: "#e5e5e5",
    },
    options: { accent: "#262626", base: "neutral", radius: 0.625, charts: "ramp" },
    light: {
      "--radius": "0.625rem",
      "--font-sans": GEIST_SANS,
      "--background": "oklch(1 0 0)",
      "--foreground": "oklch(0.145 0 0)",
      "--card": "oklch(1 0 0)",
      "--card-foreground": "oklch(0.145 0 0)",
      "--popover": "oklch(1 0 0)",
      "--popover-foreground": "oklch(0.145 0 0)",
      "--primary": "oklch(0.205 0 0)",
      "--primary-foreground": "oklch(0.985 0 0)",
      "--secondary": "oklch(0.97 0 0)",
      "--secondary-foreground": "oklch(0.205 0 0)",
      "--muted": "oklch(0.97 0 0)",
      "--muted-foreground": "oklch(0.556 0 0)",
      "--accent": "oklch(0.97 0 0)",
      "--accent-foreground": "oklch(0.205 0 0)",
      "--destructive": "oklch(0.577 0.245 27.325)",
      "--destructive-foreground": "oklch(0.985 0 0)",
      "--border": "oklch(0.922 0 0)",
      "--input": "oklch(0.922 0 0)",
      "--ring": "oklch(0.708 0 0)",
      "--chart-1": "oklch(0.87 0 0)",
      "--chart-2": "oklch(0.556 0 0)",
      "--chart-3": "oklch(0.439 0 0)",
      "--chart-4": "oklch(0.371 0 0)",
      "--chart-5": "oklch(0.269 0 0)",
      "--sidebar": "oklch(0.985 0 0)",
      "--sidebar-foreground": "oklch(0.145 0 0)",
      "--sidebar-primary": "oklch(0.205 0 0)",
      "--sidebar-primary-foreground": "oklch(0.985 0 0)",
      "--sidebar-accent": "oklch(0.97 0 0)",
      "--sidebar-accent-foreground": "oklch(0.205 0 0)",
      "--sidebar-border": "oklch(0.922 0 0)",
      "--sidebar-ring": "oklch(0.708 0 0)",
    },
    dark: {
      "--radius": "0.625rem",
      "--font-sans": GEIST_SANS,
      "--background": "oklch(0.145 0 0)",
      "--foreground": "oklch(0.985 0 0)",
      "--card": "oklch(0.205 0 0)",
      "--card-foreground": "oklch(0.985 0 0)",
      "--popover": "oklch(0.205 0 0)",
      "--popover-foreground": "oklch(0.985 0 0)",
      "--primary": "oklch(0.922 0 0)",
      "--primary-foreground": "oklch(0.205 0 0)",
      "--secondary": "oklch(0.269 0 0)",
      "--secondary-foreground": "oklch(0.985 0 0)",
      "--muted": "oklch(0.269 0 0)",
      "--muted-foreground": "oklch(0.708 0 0)",
      "--accent": "oklch(0.269 0 0)",
      "--accent-foreground": "oklch(0.985 0 0)",
      "--destructive": "oklch(0.704 0.191 22.216)",
      "--destructive-foreground": "oklch(0.985 0 0)",
      "--border": "oklch(1 0 0 / 10%)",
      "--input": "oklch(1 0 0 / 15%)",
      "--ring": "oklch(0.556 0 0)",
      "--chart-1": "oklch(0.87 0 0)",
      "--chart-2": "oklch(0.556 0 0)",
      "--chart-3": "oklch(0.439 0 0)",
      "--chart-4": "oklch(0.371 0 0)",
      "--chart-5": "oklch(0.269 0 0)",
      "--sidebar": "oklch(0.205 0 0)",
      "--sidebar-foreground": "oklch(0.985 0 0)",
      "--sidebar-primary": "oklch(0.488 0.243 264.376)",
      "--sidebar-primary-foreground": "oklch(0.985 0 0)",
      "--sidebar-accent": "oklch(0.269 0 0)",
      "--sidebar-accent-foreground": "oklch(0.985 0 0)",
      "--sidebar-border": "oklch(1 0 0 / 10%)",
      "--sidebar-ring": "oklch(0.556 0 0)",
    },
  },
  {
    id: "apple",
    name: "Apple",
    tagline: "Cupertino HIG · Liquid Glass & SF Pro",
    description: "Authentic macOS & iOS Human Interface Guidelines with SF Pro typography, Apple System Blue, continuous 12px corners, and soft layered surfaces.",
    badge: "HIG",
    fontSans: APPLE_SANS,
    fontMono: SYSTEM_MONO,
    preview: {
      lightBg: "#f5f5f7",
      lightSurface: "#ffffff",
      lightAccent: "#0066dc",
      darkBg: "#0a0a0c",
      darkSurface: "#1c1c1e",
      darkAccent: "#0a84ff",
    },
    options: { accent: "#0071e3", base: "zinc", radius: 0.75, charts: "multicolor" },
    light: {
      "--radius": "0.75rem",
      "--font-sans": APPLE_SANS,
      "--background": "oklch(0.976 0.002 260)",
      "--foreground": "oklch(0.18 0.005 260)",
      "--card": "oklch(1 0 0)",
      "--card-foreground": "oklch(0.18 0.005 260)",
      "--popover": "oklch(1 0 0 / 92%)",
      "--popover-foreground": "oklch(0.18 0.005 260)",
      "--primary": "oklch(0.535 0.215 256)",
      "--primary-foreground": "oklch(0.99 0 0)",
      "--secondary": "oklch(0.946 0.004 260)",
      "--secondary-foreground": "oklch(0.21 0.006 260)",
      "--muted": "oklch(0.952 0.003 260)",
      "--muted-foreground": "oklch(0.495 0.008 260)",
      "--accent": "oklch(0.94 0.015 256)",
      "--accent-foreground": "oklch(0.21 0.006 260)",
      "--destructive": "oklch(0.58 0.235 25)",
      "--destructive-foreground": "oklch(0.99 0 0)",
      "--border": "oklch(0.895 0.004 260)",
      "--input": "oklch(0.885 0.005 260)",
      "--ring": "oklch(0.56 0.21 256)",
      "--chart-1": "oklch(0.56 0.215 256)",
      "--chart-2": "oklch(0.65 0.185 148)",
      "--chart-3": "oklch(0.71 0.185 52)",
      "--chart-4": "oklch(0.61 0.205 305)",
      "--chart-5": "oklch(0.63 0.215 10)",
      "--sidebar": "oklch(0.962 0.003 260)",
      "--sidebar-foreground": "oklch(0.18 0.005 260)",
      "--sidebar-primary": "oklch(0.535 0.215 256)",
      "--sidebar-primary-foreground": "oklch(0.99 0 0)",
      "--sidebar-accent": "oklch(0.925 0.012 256)",
      "--sidebar-accent-foreground": "oklch(0.18 0.005 260)",
      "--sidebar-border": "oklch(0.895 0.004 260)",
      "--sidebar-ring": "oklch(0.56 0.21 256)",
    },
    dark: {
      "--radius": "0.75rem",
      "--font-sans": APPLE_SANS,
      "--background": "oklch(0.115 0.004 260)",
      "--foreground": "oklch(0.97 0.002 260)",
      "--card": "oklch(0.185 0.006 260)",
      "--card-foreground": "oklch(0.97 0.002 260)",
      "--popover": "oklch(0.205 0.007 260 / 92%)",
      "--popover-foreground": "oklch(0.97 0.002 260)",
      "--primary": "oklch(0.66 0.185 255)",
      "--primary-foreground": "oklch(0.115 0.004 260)",
      "--secondary": "oklch(0.245 0.007 260)",
      "--secondary-foreground": "oklch(0.96 0.002 260)",
      "--muted": "oklch(0.23 0.006 260)",
      "--muted-foreground": "oklch(0.68 0.008 260)",
      "--accent": "oklch(0.265 0.025 256)",
      "--accent-foreground": "oklch(0.97 0.002 260)",
      "--destructive": "oklch(0.66 0.215 24)",
      "--destructive-foreground": "oklch(0.99 0 0)",
      "--border": "oklch(1 0 0 / 12%)",
      "--input": "oklch(1 0 0 / 16%)",
      "--ring": "oklch(0.66 0.185 255)",
      "--chart-1": "oklch(0.66 0.19 255)",
      "--chart-2": "oklch(0.70 0.175 148)",
      "--chart-3": "oklch(0.75 0.175 55)",
      "--chart-4": "oklch(0.68 0.195 305)",
      "--chart-5": "oklch(0.69 0.205 12)",
      "--sidebar": "oklch(0.155 0.005 260)",
      "--sidebar-foreground": "oklch(0.97 0.002 260)",
      "--sidebar-primary": "oklch(0.66 0.185 255)",
      "--sidebar-primary-foreground": "oklch(0.115 0.004 260)",
      "--sidebar-accent": "oklch(0.24 0.015 256)",
      "--sidebar-accent-foreground": "oklch(0.97 0.002 260)",
      "--sidebar-border": "oklch(1 0 0 / 12%)",
      "--sidebar-ring": "oklch(0.66 0.185 255)",
    },
    signatureCss: `[data-theme="apple"] [data-slot="card"],
.theme-apple [data-slot="card"] {
  box-shadow: 0 1px 2px oklch(0 0 0 / 4%), 0 6px 20px oklch(0 0 0 / 4%);
}
[data-theme="apple"] [data-slot="popover-content"],
[data-theme="apple"] [data-slot="dropdown-menu-content"],
[data-theme="apple"] [data-slot="select-content"],
.theme-apple [data-slot="popover-content"] {
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
}`,
  },
  {
    id: "vercel",
    name: "Vercel",
    tagline: "Geist · High-contrast monochrome precision",
    description: "Architectural stark black-and-white contrast, pure obsidian dark surfaces, crisp 6px corners, hairline borders, and Geist Blue focus rings.",
    badge: "Geist",
    fontSans: GEIST_SANS,
    fontMono: SYSTEM_MONO,
    preview: {
      lightBg: "#ffffff",
      lightSurface: "#fafafa",
      lightAccent: "#000000",
      darkBg: "#000000",
      darkSurface: "#0a0a0a",
      darkAccent: "#ffffff",
    },
    options: { accent: "#000000", base: "neutral", radius: 0.375, charts: "multicolor" },
    light: {
      "--radius": "0.375rem",
      "--font-sans": GEIST_SANS,
      "--background": "oklch(1 0 0)",
      "--foreground": "oklch(0 0 0)",
      "--card": "oklch(1 0 0)",
      "--card-foreground": "oklch(0 0 0)",
      "--popover": "oklch(1 0 0)",
      "--popover-foreground": "oklch(0 0 0)",
      "--primary": "oklch(0 0 0)",
      "--primary-foreground": "oklch(1 0 0)",
      "--secondary": "oklch(0.968 0 0)",
      "--secondary-foreground": "oklch(0.14 0 0)",
      "--muted": "oklch(0.968 0 0)",
      "--muted-foreground": "oklch(0.47 0 0)",
      "--accent": "oklch(0.955 0 0)",
      "--accent-foreground": "oklch(0 0 0)",
      "--destructive": "oklch(0.56 0.24 25)",
      "--destructive-foreground": "oklch(1 0 0)",
      "--border": "oklch(0.91 0 0)",
      "--input": "oklch(0.89 0 0)",
      "--ring": "oklch(0.56 0.22 258)",
      "--chart-1": "oklch(0.56 0.22 258)",
      "--chart-2": "oklch(0.75 0.14 176)",
      "--chart-3": "oklch(0.52 0.24 303)",
      "--chart-4": "oklch(0.62 0.26 355)",
      "--chart-5": "oklch(0.76 0.17 75)",
      "--sidebar": "oklch(0.985 0 0)",
      "--sidebar-foreground": "oklch(0 0 0)",
      "--sidebar-primary": "oklch(0 0 0)",
      "--sidebar-primary-foreground": "oklch(1 0 0)",
      "--sidebar-accent": "oklch(0.955 0 0)",
      "--sidebar-accent-foreground": "oklch(0 0 0)",
      "--sidebar-border": "oklch(0.91 0 0)",
      "--sidebar-ring": "oklch(0.56 0.22 258)",
    },
    dark: {
      "--radius": "0.375rem",
      "--font-sans": GEIST_SANS,
      "--background": "oklch(0 0 0)",
      "--foreground": "oklch(0.945 0 0)",
      "--card": "oklch(0.115 0 0)",
      "--card-foreground": "oklch(0.945 0 0)",
      "--popover": "oklch(0.115 0 0)",
      "--popover-foreground": "oklch(0.945 0 0)",
      "--primary": "oklch(1 0 0)",
      "--primary-foreground": "oklch(0 0 0)",
      "--secondary": "oklch(0.185 0 0)",
      "--secondary-foreground": "oklch(0.945 0 0)",
      "--muted": "oklch(0.175 0 0)",
      "--muted-foreground": "oklch(0.65 0 0)",
      "--accent": "oklch(0.205 0 0)",
      "--accent-foreground": "oklch(0.98 0 0)",
      "--destructive": "oklch(0.64 0.22 24)",
      "--destructive-foreground": "oklch(1 0 0)",
      "--border": "oklch(1 0 0 / 14%)",
      "--input": "oklch(1 0 0 / 18%)",
      "--ring": "oklch(0.64 0.20 256)",
      "--chart-1": "oklch(0.64 0.20 256)",
      "--chart-2": "oklch(0.80 0.14 176)",
      "--chart-3": "oklch(0.64 0.22 303)",
      "--chart-4": "oklch(0.67 0.24 355)",
      "--chart-5": "oklch(0.80 0.16 78)",
      "--sidebar": "oklch(0.08 0 0)",
      "--sidebar-foreground": "oklch(0.945 0 0)",
      "--sidebar-primary": "oklch(1 0 0)",
      "--sidebar-primary-foreground": "oklch(0 0 0)",
      "--sidebar-accent": "oklch(0.185 0 0)",
      "--sidebar-accent-foreground": "oklch(0.98 0 0)",
      "--sidebar-border": "oklch(1 0 0 / 14%)",
      "--sidebar-ring": "oklch(0.64 0.20 256)",
    },
    signatureCss: `[data-theme="vercel"] [data-slot="card"],
.theme-vercel [data-slot="card"] {
  box-shadow: none;
}`,
  },
  {
    id: "linear",
    name: "Linear",
    tagline: "Precision craft · Indigo & cool obsidian",
    description: "Designed for high-velocity SaaS and engineering workspaces with luminous Linear Indigo accents and crisp slate layering.",
    badge: "SaaS",
    fontSans: GEIST_SANS,
    fontMono: SYSTEM_MONO,
    preview: {
      lightBg: "#f8f9fb",
      lightSurface: "#ffffff",
      lightAccent: "#5e6ad2",
      darkBg: "#0b0c10",
      darkSurface: "#14161e",
      darkAccent: "#7e8bf0",
    },
    options: { accent: "#5e6ad2", base: "slate", radius: 0.5, charts: "multicolor" },
    light: {
      "--radius": "0.5rem",
      "--font-sans": GEIST_SANS,
      "--background": "oklch(0.982 0.004 268)",
      "--foreground": "oklch(0.18 0.015 268)",
      "--card": "oklch(1 0 0)",
      "--card-foreground": "oklch(0.18 0.015 268)",
      "--popover": "oklch(1 0 0)",
      "--popover-foreground": "oklch(0.18 0.015 268)",
      "--primary": "oklch(0.51 0.19 272)",
      "--primary-foreground": "oklch(0.99 0 0)",
      "--secondary": "oklch(0.95 0.008 268)",
      "--secondary-foreground": "oklch(0.22 0.018 268)",
      "--muted": "oklch(0.955 0.007 268)",
      "--muted-foreground": "oklch(0.49 0.018 268)",
      "--accent": "oklch(0.94 0.02 272)",
      "--accent-foreground": "oklch(0.22 0.018 268)",
      "--destructive": "oklch(0.57 0.22 25)",
      "--destructive-foreground": "oklch(0.99 0 0)",
      "--border": "oklch(0.905 0.01 268)",
      "--input": "oklch(0.895 0.012 268)",
      "--ring": "oklch(0.56 0.18 272)",
      "--chart-1": "oklch(0.55 0.19 272)",
      "--chart-2": "oklch(0.64 0.16 230)",
      "--chart-3": "oklch(0.62 0.19 305)",
      "--chart-4": "oklch(0.66 0.15 175)",
      "--chart-5": "oklch(0.64 0.20 12)",
      "--sidebar": "oklch(0.968 0.006 268)",
      "--sidebar-foreground": "oklch(0.18 0.015 268)",
      "--sidebar-primary": "oklch(0.51 0.19 272)",
      "--sidebar-primary-foreground": "oklch(0.99 0 0)",
      "--sidebar-accent": "oklch(0.935 0.018 272)",
      "--sidebar-accent-foreground": "oklch(0.18 0.015 268)",
      "--sidebar-border": "oklch(0.905 0.01 268)",
      "--sidebar-ring": "oklch(0.56 0.18 272)",
    },
    dark: {
      "--radius": "0.5rem",
      "--font-sans": GEIST_SANS,
      "--background": "oklch(0.13 0.012 268)",
      "--foreground": "oklch(0.955 0.006 268)",
      "--card": "oklch(0.175 0.015 268)",
      "--card-foreground": "oklch(0.955 0.006 268)",
      "--popover": "oklch(0.19 0.016 268)",
      "--popover-foreground": "oklch(0.955 0.006 268)",
      "--primary": "oklch(0.71 0.16 272)",
      "--primary-foreground": "oklch(0.13 0.012 268)",
      "--secondary": "oklch(0.225 0.018 268)",
      "--secondary-foreground": "oklch(0.94 0.008 268)",
      "--muted": "oklch(0.215 0.016 268)",
      "--muted-foreground": "oklch(0.67 0.016 268)",
      "--accent": "oklch(0.25 0.032 272)",
      "--accent-foreground": "oklch(0.96 0.006 268)",
      "--destructive": "oklch(0.67 0.195 23)",
      "--destructive-foreground": "oklch(0.99 0 0)",
      "--border": "oklch(0.85 0.02 268 / 12%)",
      "--input": "oklch(0.85 0.02 268 / 16%)",
      "--ring": "oklch(0.71 0.16 272)",
      "--chart-1": "oklch(0.71 0.16 272)",
      "--chart-2": "oklch(0.72 0.14 228)",
      "--chart-3": "oklch(0.70 0.17 305)",
      "--chart-4": "oklch(0.73 0.14 175)",
      "--chart-5": "oklch(0.71 0.18 14)",
      "--sidebar": "oklch(0.15 0.014 268)",
      "--sidebar-foreground": "oklch(0.955 0.006 268)",
      "--sidebar-primary": "oklch(0.71 0.16 272)",
      "--sidebar-primary-foreground": "oklch(0.13 0.012 268)",
      "--sidebar-accent": "oklch(0.23 0.026 272)",
      "--sidebar-accent-foreground": "oklch(0.955 0.006 268)",
      "--sidebar-border": "oklch(0.85 0.02 268 / 12%)",
      "--sidebar-ring": "oklch(0.71 0.16 272)",
    },
  },
  {
    id: "stripe",
    name: "Stripe",
    tagline: "Fintech polish · Blurple & deep navy ink",
    description: "Trust-inspiring financial dashboard aesthetic with Stripe Blurple primaries, slate-navy typography, and crisp elevated cards.",
    badge: "Fintech",
    fontSans: GEIST_SANS,
    fontMono: SYSTEM_MONO,
    preview: {
      lightBg: "#f6f9fc",
      lightSurface: "#ffffff",
      lightAccent: "#635bff",
      darkBg: "#0a101d",
      darkSurface: "#111a2e",
      darkAccent: "#8b85ff",
    },
    options: { accent: "#635bff", base: "slate", radius: 0.5, charts: "multicolor" },
    light: {
      "--radius": "0.5rem",
      "--font-sans": GEIST_SANS,
      "--background": "oklch(0.978 0.006 245)",
      "--foreground": "oklch(0.24 0.055 250)",
      "--card": "oklch(1 0 0)",
      "--card-foreground": "oklch(0.24 0.055 250)",
      "--popover": "oklch(1 0 0)",
      "--popover-foreground": "oklch(0.24 0.055 250)",
      "--primary": "oklch(0.50 0.24 274)",
      "--primary-foreground": "oklch(0.99 0 0)",
      "--secondary": "oklch(0.945 0.01 248)",
      "--secondary-foreground": "oklch(0.26 0.05 250)",
      "--muted": "oklch(0.952 0.008 248)",
      "--muted-foreground": "oklch(0.49 0.032 250)",
      "--accent": "oklch(0.935 0.022 274)",
      "--accent-foreground": "oklch(0.24 0.055 250)",
      "--destructive": "oklch(0.57 0.23 22)",
      "--destructive-foreground": "oklch(0.99 0 0)",
      "--border": "oklch(0.895 0.012 248)",
      "--input": "oklch(0.885 0.014 248)",
      "--ring": "oklch(0.54 0.23 274)",
      "--chart-1": "oklch(0.54 0.24 274)",
      "--chart-2": "oklch(0.75 0.14 210)",
      "--chart-3": "oklch(0.72 0.16 160)",
      "--chart-4": "oklch(0.76 0.16 75)",
      "--chart-5": "oklch(0.64 0.21 18)",
      "--sidebar": "oklch(0.965 0.008 245)",
      "--sidebar-foreground": "oklch(0.24 0.055 250)",
      "--sidebar-primary": "oklch(0.50 0.24 274)",
      "--sidebar-primary-foreground": "oklch(0.99 0 0)",
      "--sidebar-accent": "oklch(0.93 0.02 274)",
      "--sidebar-accent-foreground": "oklch(0.24 0.055 250)",
      "--sidebar-border": "oklch(0.895 0.012 248)",
      "--sidebar-ring": "oklch(0.54 0.23 274)",
    },
    dark: {
      "--radius": "0.5rem",
      "--font-sans": GEIST_SANS,
      "--background": "oklch(0.145 0.025 258)",
      "--foreground": "oklch(0.96 0.008 248)",
      "--card": "oklch(0.195 0.03 258)",
      "--card-foreground": "oklch(0.96 0.008 248)",
      "--popover": "oklch(0.21 0.032 258)",
      "--popover-foreground": "oklch(0.96 0.008 248)",
      "--primary": "oklch(0.70 0.19 274)",
      "--primary-foreground": "oklch(0.145 0.025 258)",
      "--secondary": "oklch(0.25 0.032 258)",
      "--secondary-foreground": "oklch(0.95 0.008 248)",
      "--muted": "oklch(0.235 0.028 258)",
      "--muted-foreground": "oklch(0.70 0.022 252)",
      "--accent": "oklch(0.27 0.045 274)",
      "--accent-foreground": "oklch(0.97 0.008 248)",
      "--destructive": "oklch(0.67 0.20 22)",
      "--destructive-foreground": "oklch(0.99 0 0)",
      "--border": "oklch(0.82 0.03 255 / 14%)",
      "--input": "oklch(0.82 0.03 255 / 18%)",
      "--ring": "oklch(0.70 0.19 274)",
      "--chart-1": "oklch(0.70 0.19 274)",
      "--chart-2": "oklch(0.78 0.13 210)",
      "--chart-3": "oklch(0.76 0.15 160)",
      "--chart-4": "oklch(0.80 0.15 75)",
      "--chart-5": "oklch(0.70 0.19 18)",
      "--sidebar": "oklch(0.17 0.028 258)",
      "--sidebar-foreground": "oklch(0.96 0.008 248)",
      "--sidebar-primary": "oklch(0.70 0.19 274)",
      "--sidebar-primary-foreground": "oklch(0.145 0.025 258)",
      "--sidebar-accent": "oklch(0.25 0.04 274)",
      "--sidebar-accent-foreground": "oklch(0.96 0.008 248)",
      "--sidebar-border": "oklch(0.82 0.03 255 / 14%)",
      "--sidebar-ring": "oklch(0.70 0.19 274)",
    },
  },
  {
    id: "supabase",
    name: "Supabase",
    tagline: "Developer emerald · Crisp charcoal studio",
    description: "Developer console aesthetic pairing vibrant Supabase Emerald accents with ultra-readable charcoal surfaces.",
    badge: "Studio",
    fontSans: GEIST_SANS,
    fontMono: SYSTEM_MONO,
    preview: {
      lightBg: "#fcfcfc",
      lightSurface: "#ffffff",
      lightAccent: "#108a58",
      darkBg: "#121212",
      darkSurface: "#1c1c1c",
      darkAccent: "#3ecf8e",
    },
    options: { accent: "#10b981", base: "neutral", radius: 0.5, charts: "ramp" },
    light: {
      "--radius": "0.5rem",
      "--font-sans": GEIST_SANS,
      "--background": "oklch(0.99 0 0)",
      "--foreground": "oklch(0.17 0 0)",
      "--card": "oklch(1 0 0)",
      "--card-foreground": "oklch(0.17 0 0)",
      "--popover": "oklch(1 0 0)",
      "--popover-foreground": "oklch(0.17 0 0)",
      "--primary": "oklch(0.52 0.16 158)",
      "--primary-foreground": "oklch(0.99 0 0)",
      "--secondary": "oklch(0.96 0 0)",
      "--secondary-foreground": "oklch(0.20 0 0)",
      "--muted": "oklch(0.96 0 0)",
      "--muted-foreground": "oklch(0.49 0 0)",
      "--accent": "oklch(0.945 0.025 158)",
      "--accent-foreground": "oklch(0.20 0 0)",
      "--destructive": "oklch(0.57 0.23 25)",
      "--destructive-foreground": "oklch(0.99 0 0)",
      "--border": "oklch(0.90 0 0)",
      "--input": "oklch(0.885 0 0)",
      "--ring": "oklch(0.58 0.16 158)",
      "--chart-1": "oklch(0.62 0.17 158)",
      "--chart-2": "oklch(0.72 0.15 162)",
      "--chart-3": "oklch(0.52 0.14 155)",
      "--chart-4": "oklch(0.64 0.16 235)",
      "--chart-5": "oklch(0.75 0.16 78)",
      "--sidebar": "oklch(0.975 0 0)",
      "--sidebar-foreground": "oklch(0.17 0 0)",
      "--sidebar-primary": "oklch(0.52 0.16 158)",
      "--sidebar-primary-foreground": "oklch(0.99 0 0)",
      "--sidebar-accent": "oklch(0.94 0.025 158)",
      "--sidebar-accent-foreground": "oklch(0.17 0 0)",
      "--sidebar-border": "oklch(0.90 0 0)",
      "--sidebar-ring": "oklch(0.58 0.16 158)",
    },
    dark: {
      "--radius": "0.5rem",
      "--font-sans": GEIST_SANS,
      "--background": "oklch(0.155 0 0)",
      "--foreground": "oklch(0.96 0 0)",
      "--card": "oklch(0.20 0 0)",
      "--card-foreground": "oklch(0.96 0 0)",
      "--popover": "oklch(0.215 0 0)",
      "--popover-foreground": "oklch(0.96 0 0)",
      "--primary": "oklch(0.76 0.165 158)",
      "--primary-foreground": "oklch(0.14 0.01 158)",
      "--secondary": "oklch(0.25 0 0)",
      "--secondary-foreground": "oklch(0.96 0 0)",
      "--muted": "oklch(0.24 0 0)",
      "--muted-foreground": "oklch(0.68 0 0)",
      "--accent": "oklch(0.25 0.035 158)",
      "--accent-foreground": "oklch(0.96 0 0)",
      "--destructive": "oklch(0.67 0.195 23)",
      "--destructive-foreground": "oklch(0.99 0 0)",
      "--border": "oklch(1 0 0 / 11%)",
      "--input": "oklch(1 0 0 / 15%)",
      "--ring": "oklch(0.76 0.165 158)",
      "--chart-1": "oklch(0.76 0.165 158)",
      "--chart-2": "oklch(0.65 0.145 162)",
      "--chart-3": "oklch(0.82 0.12 155)",
      "--chart-4": "oklch(0.70 0.15 235)",
      "--chart-5": "oklch(0.79 0.15 78)",
      "--sidebar": "oklch(0.175 0 0)",
      "--sidebar-foreground": "oklch(0.96 0 0)",
      "--sidebar-primary": "oklch(0.76 0.165 158)",
      "--sidebar-primary-foreground": "oklch(0.14 0.01 158)",
      "--sidebar-accent": "oklch(0.24 0.03 158)",
      "--sidebar-accent-foreground": "oklch(0.96 0 0)",
      "--sidebar-border": "oklch(1 0 0 / 11%)",
      "--sidebar-ring": "oklch(0.76 0.165 158)",
    },
  },
  {
    id: "github",
    name: "GitHub",
    tagline: "Primer · Developer clarity & structure",
    description: "Familiar GitHub Primer design tokens with crisp `#0D1117` dark surfaces, `#F6F8FA` light chrome, and Primer Blue actions.",
    badge: "Primer",
    fontSans: APPLE_SANS,
    fontMono: SYSTEM_MONO,
    preview: {
      lightBg: "#ffffff",
      lightSurface: "#f6f8fa",
      lightAccent: "#0969da",
      darkBg: "#0d1117",
      darkSurface: "#161b22",
      darkAccent: "#58a6ff",
    },
    options: { accent: "#0969da", base: "slate", radius: 0.375, charts: "multicolor" },
    light: {
      "--radius": "0.375rem",
      "--font-sans": APPLE_SANS,
      "--background": "oklch(1 0 0)",
      "--foreground": "oklch(0.21 0.012 248)",
      "--card": "oklch(1 0 0)",
      "--card-foreground": "oklch(0.21 0.012 248)",
      "--popover": "oklch(1 0 0)",
      "--popover-foreground": "oklch(0.21 0.012 248)",
      "--primary": "oklch(0.515 0.195 255)",
      "--primary-foreground": "oklch(0.99 0 0)",
      "--secondary": "oklch(0.975 0.004 248)",
      "--secondary-foreground": "oklch(0.22 0.014 248)",
      "--muted": "oklch(0.975 0.004 248)",
      "--muted-foreground": "oklch(0.49 0.015 248)",
      "--accent": "oklch(0.955 0.012 252)",
      "--accent-foreground": "oklch(0.21 0.012 248)",
      "--destructive": "oklch(0.54 0.21 24)",
      "--destructive-foreground": "oklch(0.99 0 0)",
      "--border": "oklch(0.875 0.012 248)",
      "--input": "oklch(0.865 0.012 248)",
      "--ring": "oklch(0.54 0.19 255)",
      "--chart-1": "oklch(0.54 0.195 255)",
      "--chart-2": "oklch(0.59 0.165 148)",
      "--chart-3": "oklch(0.56 0.21 292)",
      "--chart-4": "oklch(0.68 0.16 72)",
      "--chart-5": "oklch(0.55 0.21 24)",
      "--sidebar": "oklch(0.975 0.004 248)",
      "--sidebar-foreground": "oklch(0.21 0.012 248)",
      "--sidebar-primary": "oklch(0.515 0.195 255)",
      "--sidebar-primary-foreground": "oklch(0.99 0 0)",
      "--sidebar-accent": "oklch(0.945 0.012 252)",
      "--sidebar-accent-foreground": "oklch(0.21 0.012 248)",
      "--sidebar-border": "oklch(0.875 0.012 248)",
      "--sidebar-ring": "oklch(0.54 0.19 255)",
    },
    dark: {
      "--radius": "0.375rem",
      "--font-sans": APPLE_SANS,
      "--background": "oklch(0.148 0.014 252)",
      "--foreground": "oklch(0.935 0.01 248)",
      "--card": "oklch(0.19 0.015 252)",
      "--card-foreground": "oklch(0.935 0.01 248)",
      "--popover": "oklch(0.205 0.016 252)",
      "--popover-foreground": "oklch(0.935 0.01 248)",
      "--primary": "oklch(0.73 0.145 250)",
      "--primary-foreground": "oklch(0.148 0.014 252)",
      "--secondary": "oklch(0.235 0.016 252)",
      "--secondary-foreground": "oklch(0.93 0.01 248)",
      "--muted": "oklch(0.225 0.015 252)",
      "--muted-foreground": "oklch(0.67 0.016 250)",
      "--accent": "oklch(0.25 0.025 252)",
      "--accent-foreground": "oklch(0.94 0.01 248)",
      "--destructive": "oklch(0.66 0.195 24)",
      "--destructive-foreground": "oklch(0.99 0 0)",
      "--border": "oklch(0.35 0.016 252)",
      "--input": "oklch(0.37 0.018 252)",
      "--ring": "oklch(0.73 0.145 250)",
      "--chart-1": "oklch(0.73 0.145 250)",
      "--chart-2": "oklch(0.68 0.155 148)",
      "--chart-3": "oklch(0.70 0.17 292)",
      "--chart-4": "oklch(0.76 0.15 72)",
      "--chart-5": "oklch(0.68 0.185 24)",
      "--sidebar": "oklch(0.17 0.014 252)",
      "--sidebar-foreground": "oklch(0.935 0.01 248)",
      "--sidebar-primary": "oklch(0.73 0.145 250)",
      "--sidebar-primary-foreground": "oklch(0.148 0.014 252)",
      "--sidebar-accent": "oklch(0.24 0.022 252)",
      "--sidebar-accent-foreground": "oklch(0.935 0.01 248)",
      "--sidebar-border": "oklch(0.35 0.016 252)",
      "--sidebar-ring": "oklch(0.73 0.145 250)",
    },
  },
  {
    id: "raycast",
    name: "Raycast",
    tagline: "Expressive coral · Tactile command surface",
    description: "Warm tactile contrast with Raycast Coral primaries, rich graphite dark panels, and expressive rounded geometry.",
    badge: "Pro",
    fontSans: GEIST_SANS,
    fontMono: SYSTEM_MONO,
    preview: {
      lightBg: "#fafafa",
      lightSurface: "#ffffff",
      lightAccent: "#e11d48",
      darkBg: "#0e0e10",
      darkSurface: "#18181b",
      darkAccent: "#ff6363",
    },
    options: { accent: "#e11d48", base: "zinc", radius: 0.625, charts: "multicolor" },
    light: {
      "--radius": "0.625rem",
      "--font-sans": GEIST_SANS,
      "--background": "oklch(0.985 0.003 20)",
      "--foreground": "oklch(0.165 0.006 280)",
      "--card": "oklch(1 0 0)",
      "--card-foreground": "oklch(0.165 0.006 280)",
      "--popover": "oklch(1 0 0)",
      "--popover-foreground": "oklch(0.165 0.006 280)",
      "--primary": "oklch(0.53 0.215 22)",
      "--primary-foreground": "oklch(0.99 0 0)",
      "--secondary": "oklch(0.955 0.005 20)",
      "--secondary-foreground": "oklch(0.20 0.006 280)",
      "--muted": "oklch(0.958 0.004 20)",
      "--muted-foreground": "oklch(0.49 0.008 280)",
      "--accent": "oklch(0.945 0.02 22)",
      "--accent-foreground": "oklch(0.20 0.006 280)",
      "--destructive": "oklch(0.55 0.24 27)",
      "--destructive-foreground": "oklch(0.99 0 0)",
      "--border": "oklch(0.90 0.006 20)",
      "--input": "oklch(0.89 0.006 20)",
      "--ring": "oklch(0.58 0.21 22)",
      "--chart-1": "oklch(0.58 0.215 22)",
      "--chart-2": "oklch(0.75 0.16 70)",
      "--chart-3": "oklch(0.60 0.20 292)",
      "--chart-4": "oklch(0.68 0.15 210)",
      "--chart-5": "oklch(0.65 0.17 155)",
      "--sidebar": "oklch(0.972 0.004 20)",
      "--sidebar-foreground": "oklch(0.165 0.006 280)",
      "--sidebar-primary": "oklch(0.53 0.215 22)",
      "--sidebar-primary-foreground": "oklch(0.99 0 0)",
      "--sidebar-accent": "oklch(0.94 0.02 22)",
      "--sidebar-accent-foreground": "oklch(0.165 0.006 280)",
      "--sidebar-border": "oklch(0.90 0.006 20)",
      "--sidebar-ring": "oklch(0.58 0.21 22)",
    },
    dark: {
      "--radius": "0.625rem",
      "--font-sans": GEIST_SANS,
      "--background": "oklch(0.135 0.005 280)",
      "--foreground": "oklch(0.96 0.004 280)",
      "--card": "oklch(0.19 0.006 280)",
      "--card-foreground": "oklch(0.96 0.004 280)",
      "--popover": "oklch(0.205 0.007 280)",
      "--popover-foreground": "oklch(0.96 0.004 280)",
      "--primary": "oklch(0.70 0.19 22)",
      "--primary-foreground": "oklch(0.135 0.005 280)",
      "--secondary": "oklch(0.24 0.007 280)",
      "--secondary-foreground": "oklch(0.95 0.004 280)",
      "--muted": "oklch(0.23 0.006 280)",
      "--muted-foreground": "oklch(0.68 0.008 280)",
      "--accent": "oklch(0.265 0.032 22)",
      "--accent-foreground": "oklch(0.96 0.004 280)",
      "--destructive": "oklch(0.66 0.21 25)",
      "--destructive-foreground": "oklch(0.99 0 0)",
      "--border": "oklch(1 0 0 / 12%)",
      "--input": "oklch(1 0 0 / 16%)",
      "--ring": "oklch(0.70 0.19 22)",
      "--chart-1": "oklch(0.70 0.19 22)",
      "--chart-2": "oklch(0.78 0.15 72)",
      "--chart-3": "oklch(0.70 0.18 292)",
      "--chart-4": "oklch(0.75 0.14 210)",
      "--chart-5": "oklch(0.74 0.16 155)",
      "--sidebar": "oklch(0.16 0.006 280)",
      "--sidebar-foreground": "oklch(0.96 0.004 280)",
      "--sidebar-primary": "oklch(0.70 0.19 22)",
      "--sidebar-primary-foreground": "oklch(0.135 0.005 280)",
      "--sidebar-accent": "oklch(0.25 0.028 22)",
      "--sidebar-accent-foreground": "oklch(0.96 0.004 280)",
      "--sidebar-border": "oklch(1 0 0 / 12%)",
      "--sidebar-ring": "oklch(0.70 0.19 22)",
    },
  },
] as const

export const THEME_PRESET_MAP: Record<ThemePresetId, ThemePreset> = Object.fromEntries(
  THEME_PRESETS.map((preset) => [preset.id, preset])
) as Record<ThemePresetId, ThemePreset>

export const DESIGNKIT_THEMES: readonly ThemePresetId[] = THEME_PRESETS.map((p) => p.id)

export function isThemePresetId(value: string | null | undefined): value is ThemePresetId {
  return Boolean(value && value in THEME_PRESET_MAP)
}

export function getThemePreset(id: ThemePresetId): ThemePreset {
  return THEME_PRESET_MAP[id] ?? THEME_PRESET_MAP.default
}

/** Contrast ratio between `--primary` and `--primary-foreground` for a preset. */
export function getPresetContrast(preset: ThemePreset): { light: number; dark: number } {
  const ratioFor = (tokens: TokenMap) => {
    const p = parseOklch(tokens["--primary"] ?? "")
    const fg = parseOklch(tokens["--primary-foreground"] ?? "")
    return p && fg ? contrastRatio(p, fg) : 7
  }
  return {
    light: ratioFor(preset.light),
    dark: ratioFor(preset.dark),
  }
}

/** Apply a DesignKit theme preset to an HTML element (defaults to `document.documentElement`). */
export function applyDesignKitTheme(
  id: ThemePresetId,
  target?: HTMLElement | null,
  attribute: string = "data-theme"
): ThemePreset {
  const preset = getThemePreset(id)
  const el = target ?? (typeof document !== "undefined" ? document.documentElement : null)
  if (el) {
    if (id === "default") {
      el.removeAttribute(attribute)
    } else {
      el.setAttribute(attribute, id)
    }
  }
  return preset
}

// --- Custom Token Generation ------------------------------------------------------

const NEAR_BLACK: Oklch = { l: 0.205, c: 0, h: 0 }
const NEAR_WHITE: Oklch = { l: 0.985, c: 0, h: 0 }

/** Whichever of near-white / near-black reads better on `background`. */
function foregroundFor(background: Oklch): Oklch {
  return contrastRatio(background, NEAR_WHITE) >= contrastRatio(background, NEAR_BLACK) ? NEAR_WHITE : NEAR_BLACK
}

export function buildTheme(options: ThemeOptions): Theme {
  const accent = hexToOklch(isHex(options.accent) ? options.accent : defaultOptions.accent)
  const base = bases[options.base]
  const colored = accent.c >= 0.02
  const gray = (l: number, alpha?: number): string =>
    formatOklch({ l, c: base.c, h: base.h }, alpha)

  // Primary: the accent in light mode; a lifted variant in dark mode so it stays readable.
  const primaryLight: Oklch = colored ? accent : { l: 0.205, c: 0, h: 0 }
  const primaryDark: Oklch = colored ? { l: clamp(accent.l, 0.66, 0.8), c: accent.c * 0.95, h: accent.h } : { l: 0.922, c: 0, h: 0 }
  const fgLight = foregroundFor(primaryLight)
  const fgDark = foregroundFor(primaryDark)

  const ring = (l: number): string =>
    colored ? formatOklch({ l, c: Math.min(accent.c * 0.7, 0.14), h: accent.h }) : formatOklch({ l, c: 0, h: 0 })

  const charts = (): string[] => {
    if (options.charts === "ramp") {
      if (!colored) return ["oklch(0.87 0 0)", "oklch(0.556 0 0)", "oklch(0.439 0 0)", "oklch(0.371 0 0)", "oklch(0.269 0 0)"]
      const chroma = Math.min(accent.c, 0.2)
      return [0.85, 0.72, 0.6, 0.48, 0.36].map((l) => formatOklch({ l, c: chroma, h: accent.h }))
    }
    const hue = colored ? accent.h : 250
    return [0.646, 0.6, 0.7, 0.66, 0.62].map((l, i) => formatOklch({ l, c: 0.16, h: (hue + i * 72) % 360 }))
  }
  const chart = charts()

  const chartTokens = (): TokenMap => Object.fromEntries(chart.map((value, i) => [`--chart-${i + 1}`, value]))

  const light: TokenMap = {
    "--radius": `${options.radius}rem`,
    "--background": "oklch(1 0 0)",
    "--foreground": gray(0.145),
    "--card": "oklch(1 0 0)",
    "--card-foreground": gray(0.145),
    "--popover": "oklch(1 0 0)",
    "--popover-foreground": gray(0.145),
    "--primary": formatOklch(primaryLight),
    "--primary-foreground": formatOklch(fgLight),
    "--secondary": gray(0.97),
    "--secondary-foreground": gray(0.205),
    "--muted": gray(0.97),
    "--muted-foreground": gray(0.556),
    "--accent": gray(0.97),
    "--accent-foreground": gray(0.205),
    "--destructive": "oklch(0.577 0.245 27.325)",
    "--destructive-foreground": "oklch(0.985 0 0)",
    "--border": gray(0.922),
    "--input": gray(0.922),
    "--ring": ring(0.708),
    ...chartTokens(),
    "--sidebar": gray(0.985),
    "--sidebar-foreground": gray(0.145),
    "--sidebar-primary": formatOklch(primaryLight),
    "--sidebar-primary-foreground": formatOklch(fgLight),
    "--sidebar-accent": gray(0.97),
    "--sidebar-accent-foreground": gray(0.205),
    "--sidebar-border": gray(0.922),
    "--sidebar-ring": ring(0.708),
  }

  const dark: TokenMap = {
    "--radius": `${options.radius}rem`,
    "--background": gray(0.145),
    "--foreground": gray(0.985),
    "--card": gray(0.205),
    "--card-foreground": gray(0.985),
    "--popover": gray(0.205),
    "--popover-foreground": gray(0.985),
    "--primary": formatOklch(primaryDark),
    "--primary-foreground": formatOklch(fgDark),
    "--secondary": gray(0.269),
    "--secondary-foreground": gray(0.985),
    "--muted": gray(0.269),
    "--muted-foreground": gray(0.708),
    "--accent": gray(0.269),
    "--accent-foreground": gray(0.985),
    "--destructive": "oklch(0.704 0.191 22.216)",
    "--destructive-foreground": "oklch(0.985 0 0)",
    "--border": "oklch(1 0 0 / 10%)",
    "--input": "oklch(1 0 0 / 15%)",
    "--ring": ring(0.556),
    ...chartTokens(),
    "--sidebar": gray(0.205),
    "--sidebar-foreground": gray(0.985),
    "--sidebar-primary": formatOklch(primaryDark),
    "--sidebar-primary-foreground": formatOklch(fgDark),
    "--sidebar-accent": gray(0.269),
    "--sidebar-accent-foreground": gray(0.985),
    "--sidebar-border": "oklch(1 0 0 / 10%)",
    "--sidebar-ring": ring(0.556),
  }

  return {
    light,
    dark,
    contrast: { light: contrastRatio(primaryLight, fgLight), dark: contrastRatio(primaryDark, fgDark) },
  }
}

function cssBlock(selector: string, tokens: TokenMap, skip: string[] = []): string {
  return `${selector} {\n${Object.entries(tokens)
    .filter(([name]) => !skip.includes(name))
    .map(([name, value]) => `  ${name}: ${value};`)
    .join("\n")}\n}`
}

/** The stylesheet a user pastes into their app (`:root` plus `.dark`). */
export function themeToCss(theme: Pick<Theme, "light" | "dark">) {
  return `${cssBlock(":root", theme.light)}\n\n${cssBlock(".dark", theme.dark, ["--radius", "--font-sans"])}\n`
}

/** Generate CSS for a single curated preset — either global (`:root` + `.dark`) or scoped (`[data-theme="<id>"]`). */
export function presetToCss(
  preset: ThemePreset,
  options: { includeRoot?: boolean; includeScoped?: boolean } = { includeRoot: true, includeScoped: true }
): string {
  const parts: string[] = [
    `/* DesignKit Theme: ${preset.name} (${preset.tagline}) */`,
  ]
  const lightSelectors: string[] = []
  const darkSelectors: string[] = []

  if (options.includeRoot) {
    lightSelectors.push(":root")
    darkSelectors.push(".dark")
  }
  if (options.includeScoped) {
    lightSelectors.push(`[data-theme="${preset.id}"]`, `.theme-${preset.id}`)
    darkSelectors.push(
      `.dark[data-theme="${preset.id}"]`,
      `[data-theme="${preset.id}"].dark`,
      `.dark [data-theme="${preset.id}"]`,
      `[data-theme="${preset.id}"] .dark`,
      `.dark.theme-${preset.id}`,
      `.theme-${preset.id}.dark`
    )
  }

  if (lightSelectors.length > 0) {
    parts.push(cssBlock(lightSelectors.join(",\n"), preset.light))
  }
  if (darkSelectors.length > 0) {
    parts.push(cssBlock(darkSelectors.join(",\n"), preset.dark, ["--radius", "--font-sans"]))
  }
  if (preset.signatureCss) {
    parts.push(preset.signatureCss)
  }
  return parts.join("\n\n") + "\n"
}

/** Generate a single combined stylesheet registering all curated themes via `[data-theme="<id>"]` & `.theme-<id>`. */
export function allPresetsToCss(): string {
  const header = `/* DesignKit Curated Design System Themes (auto-generated from src/lib/themes.ts)
 * Activate any theme by setting data-theme="<id>" (or .theme-<id>) on <html> or any container:
 *   ${DESIGNKIT_THEMES.join(" | ")}
 */`
  const body = THEME_PRESETS.filter((p) => p.id !== "default")
    .map((preset) => presetToCss(preset, { includeRoot: false, includeScoped: true }))
    .join("\n")
  return `${header}\n\n${body}`
}
