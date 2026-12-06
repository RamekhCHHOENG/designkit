<script setup lang="ts">
import { ref, computed } from "vue";
import { CheckIcon, CopyIcon, MoonIcon, RotateCcwIcon, SparklesIcon, SunIcon } from "lucide-vue-next";
import { Badge } from "@/registry/default/ui/badge";
import { Button } from "@/registry/default/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/default/ui/card";
import { Input } from "@/registry/default/ui/input";
import { Label } from "@/registry/default/ui/label";
import { Progress } from "@/registry/default/ui/progress";
import { Switch } from "@/registry/default/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/default/ui/tabs";
import { useDesignKitTheme } from "~/composables/useDesignKitTheme";
import { presetToCssVars } from "~/utils/themes";

const { theme, preset, presets, setTheme } = useDesignKitTheme();

const previewMode = ref<"light" | "dark">("light");
const copiedTab = ref<string | null>(null);
const notifyEnabled = ref(true);

const previewStyle = computed(() => ({
  ...(previewMode.value === "dark" ? preset.value.dark : preset.value.light),
  fontFamily: preset.value.fontSans,
}));

const cssSnippet = computed(() => presetToCssVars(preset.value));

const nuxtSnippet = computed(
  () => `// 1. nuxt.config.ts — load DesignKit theme stylesheet
export default defineNuxtConfig({
  css: [
    "~/assets/css/tailwind.css",
    "@ramekhchhoeng/designkit/themes/${preset.value.id}.css",
  ],
});

// 2. Or load all 8 themes and switch dynamically via data-theme:
// css: ["~/assets/css/tailwind.css", "@ramekhchhoeng/designkit/themes.css"]
useHead({
  htmlAttrs: { "data-theme": "${preset.value.id}" },
});`
);

const reactSnippet = computed(
  () => `// Option 1: Drop-in theme CSS (React / Next.js / Vite)
import "@ramekhchhoeng/designkit/styles.css";
import "@ramekhchhoeng/designkit/themes/${preset.value.id}.css";

// Option 2: Live multi-theme provider
import { DesignKitThemeProvider, ThemePresetPicker } from "@ramekhchhoeng/designkit";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <DesignKitThemeProvider defaultTheme="${preset.value.id}">
      {children}
    </DesignKitThemeProvider>
  );
}`
);

async function copyText(key: string, text: string) {
  try {
    await navigator.clipboard.writeText(text);
    copiedTab.value = key;
    setTimeout(() => {
      copiedTab.value = null;
    }, 1500);
  } catch {
    // Clipboard unavailable
  }
}
</script>

<template>
  <div class="flex flex-col">
    <section class="border-b">
      <div class="mx-auto flex max-w-4xl flex-col items-center gap-3 px-6 py-12 text-center md:py-16">
        <Badge variant="secondary" class="rounded-full px-3 py-0.5 text-xs">
          8 Curated Design Systems · Nuxt 4 / Vue 3 &amp; React Ready
        </Badge>
        <h1 class="text-4xl leading-tight font-semibold tracking-tight text-balance lg:text-5xl">
          Design System Themes
        </h1>
        <p class="max-w-2xl text-base text-balance text-muted-foreground sm:text-lg">
          Switch live between Apple Cupertino HIG, Vercel Geist, Linear, Stripe, Supabase, GitHub Primer,
          and Raycast — using the exact same OKLCH tokens across React and Nuxt/Vue workspaces.
        </p>
      </div>
    </section>

    <!-- Curated Theme Cards -->
    <section class="border-b bg-muted/20">
      <div class="mx-auto w-full max-w-screen-2xl px-4 py-6 lg:px-6">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-sm font-semibold">Curated Presets</h2>
            <p class="text-xs text-muted-foreground">
              Selecting any preset applies it live across the entire DesignKit Vue showcase.
            </p>
          </div>
          <Button variant="outline" size="sm" @click="setTheme('default')">
            <RotateCcwIcon class="size-3.5" />
            <span>Reset</span>
          </Button>
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <button
            v-for="item in presets"
            :key="item.id"
            type="button"
            :aria-pressed="theme === item.id"
            class="flex flex-col gap-2.5 rounded-xl border bg-card p-3.5 text-left transition-all hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            :class="theme === item.id ? 'border-primary ring-2 ring-primary/30 shadow-sm' : 'border-border'"
            @click="setTheme(item.id)"
          >
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <span
                  aria-hidden="true"
                  class="flex size-7 shrink-0 items-center justify-center rounded-lg border border-border/80 shadow-2xs"
                  :style="{ backgroundColor: item.preview.lightBg }"
                >
                  <span
                    class="size-3.5 rounded-full"
                    :style="{ backgroundColor: item.preview.lightAccent }"
                  />
                </span>
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="text-sm font-semibold text-foreground truncate">{{ item.name }}</span>
                  <span class="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                    {{ item.badge }}
                  </span>
                </div>
              </div>
              <div class="flex items-center gap-1 shrink-0" aria-hidden="true">
                <span
                  class="size-3.5 rounded-full border border-border/80"
                  :style="{ backgroundColor: item.preview.lightBg }"
                />
                <span
                  class="size-3.5 rounded-full border border-border/80"
                  :style="{ backgroundColor: item.preview.darkBg }"
                />
                <span
                  class="size-3.5 rounded-full border border-border/80"
                  :style="{ backgroundColor: item.preview.darkAccent }"
                />
              </div>
            </div>
            <p class="text-xs text-muted-foreground leading-relaxed">{{ item.tagline }}</p>
          </button>
        </div>
      </div>
    </section>

    <!-- Live Preview & Export Snippets -->
    <div class="mx-auto flex w-full max-w-screen-2xl flex-col gap-6 px-4 py-8 lg:px-6">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <h2 class="text-sm font-medium text-muted-foreground">Live Component Preview</h2>
          <Badge variant="outline">{{ preset.name }} · {{ preset.badge }}</Badge>
        </div>
        <div class="flex items-center gap-1 rounded-full border p-0.5">
          <button
            type="button"
            :aria-pressed="previewMode === 'light'"
            class="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors"
            :class="previewMode === 'light' ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'"
            @click="previewMode = 'light'"
          >
            <SunIcon class="size-3.5" />
            <span>Light</span>
          </button>
          <button
            type="button"
            :aria-pressed="previewMode === 'dark'"
            class="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors"
            :class="previewMode === 'dark' ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'"
            @click="previewMode = 'dark'"
          >
            <MoonIcon class="size-3.5" />
            <span>Dark</span>
          </button>
        </div>
      </div>

      <div
        :data-theme="preset.id === 'default' ? undefined : preset.id"
        :class="['rounded-xl border bg-background p-4 text-foreground md:p-6 transition-colors', previewMode === 'dark' && 'dark']"
        :style="previewStyle"
      >
        <div class="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Create Nuxt Workspace</CardTitle>
              <CardDescription>Apply {{ preset.name }} tokens consistently across every page.</CardDescription>
            </CardHeader>
            <CardContent class="flex flex-col gap-4">
              <div class="flex flex-col gap-1.5">
                <Label for="vue-theme-name">Project name</Label>
                <Input id="vue-theme-name" model-value="cinevault-nuxt" placeholder="my-nuxt-app" />
              </div>
              <div class="flex items-center gap-2">
                <Switch id="vue-theme-notify" v-model:checked="notifyEnabled" />
                <Label for="vue-theme-notify">Sync dark mode with system preference</Label>
              </div>
              <Progress :model-value="76" />
            </CardContent>
            <CardFooter class="flex-wrap gap-2">
              <Button>Deploy</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Delete</Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tokens &amp; Interactions</CardTitle>
              <CardDescription>{{ preset.description }}</CardDescription>
            </CardHeader>
            <CardContent class="flex flex-col gap-4">
              <div class="flex flex-wrap gap-2">
                <Badge>Primary</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="outline">Outline</Badge>
                <Badge variant="destructive">Destructive</Badge>
              </div>
              <Tabs default-value="nuxt">
                <TabsList>
                  <TabsTrigger value="nuxt">Nuxt 4</TabsTrigger>
                  <TabsTrigger value="react">React 19</TabsTrigger>
                  <TabsTrigger value="tokens">OKLCH</TabsTrigger>
                </TabsList>
                <TabsContent value="nuxt" class="pt-2 text-sm text-muted-foreground">
                  Set <code class="rounded bg-muted px-1">data-theme="{{ preset.id }}"</code> on your HTML element to style every shadcn-vue primitive.
                </TabsContent>
                <TabsContent value="react" class="pt-2 text-sm text-muted-foreground">
                  The React library ships identical token values in <code class="rounded bg-muted px-1">@ramekhchhoeng/designkit/themes/{{ preset.id }}.css</code>.
                </TabsContent>
                <TabsContent value="tokens" class="pt-2 text-sm text-muted-foreground">
                  Base corner radius: <code class="rounded bg-muted px-1">{{ preset.radius }}rem</code> · Calibrated for WCAG AA+ contrast.
                </TabsContent>
              </Tabs>
              <div class="flex items-start gap-2.5 rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground">
                <SparklesIcon class="size-4 text-primary shrink-0 mt-0.5" />
                <span>Zero runtime overhead — pure CSS custom properties work with SSR, static prerendering, and Tailwind v4.</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <!-- Copyable Setup Snippets -->
      <Tabs default-value="nuxt">
        <TabsList>
          <TabsTrigger value="nuxt">Nuxt / Vue Setup</TabsTrigger>
          <TabsTrigger value="react">React / Next.js Setup</TabsTrigger>
          <TabsTrigger value="css">Raw CSS Variables</TabsTrigger>
        </TabsList>

        <TabsContent value="nuxt" class="mt-3 flex flex-col gap-2">
          <div class="flex items-center justify-between">
            <span class="text-xs text-muted-foreground">Drop into any Nuxt 3/4 or Vue 3 workspace project.</span>
            <Button size="sm" @click="copyText('nuxt', nuxtSnippet)">
              <CheckIcon v-if="copiedTab === 'nuxt'" class="size-3.5" />
              <CopyIcon v-else class="size-3.5" />
              <span>{{ copiedTab === 'nuxt' ? 'Copied' : 'Copy Nuxt' }}</span>
            </Button>
          </div>
          <pre class="max-h-96 overflow-auto rounded-xl border bg-muted/40 p-4 text-xs leading-relaxed font-mono"><code>{{ nuxtSnippet }}</code></pre>
        </TabsContent>

        <TabsContent value="react" class="mt-3 flex flex-col gap-2">
          <div class="flex items-center justify-between">
            <span class="text-xs text-muted-foreground">Drop into any Next.js or Vite React project.</span>
            <Button size="sm" @click="copyText('react', reactSnippet)">
              <CheckIcon v-if="copiedTab === 'react'" class="size-3.5" />
              <CopyIcon v-else class="size-3.5" />
              <span>{{ copiedTab === 'react' ? 'Copied' : 'Copy React' }}</span>
            </Button>
          </div>
          <pre class="max-h-96 overflow-auto rounded-xl border bg-muted/40 p-4 text-xs leading-relaxed font-mono"><code>{{ reactSnippet }}</code></pre>
        </TabsContent>

        <TabsContent value="css" class="mt-3 flex flex-col gap-2">
          <div class="flex items-center justify-between">
            <span class="text-xs text-muted-foreground">Paste directly into <code class="rounded bg-muted px-1">tailwind.css</code>.</span>
            <Button size="sm" @click="copyText('css', cssSnippet)">
              <CheckIcon v-if="copiedTab === 'css'" class="size-3.5" />
              <CopyIcon v-else class="size-3.5" />
              <span>{{ copiedTab === 'css' ? 'Copied' : 'Copy CSS' }}</span>
            </Button>
          </div>
          <pre class="max-h-96 overflow-auto rounded-xl border bg-muted/40 p-4 text-xs leading-relaxed font-mono"><code>{{ cssSnippet }}</code></pre>
        </TabsContent>
      </Tabs>
    </div>
  </div>
</template>
