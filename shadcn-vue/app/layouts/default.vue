<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { catalogGroups } from "~/config/catalog";
import { SearchIcon, GithubIcon, MenuIcon, XIcon } from "lucide-vue-next";
import ExamplesSection from "~/components/ExamplesSection.vue";
import ThemesSection from "~/components/ThemesSection.vue";
import ThemePresetSwitcher from "~/components/ThemePresetSwitcher.vue";
import DesignKitLogo from "~/components/DesignKitLogo.vue";
import { ScrollProgress } from "~/registry/default/ui/scroll-progress";

const route = useRoute();
const clientHash = ref("");
const isMounted = ref(false);
const mobileNavOpen = ref(false);
const mode = useState<"components" | "examples" | "themes">("app-mode", () => "components");

function readHash() {
  if (typeof window !== "undefined") {
    clientHash.value = window.location.hash.replace(/^#/, "");
    if (clientHash.value === "themes") {
      mode.value = "themes";
    } else if (clientHash.value) {
      mode.value = "components";
    }
  }
}

onMounted(() => {
  isMounted.value = true;
  if (route.path === "/themes") {
    mode.value = "themes";
  }
  readHash();
  window.addEventListener("hashchange", readHash);
  window.addEventListener("popstate", readHash);
});

onUnmounted(() => {
  window.removeEventListener("hashchange", readHash);
  window.removeEventListener("popstate", readHash);
});

watch(
  () => route.hash,
  (newHash) => {
    const val = newHash ? newHash.replace(/^#/, "") : "";
    clientHash.value = val;
    if (val === "themes") {
      mode.value = "themes";
    } else if (val) {
      mode.value = "components";
    }
  },
  { immediate: true }
);

watch(
  () => route.path,
  (p) => {
    if (p === "/themes") mode.value = "themes";
    mobileNavOpen.value = false;
  }
);

const currentHash = computed(() => {
  if (!isMounted.value) return "";
  const fromRoute = route.hash ? route.hash.replace(/^#/, "") : "";
  return fromRoute || clientHash.value;
});

const searchQuery = ref("");

const filteredGroups = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return catalogGroups;
  return catalogGroups
    .map((group) => ({
      ...group,
      entries: group.entries.filter((entry) =>
        entry.title.toLowerCase().includes(q)
      ),
    }))
    .filter((group) => group.entries.length > 0);
});

const activeSlug = computed(() => {
  if (currentHash.value) return currentHash.value;
  if (route.path === "/installation") return "installation";
  return (route.params.component as string) ?? (route.path.replace("/components/", "") || "");
});

function selectMode(next: "components" | "examples" | "themes") {
  mode.value = next;
  if (typeof window !== "undefined") {
    if (next === "themes") {
      window.location.hash = "themes";
    } else if (window.location.hash === "#themes") {
      window.location.hash = "";
    }
  }
}
</script>

<template>
  <div class="flex min-h-svh flex-col">
    <ScrollProgress gradient />
    <!-- Header -->
    <header class="sticky top-0 z-50 flex h-14 items-center gap-3 border-b bg-background/95 px-4 md:px-6 backdrop-blur">
      <!-- Mobile sidebar toggle -->
      <button
        v-if="mode === 'components'"
        type="button"
        aria-label="Toggle component navigation"
        class="inline-flex size-8 items-center justify-center rounded-md border text-muted-foreground hover:bg-muted hover:text-foreground md:hidden"
        @click="mobileNavOpen = !mobileNavOpen"
      >
        <XIcon v-if="mobileNavOpen" class="size-4" />
        <MenuIcon v-else class="size-4" />
      </button>

      <NuxtLink to="/" class="text-sm font-semibold flex items-center gap-2 group shrink-0" @click="selectMode('components'); clientHash = ''">
        <DesignKitLogo :size="24" class="transition-transform group-hover:scale-105" />
        <span class="font-bold tracking-tight">DesignKit</span>
      </NuxtLink>

      <!-- Framework Switcher -->
      <FrameworkSwitch />

      <!-- Mode Switcher: Components | Examples | Themes -->
      <div class="hidden sm:flex items-center gap-0.5 rounded-full border bg-muted/50 p-0.5">
        <button
          type="button"
          class="rounded-full px-2.5 py-1 text-xs font-medium transition-colors"
          :class="mode === 'components' ? 'bg-background text-foreground shadow-xs font-semibold' : 'text-muted-foreground hover:text-foreground'"
          @click="selectMode('components')"
        >
          Components
        </button>
        <button
          type="button"
          class="rounded-full px-2.5 py-1 text-xs font-medium transition-colors"
          :class="mode === 'examples' ? 'bg-background text-foreground shadow-xs font-semibold' : 'text-muted-foreground hover:text-foreground'"
          @click="selectMode('examples')"
        >
          Examples
        </button>
        <button
          type="button"
          class="rounded-full px-2.5 py-1 text-xs font-medium transition-colors"
          :class="mode === 'themes' ? 'bg-background text-foreground shadow-xs font-semibold' : 'text-muted-foreground hover:text-foreground'"
          @click="selectMode('themes')"
        >
          Themes
        </button>
      </div>

      <div class="flex-1" />

      <!-- Live Design System Theme Switcher -->
      <ThemePresetSwitcher />

      <a
        href="https://github.com/RamekhCHHOENG/designkit"
        target="_blank"
        rel="noreferrer"
        aria-label="DesignKit on GitHub"
        class="text-muted-foreground hover:text-foreground transition-colors p-2"
      >
        <GithubIcon class="size-4" />
      </a>

      <!-- Dark Mode Toggle -->
      <ThemeToggle />
    </header>

    <!-- Mobile Navigation Drawer -->
    <div
      v-if="mobileNavOpen && mode === 'components'"
      class="fixed inset-0 top-14 z-40 flex md:hidden"
    >
      <div class="fixed inset-0 top-14 bg-background/80 backdrop-blur-xs" @click="mobileNavOpen = false" />
      <aside class="relative z-10 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto border-r bg-background px-4 py-5 shadow-xl">
        <div class="mb-4 flex items-center gap-1 rounded-full border bg-muted/50 p-0.5 sm:hidden">
          <button
            type="button"
            class="flex-1 rounded-full px-2 py-1 text-xs font-medium"
            :class="mode === 'components' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground'"
            @click="selectMode('components'); mobileNavOpen = false"
          >
            Components
          </button>
          <button
            type="button"
            class="flex-1 rounded-full px-2 py-1 text-xs font-medium"
            @click="selectMode('examples'); mobileNavOpen = false"
          >
            Examples
          </button>
          <button
            type="button"
            class="flex-1 rounded-full px-2 py-1 text-xs font-medium"
            @click="selectMode('themes'); mobileNavOpen = false"
          >
            Themes
          </button>
        </div>
        <label class="mb-3 flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-sm text-muted-foreground">
          <SearchIcon class="size-4 shrink-0" />
          <input
            v-model="searchQuery"
            placeholder="Filter components..."
            class="w-full bg-transparent outline-none placeholder:text-muted-foreground text-foreground"
          />
        </label>
        <NuxtLink
          to="/#installation"
          class="mb-3 block rounded-md px-2 py-1.5 text-sm font-medium hover:bg-muted"
          :class="activeSlug === 'installation' ? 'bg-muted text-foreground' : 'text-muted-foreground'"
          @click="mobileNavOpen = false"
        >
          Installation
        </NuxtLink>
        <div class="flex flex-col gap-5">
          <div v-for="group in filteredGroups" :key="group.name" class="flex flex-col gap-1">
            <span class="px-2 text-xs font-medium text-muted-foreground">{{ group.name }}</span>
            <NuxtLink
              v-for="entry in group.entries"
              :key="entry.slug"
              :to="`/#${entry.slug}`"
              class="flex items-center justify-between rounded-md px-2 py-1.5 text-sm hover:bg-muted"
              :class="activeSlug === entry.slug ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground'"
              @click="mobileNavOpen = false"
            >
              <span>{{ entry.title }}</span>
              <span
                v-if="entry.isNew"
                class="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary dark:bg-primary/20"
              >
                New
              </span>
            </NuxtLink>
          </div>
        </div>
      </aside>
    </div>

    <!-- Body: Themes Mode vs Examples Mode vs Components Mode -->
    <ThemesSection v-if="mode === 'themes'" />
    <ExamplesSection v-else-if="mode === 'examples'" />

    <div v-else class="mx-auto flex w-full flex-1">
      <!-- Left Sidebar -->
      <aside class="sticky top-14 hidden h-[calc(100svh-3.5rem)] w-64 shrink-0 overflow-y-auto border-r px-4 py-6 md:block">
        <!-- Components Mode Sidebar -->
        <nav class="flex flex-col gap-4">
          <!-- Search input -->
          <label class="flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-sm text-muted-foreground">
            <SearchIcon class="size-4 shrink-0" />
            <input
              v-model="searchQuery"
              placeholder="Filter components..."
              class="w-full bg-transparent outline-none placeholder:text-muted-foreground text-foreground"
            />
          </label>

          <!-- Installation Link -->
          <NuxtLink
            to="/#installation"
            class="block rounded-md px-2 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
            :class="activeSlug === 'installation' ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground'"
          >
            Installation
          </NuxtLink>

          <!-- Grouped Component List -->
          <div class="flex flex-col gap-5">
            <div
              v-for="group in filteredGroups"
              :key="group.name"
              class="flex flex-col gap-1"
            >
              <span class="px-2 text-xs font-medium text-muted-foreground">{{ group.name }}</span>
              <NuxtLink
                v-for="entry in group.entries"
                :key="entry.slug"
                :to="`/#${entry.slug}`"
                class="flex items-center justify-between rounded-md px-2 py-1.5 text-sm hover:bg-muted transition-colors"
                :class="activeSlug === entry.slug ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground'"
              >
                <span>{{ entry.title }}</span>
                <span
                  v-if="entry.isNew"
                  class="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary dark:bg-primary/20"
                >
                  New
                </span>
              </NuxtLink>
            </div>
            <div v-if="filteredGroups.length === 0" class="px-2 text-sm text-muted-foreground">
              No matches.
            </div>
          </div>
        </nav>
      </aside>

      <!-- Main Content -->
      <main class="min-w-0 flex-1">
        <slot />
      </main>
    </div>
  </div>
</template>
