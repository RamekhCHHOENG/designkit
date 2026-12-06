import { computed, onMounted, watch } from "vue";
import {
  THEME_PRESETS,
  getThemePreset,
  isThemePresetId,
  type ThemePresetId,
} from "~/utils/themes";

const STORAGE_KEY = "designkit-theme-preset";

export function useDesignKitTheme() {
  const theme = useState<ThemePresetId>("designkit-theme-preset", () => "default");
  const initialized = useState<boolean>("designkit-theme-initialized", () => false);

  const preset = computed(() => getThemePreset(theme.value));

  function applyToDom(id: ThemePresetId) {
    if (typeof document === "undefined") return;
    if (id === "default") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", id);
    }
  }

  function setTheme(next: ThemePresetId) {
    if (!isThemePresetId(next)) return;
    theme.value = next;
    applyToDom(next);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Storage unavailable
      }
    }
  }

  onMounted(() => {
    if (!initialized.value) {
      initialized.value = true;
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (isThemePresetId(stored)) {
          theme.value = stored;
        }
      } catch {
        // Storage unavailable
      }
    }
    applyToDom(theme.value);
  });

  watch(theme, (next) => {
    applyToDom(next);
  });

  return {
    theme,
    preset,
    presets: THEME_PRESETS,
    setTheme,
  };
}
