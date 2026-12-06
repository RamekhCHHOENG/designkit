<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { CheckIcon, PaletteIcon } from "lucide-vue-next";
import { useDesignKitTheme } from "~/composables/useDesignKitTheme";

const { theme, preset, presets, setTheme } = useDesignKitTheme();
const open = ref(false);
const containerRef = ref<HTMLElement | null>(null);

function handleClickOutside(e: MouseEvent) {
  if (containerRef.value && !containerRef.value.contains(e.target as Node)) {
    open.value = false;
  }
}

function handleKeyDown(e: KeyboardEvent) {
  if (e.key === "Escape") open.value = false;
}

onMounted(() => {
  document.addEventListener("mousedown", handleClickOutside);
  document.addEventListener("keydown", handleKeyDown);
});

onUnmounted(() => {
  document.removeEventListener("mousedown", handleClickOutside);
  document.removeEventListener("keydown", handleKeyDown);
});
</script>

<template>
  <div ref="containerRef" data-slot="theme-preset-picker" class="relative inline-block">
    <button
      type="button"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-label="`Design theme: ${preset.name}`"
      class="inline-flex items-center gap-2 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      @click="open = !open"
    >
      <span
        aria-hidden="true"
        class="size-3 rounded-full border border-foreground/20 shrink-0"
        :style="{ backgroundColor: preset.preview.lightAccent }"
      />
      <span class="hidden sm:inline max-w-20 truncate">{{ preset.name }}</span>
      <PaletteIcon class="size-3.5 text-muted-foreground shrink-0" />
    </button>

    <div
      v-if="open"
      role="listbox"
      aria-label="Choose design theme"
      class="absolute right-0 top-full mt-2 z-50 w-72 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg outline-none animate-in fade-in-0 zoom-in-95"
    >
      <div class="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        Design System Theme
      </div>
      <div class="flex flex-col gap-0.5">
        <button
          v-for="item in presets"
          :key="item.id"
          type="button"
          role="option"
          :aria-selected="theme === item.id"
          class="flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring"
          :class="
            theme === item.id
              ? 'bg-accent text-accent-foreground font-medium'
              : 'text-foreground hover:bg-muted/70'
          "
          @click="
            setTheme(item.id);
            open = false;
          "
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <span
              aria-hidden="true"
              class="flex size-6 shrink-0 items-center justify-center rounded-md border border-border/70 shadow-2xs"
              :style="{ backgroundColor: item.preview.lightBg }"
            >
              <span
                class="size-3 rounded-full"
                :style="{ backgroundColor: item.preview.lightAccent }"
              />
            </span>
            <div class="flex flex-col min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="truncate font-medium">{{ item.name }}</span>
                <span class="rounded bg-muted px-1 py-0.2 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {{ item.badge }}
                </span>
              </div>
              <span class="truncate text-[10px] text-muted-foreground">{{ item.tagline }}</span>
            </div>
          </div>
          <CheckIcon v-if="theme === item.id" class="size-3.5 text-primary shrink-0" />
        </button>
      </div>
    </div>
  </div>
</template>
