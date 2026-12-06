import {
  Component,
  StrictMode,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider, useTheme } from "next-themes";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CopyIcon,
  GithubIcon,
  Maximize2Icon,
  MenuIcon,
  MonitorIcon,
  MoonIcon,
  PaletteIcon,
  SearchIcon,
  SmartphoneIcon,
  SparklesIcon,
  SunIcon,
  TabletIcon,
  XIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster } from "@/components/ui/sonner";
import {
  DesignKitThemeProvider,
  ThemePresetPicker,
  useDesignKitTheme,
} from "@/components/ui/theme-provider";
import { THEME_PRESETS } from "@/lib/themes";
import { catalog, catalogGroups, type CatalogEntry, type CatalogExample } from "@/catalog";
import { ExamplesSection } from "@/ExamplesSection";
import { BlocksPage, BlockView, parseViewHash } from "@/blocks-page";
import { ChartsPage } from "@/charts-page";
import { ThemesPage } from "@/themes-page";
import { DocsPage } from "@/docs-page";
import { InstallCommand } from "@/install-command";
import { DesignKitLogo } from "@/components/ui/designkit-logo";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { REGISTRY_URL } from "@/registry-url";
import "./index.css";

// Lazy glob maps for Origin UI examples
const compModules = import.meta.glob("./registry/default/components/comp-*.tsx") as Record<
  string,
  () => Promise<{ default: ComponentType }>
>;
const compSources = import.meta.glob("./registry/default/components/comp-*.tsx", {
  query: "?raw",
  import: "default",
}) as Record<string, () => Promise<string>>;

class ExampleErrorBoundary extends Component<
  { children: ReactNode; label: string },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode; label: string }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  override componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Isolated per-example preview fallback
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
          <span className="font-medium text-foreground">Preview error in {this.props.label}</span>
          <span className="max-w-md font-mono text-[11px] opacity-80">{this.state.message}</span>
        </div>
      );
    }
    return this.props.children;
  }
}

function useHashSlug() {
  const read = () => window.location.hash.replace(/^#/, "");
  const [slug, setSlug] = useState(read);
  useEffect(() => {
    const onChange = () => setSlug(read());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return slug;
}

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const next = { light: "dark", dark: "system", system: "light" } as const;
  const icon = {
    light: <SunIcon className="size-4" />,
    dark: <MoonIcon className="size-4" />,
    system: <MonitorIcon className="size-4" />,
  };
  const current = (theme as keyof typeof next) ?? "system";
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={`Appearance: ${current}`}
      title={`Appearance: ${current}`}
      onClick={() => setTheme(next[current])}
    >
      {icon[current]}
    </Button>
  );
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Clipboard API unavailable (insecure context, permissions) -- best effort only.
  }
}

function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="relative">
      <pre className="max-h-[32rem] overflow-auto rounded-lg border bg-muted p-4 text-xs leading-relaxed">
        <code>{code}</code>
      </pre>
      <Button
        variant="outline"
        size="icon-sm"
        className="absolute top-2 right-2"
        aria-label={copied ? "Copied" : "Copy code"}
        onClick={async () => {
          await copyText(code);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1400);
        }}
      >
        {copied ? <CheckIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
      </Button>
    </div>
  );
}

type ViewportWidth = "full" | "tablet" | "mobile";

function ExampleViewer({
  example,
  showTitle,
  onExpand,
}: {
  example: CatalogExample;
  showTitle: boolean;
  onExpand: (example: CatalogExample) => void;
}) {
  const { Component: ExampleComp } = example;
  const [viewport, setViewport] = useState<ViewportWidth>("full");

  const widthClass =
    viewport === "mobile"
      ? "max-w-[390px] mx-auto"
      : viewport === "tablet"
        ? "max-w-[768px] mx-auto"
        : "w-full";

  return (
    <section className="flex flex-col gap-2">
      {showTitle && <h3 className="text-sm font-medium text-muted-foreground">{example.title}</h3>}
      <Tabs defaultValue="preview">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TabsList>
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="code">Code</TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-1">
            <div className="hidden sm:flex items-center rounded-md border bg-background p-0.5">
              {(
                [
                  ["full", "Desktop", MonitorIcon],
                  ["tablet", "Tablet", TabletIcon],
                  ["mobile", "Mobile", SmartphoneIcon],
                ] as const
              ).map(([id, label, Icon]) => (
                <button
                  key={id}
                  type="button"
                  title={`${label} viewport`}
                  aria-label={`${label} viewport`}
                  aria-pressed={viewport === id}
                  onClick={() => setViewport(id)}
                  className={`flex size-6 items-center justify-center rounded text-xs transition-colors ${
                    viewport === id
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="size-3.5" />
                </button>
              ))}
            </div>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={`Expand ${example.title} in full dialog`}
              title="Open full preview modal"
              onClick={() => onExpand(example)}
            >
              <Maximize2Icon className="size-3.5" />
            </Button>
          </div>
        </div>

        <TabsContent value="preview">
          <div className="relative min-h-[340px] w-full rounded-xl border bg-muted/20 p-5 md:p-8 overflow-visible transition-colors">
            <div className={`${widthClass} flex min-h-[260px] items-center justify-center transition-all`}>
              <ExampleErrorBoundary label={example.slug}>
                <ExampleComp />
              </ExampleErrorBoundary>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="code">
          <CodeBlock code={example.source} />
        </TabsContent>
      </Tabs>
    </section>
  );
}

function ComponentPage({ entry }: { entry: CatalogEntry }) {
  const [expanded, setExpanded] = useState<CatalogExample | null>(null);
  const idx = catalog.findIndex((c) => c.slug === entry.slug);
  const prevEntry = idx > 0 ? catalog[idx - 1] : null;
  const nextEntry = idx >= 0 && idx < catalog.length - 1 ? catalog[idx + 1] : null;

  return (
    <article className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <header className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">{entry.group}</span>
          {entry.isNew && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary dark:bg-primary/20">
              New
            </span>
          )}
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">{entry.title}</h1>
        <p className="text-sm text-muted-foreground">
          Public DesignKit primitive &mdash;{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">src/components/ui/{entry.slug}.tsx</code>
        </p>
      </header>
      <InstallCommand name={entry.slug} />
      {entry.examples.length > 0 ? (
        <div className="flex flex-col gap-10">
          {entry.examples.map((example) => (
            <ExampleViewer
              key={example.slug}
              example={example}
              showTitle={entry.examples.length > 1}
              onExpand={setExpanded}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          No example yet for {entry.title}.
        </p>
      )}

      {/* Prev / Next Component Navigation */}
      <nav
        aria-label="Component pagination"
        className="mt-6 flex items-center justify-between gap-4 border-t pt-6"
      >
        {prevEntry ? (
          <a
            href={`#${prevEntry.slug}`}
            className="flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ArrowLeftIcon className="size-3.5" />
            <span>{prevEntry.title}</span>
          </a>
        ) : (
          <span />
        )}
        {nextEntry && (
          <a
            href={`#${nextEntry.slug}`}
            className="flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <span>{nextEntry.title}</span>
            <ArrowRightIcon className="size-3.5" />
          </a>
        )}
      </nav>

      {/* Full Preview Modal */}
      <Dialog
        open={expanded !== null}
        onOpenChange={(open) => {
          if (!open) setExpanded(null);
        }}
      >
        <DialogContent className="sm:max-w-4xl md:max-w-5xl lg:max-w-6xl w-[94vw] max-h-[92vh] flex flex-col p-0 overflow-hidden gap-0">
          <DialogHeader className="border-b px-6 py-4 bg-muted/30">
            <DialogTitle className="text-base font-semibold">
              {expanded?.title ?? entry.title}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Expanded interactive preview with live theme tokens applied.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-auto p-6 md:p-10 flex items-center justify-center bg-muted/10 min-h-[420px]">
            {expanded && (
              <ExampleErrorBoundary label={expanded.slug}>
                <expanded.Component />
              </ExampleErrorBoundary>
            )}
          </div>
          <DialogFooter className="border-t px-6 py-3 bg-muted/20">
            <Button variant="secondary" size="sm" onClick={() => setExpanded(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </article>
  );
}

const INSTALLATION_SLUG = "installation";

const PACKAGE_MANAGERS = [
  { id: "npm", label: "npm", command: "npm install @ramekhchhoeng/designkit" },
  { id: "pnpm", label: "pnpm", command: "pnpm add @ramekhchhoeng/designkit" },
  { id: "yarn", label: "yarn", command: "yarn add @ramekhchhoeng/designkit" },
  { id: "bun", label: "bun", command: "bun add @ramekhchhoeng/designkit" },
];

const QUICK_START_SNIPPET = `import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  DesignKitThemeProvider,
  Input,
  Label,
} from "@ramekhchhoeng/designkit";
import "@ramekhchhoeng/designkit/styles.css";

export function WorkspaceCard() {
  return (
    <DesignKitThemeProvider defaultTheme="apple">
      <Card>
        <CardHeader>
          <Badge>New</Badge>
          <CardTitle>Analytics workspace</CardTitle>
          <CardDescription>
            Keep metrics, reports, and team decisions in one place.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-1.5">
          <Label htmlFor="invite-email">Invite a teammate</Label>
          <Input id="invite-email" type="email" placeholder="name@example.com" />
        </CardContent>

        <CardFooter className="justify-end gap-2">
          <Button variant="outline">Cancel</Button>
          <Button>Send invite</Button>
        </CardFooter>
      </Card>
    </DesignKitThemeProvider>
  );
}`;

const THEME_IMPORTS_SNIPPET = `// 1. All 8 themes are built into styles.css via data-theme:
//    default | apple | vercel | linear | stripe | supabase | github | raycast
import "@ramekhchhoeng/designkit/styles.css";

// 2. Or lock your app to a single curated theme CSS (React OR Nuxt/Vue):
import "@ramekhchhoeng/designkit/themes/apple.css";
// import "@ramekhchhoeng/designkit/themes/vercel.css";
// import "@ramekhchhoeng/designkit/themes/linear.css";
// import "@ramekhchhoeng/designkit/themes/stripe.css";`;

function InstallationPage() {
  return (
    <article className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-6 py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Installation</h1>
        <p className="text-sm text-muted-foreground">
          Production-ready UI library for React 18/19 (Next.js &amp; Vite) with matching Nuxt 4 / Vue 3 parity and 8
          built-in design system themes (Apple, Vercel, Linear, Stripe, Supabase, GitHub, Raycast, and Default).
        </p>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">1. Install the package</h2>
        <Tabs defaultValue="npm">
          <TabsList>
            {PACKAGE_MANAGERS.map((pm) => (
              <TabsTrigger key={pm.id} value={pm.id}>
                {pm.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {PACKAGE_MANAGERS.map((pm) => (
            <TabsContent key={pm.id} value={pm.id}>
              <CodeBlock code={pm.command} />
            </TabsContent>
          ))}
        </Tabs>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">2. Import styles &amp; choose a design theme</h2>
        <p className="text-sm text-muted-foreground">
          Import the base stylesheet once near your app root, or pick a standalone curated theme export:
        </p>
        <CodeBlock code={THEME_IMPORTS_SNIPPET} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">3. Quick start</h2>
        <CodeBlock code={QUICK_START_SNIPPET} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">4. Nuxt 3/4 &amp; Vue 3 adoption</h2>
        <p className="text-sm text-muted-foreground">
          Nuxt and Vue apps can import the exact same standalone theme CSS exports from{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">@ramekhchhoeng/designkit/themes.css</code> and pair
          them with the Vue components under{" "}
          <a href={vueUrl()} className="underline underline-offset-2">
            DesignKit Vue
          </a>
          :
        </p>
        <CodeBlock
          code={`// nuxt.config.ts
export default defineNuxtConfig({
  css: [
    "~/assets/css/tailwind.css",
    "@ramekhchhoeng/designkit/themes/apple.css", // or themes/vercel.css, themes.css
  ],
});`}
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">5. Install a single component, block or chart</h2>
        <p className="text-sm text-muted-foreground">
          Every component, block and chart is also published as a{" "}
          <a href="https://ui.shadcn.com/docs/registry" className="underline underline-offset-2">
            shadcn registry
          </a>{" "}
          item:
        </p>
        <CodeBlock
          code={`// components.json
{
  "registries": {
    "@designkit": "${REGISTRY_URL}/r/{name}.json"
  }
}

// Install individual components, blocks or charts
npx shadcn@latest add @designkit/button @designkit/theme-provider @designkit/login-01`}
        />
      </section>

      <footer className="flex items-center gap-4 border-t pt-6 text-sm">
        <a
          href="https://github.com/RamekhCHHOENG/designkit"
          target="_blank"
          rel="noreferrer"
          className="text-muted-foreground hover:text-foreground"
        >
          View on GitHub
        </a>
        <a href="#themes" className="text-muted-foreground hover:text-foreground">
          Explore Themes
        </a>
        <a href="#" className="text-muted-foreground hover:text-foreground">
          Browse the catalog
        </a>
      </footer>
    </article>
  );
}

function Overview() {
  const { theme, setTheme } = useDesignKitTheme();

  return (
    <article className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
      <header className="flex flex-col gap-4 rounded-2xl border bg-card p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <DesignKitLogo size={38} />
            <div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">DesignKit</h1>
              <p className="text-xs text-muted-foreground">
                {catalog.length} verified primitives · 8 iconic themes · React 19 &amp; Nuxt 4 parity
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`#${INSTALLATION_SLUG}`}
              className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground shadow-2xs transition-opacity hover:opacity-90"
            >
              Get Started
            </a>
            <a
              href="#themes"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              <PaletteIcon className="size-3.5" />
              Themes
            </a>
          </div>
        </div>

        {/* Live Theme Pill Strip */}
        <div className="flex flex-wrap items-center gap-1.5 border-t pt-3">
          <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
            <SparklesIcon className="size-3 text-primary" />
            Try theme:
          </span>
          {THEME_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setTheme(preset.id)}
              aria-pressed={theme === preset.id}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs transition-colors ${
                theme === preset.id
                  ? "border-primary bg-primary/10 font-medium text-primary"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              <span
                aria-hidden="true"
                className="size-2 rounded-full"
                style={{ backgroundColor: preset.preview.lightAccent }}
              />
              <span>{preset.name}</span>
            </button>
          ))}
        </div>
      </header>

      {catalogGroups.map((group) => (
        <section key={group.name} className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-muted-foreground">{group.name}</h2>
            <span className="text-xs text-muted-foreground/70">{group.entries.length}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {group.entries.map((entry) => (
              <a
                key={entry.slug}
                href={`#${entry.slug}`}
                className="flex items-center justify-between rounded-lg border bg-card/50 p-3 text-sm transition-colors hover:bg-muted"
              >
                <span className="truncate">{entry.title}</span>
                {entry.isNew && (
                  <span className="ml-2 shrink-0 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary dark:bg-primary/20">
                    New
                  </span>
                )}
              </a>
            ))}
          </div>
        </section>
      ))}
    </article>
  );
}

function SidebarContent({
  query,
  setQuery,
  activeSlug,
  onNavigate,
}: {
  query: string;
  setQuery: (v: string) => void;
  activeSlug: string;
  onNavigate?: () => void;
}) {
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalogGroups;
    return catalogGroups
      .map((group) => ({
        ...group,
        entries: group.entries.filter((entry) => entry.title.toLowerCase().includes(q)),
      }))
      .filter((group) => group.entries.length > 0);
  }, [query]);

  return (
    <>
      <label className="mb-4 flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-sm text-muted-foreground">
        <SearchIcon className="size-4 shrink-0" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filter components..."
          className="w-full bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
        />
      </label>
      <a
        href={`#${INSTALLATION_SLUG}`}
        onClick={onNavigate}
        className={`mb-4 block rounded-md px-2 py-1.5 text-sm font-medium hover:bg-muted ${
          activeSlug === INSTALLATION_SLUG ? "bg-muted text-foreground" : "text-muted-foreground"
        }`}
      >
        Installation
      </a>
      <nav className="flex flex-col gap-5">
        {filtered.map((group) => (
          <div key={group.name} className="flex flex-col gap-1">
            <span className="px-2 text-xs font-medium text-muted-foreground">{group.name}</span>
            {group.entries.map((entry) => (
              <a
                key={entry.slug}
                href={`#${entry.slug}`}
                onClick={onNavigate}
                className={`flex items-center justify-between rounded-md px-2 py-1.5 text-sm hover:bg-muted ${
                  activeSlug === entry.slug ? "bg-muted font-medium text-foreground" : "text-muted-foreground"
                }`}
              >
                <span className="truncate">{entry.title}</span>
                {entry.isNew && (
                  <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary dark:bg-primary/20">
                    New
                  </span>
                )}
              </a>
            ))}
          </div>
        ))}
        {filtered.length === 0 && <p className="px-2 text-sm text-muted-foreground">No matches.</p>}
      </nav>
    </>
  );
}

function Sidebar({ query, setQuery, activeSlug }: { query: string; setQuery: (v: string) => void; activeSlug: string }) {
  return (
    <aside className="sticky top-14 hidden h-[calc(100svh-3.5rem)] w-64 shrink-0 overflow-y-auto border-r px-4 py-6 md:block">
      <SidebarContent query={query} setQuery={setQuery} activeSlug={activeSlug} />
    </aside>
  );
}

function QuickSearchDialog({
  open,
  onOpenChange,
  onSelectMode,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectMode: (m: Mode) => void;
}) {
  const [search, setSearch] = useState("");
  const { setTheme } = useDesignKitTheme();

  const matchedComponents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return catalog.slice(0, 12);
    return catalog
      .filter(
        (entry) =>
          entry.title.toLowerCase().includes(q) ||
          entry.slug.toLowerCase().includes(q) ||
          entry.group.toLowerCase().includes(q)
      )
      .slice(0, 16);
  }, [search]);

  const matchedThemes = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return THEME_PRESETS;
    return THEME_PRESETS.filter(
      (p) => p.name.toLowerCase().includes(q) || p.tagline.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden gap-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Quick Search</DialogTitle>
          <DialogDescription>Jump to any component, theme preset, or section.</DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2 border-b px-3.5 py-3">
          <SearchIcon className="size-4 text-muted-foreground shrink-0" />
          <input
            autoFocus
            aria-label="Search components and themes"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search components, themes (Apple, Vercel, Linear)..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded border bg-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
            ESC
          </kbd>
        </div>
        <div className="max-h-96 overflow-y-auto p-2 flex flex-col gap-3">
          {matchedThemes.length > 0 && (
            <div className="flex flex-col gap-1">
              <span className="px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Switch Theme Preset
              </span>
              <div className="grid grid-cols-2 gap-1">
                {matchedThemes.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setTheme(preset.id);
                      onOpenChange(false);
                    }}
                    className="flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted"
                  >
                    <span
                      className="size-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: preset.preview.lightAccent }}
                    />
                    <span className="font-medium">{preset.name}</span>
                    <span className="text-[10px] text-muted-foreground ml-auto">{preset.badge}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <span className="px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Components ({matchedComponents.length})
            </span>
            {matchedComponents.map((entry) => (
              <a
                key={entry.slug}
                href={`#${entry.slug}`}
                onClick={() => {
                  onSelectMode("components");
                  onOpenChange(false);
                  setSearch("");
                }}
                className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-sm hover:bg-muted"
              >
                <span>{entry.title}</span>
                <Badge variant="outline" className="text-[10px]">
                  {entry.group}
                </Badge>
              </a>
            ))}
            {matchedComponents.length === 0 && (
              <p className="px-2 py-4 text-center text-xs text-muted-foreground">No matching components.</p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

type Mode = "components" | "examples";

const SECTIONS = [
  { key: "blocks", label: "Blocks" },
  { key: "charts", label: "Charts" },
  { key: "themes", label: "Themes" },
  { key: "docs", label: "Docs" },
] as const;
type Section = (typeof SECTIONS)[number]["key"];

function sectionOf(slug: string): Section | null {
  return SECTIONS.find(({ key }) => slug === key || slug.startsWith(`${key}/`))?.key ?? null;
}

// Map the current React hash route to the Vue site.
// When deployed, Vue docs are hosted at /vue/; locally they run on :3312.
function vueUrl() {
  const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
  const base = isLocal
    ? `http://${window.location.hostname}:3312`
    : (import.meta.env.VITE_SHADCN_VUE_URL ?? "/vue");
  const hash = window.location.hash;
  if (!hash || hash === "#") return `${base}/`;
  // Themes is now supported in both React and Vue! Only React-only sections fall back to root.
  if (/^#(?:blocks|charts|docs)/.test(hash)) {
    return `${base}/`;
  }
  return `${base}/${hash}`;
}

function Header({
  mode,
  setMode,
  section,
  mobileOpen,
  setMobileOpen,
  onOpenSearch,
}: {
  mode: Mode;
  setMode: (m: Mode) => void;
  section: Section | null;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  onOpenSearch: () => void;
}) {
  const select = (m: Mode) => {
    if (section) window.location.hash = "";
    setMode(m);
  };
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/95 px-4 md:px-6 backdrop-blur">
      {!section && mode === "components" && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Toggle component navigation"
          className="md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <XIcon className="size-4" /> : <MenuIcon className="size-4" />}
        </Button>
      )}

      <a
        href="#"
        className="text-sm font-semibold flex items-center gap-2 group shrink-0"
        onClick={() => setMode("components")}
      >
        <DesignKitLogo size={24} className="transition-transform group-hover:scale-105" />
        <span className="font-bold tracking-tight">DesignKit</span>
      </a>

      {/* Framework switcher: shadcn/ui | shadcn-vue */}
      <div className="flex items-center gap-0.5 rounded-full border bg-muted/50 p-0.5 shrink-0">
        <span className="rounded-full bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-sm">
          React
        </span>
        <a
          href={vueUrl()}
          className="rounded-full px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Nuxt / Vue
        </a>
      </div>

      {/* Mode & section switcher */}
      <div className="hidden lg:flex items-center gap-0.5 rounded-full border bg-muted/50 p-0.5">
        <button
          type="button"
          onClick={() => select("components")}
          className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
            !section && mode === "components"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Components
        </button>
        <button
          type="button"
          onClick={() => select("examples")}
          className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
            !section && mode === "examples"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Examples
        </button>
        {SECTIONS.map(({ key, label }) => (
          <a
            key={key}
            href={`#${key}`}
            className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
              section === key
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </a>
        ))}
      </div>

      <div className="flex-1" />

      {/* Quick Search ⌘K */}
      <button
        type="button"
        onClick={onOpenSearch}
        aria-label="Quick search"
        className="hidden sm:inline-flex items-center gap-2 rounded-full border bg-muted/40 px-3 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <SearchIcon className="size-3.5" />
        <span>Search</span>
        <kbd className="rounded border bg-background px-1 text-[10px] font-mono">⌘K</kbd>
      </button>

      {/* Live Design System Theme Switcher */}
      <ThemePresetPicker />

      <a
        href="https://github.com/RamekhCHHOENG/designkit"
        target="_blank"
        rel="noreferrer"
        aria-label="DesignKit on GitHub"
        className="hidden sm:inline-flex text-muted-foreground hover:text-foreground"
      >
        <GithubIcon className="size-4" />
      </a>
      <ThemeToggle />
    </header>
  );
}

function App() {
  const slug = useHashSlug();
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<Mode>("components");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const entry = catalog.find((item) => item.slug === slug);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [slug, mode]);

  // #view/<name> renders a single block full-screen (the Blocks preview iframe).
  const view = parseViewHash(slug);
  if (view) return <BlockView name={view.name} min={view.min} />;

  const section = sectionOf(slug);

  return (
    <div className="flex min-h-svh flex-col">
      <ScrollProgress gradient />
      <Header
        mode={mode}
        setMode={setMode}
        section={section}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onOpenSearch={() => setSearchOpen(true)}
      />

      {/* Mobile Drawer */}
      {mobileOpen && !section && mode === "components" && (
        <div className="fixed inset-0 top-14 z-30 flex md:hidden">
          <div
            className="fixed inset-0 top-14 bg-background/80 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto border-r bg-background px-4 py-5 shadow-xl">
            <div className="mb-4 flex flex-wrap gap-1.5">
              <Button size="sm" variant="outline" onClick={() => { setMode("examples"); setMobileOpen(false); }}>
                Examples
              </Button>
              {SECTIONS.map(({ key, label }) => (
                <a
                  key={key}
                  href={`#${key}`}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-8 items-center rounded-md border px-2.5 text-xs font-medium hover:bg-muted"
                >
                  {label}
                </a>
              ))}
            </div>
            <SidebarContent
              query={query}
              setQuery={setQuery}
              activeSlug={slug}
              onNavigate={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}

      {section ? (
        <main className="min-w-0 flex-1">
          {section === "blocks" && <BlocksPage />}
          {section === "charts" && <ChartsPage />}
          {section === "themes" && <ThemesPage />}
          {section === "docs" && <DocsPage />}
        </main>
      ) : mode === "examples" ? (
        <ExamplesSection compModules={compModules} compSources={compSources} />
      ) : (
        <div className="mx-auto flex w-full flex-1">
          <Sidebar query={query} setQuery={setQuery} activeSlug={slug} />
          <main className="min-w-0 flex-1">
            {slug === INSTALLATION_SLUG ? (
              <InstallationPage />
            ) : entry ? (
              <ComponentPage entry={entry} />
            ) : (
              <Overview />
            )}
          </main>
        </div>
      )}

      <QuickSearchDialog open={searchOpen} onOpenChange={setSearchOpen} onSelectMode={setMode} />
      <Toaster />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <DesignKitThemeProvider defaultTheme="default">
        <App />
      </DesignKitThemeProvider>
    </ThemeProvider>
  </StrictMode>
);
