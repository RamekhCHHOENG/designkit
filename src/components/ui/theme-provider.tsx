"use client";

import * as React from "react";
import { CheckIcon, PaletteIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  THEME_PRESETS,
  applyDesignKitTheme,
  getThemePreset,
  isThemePresetId,
  type ThemePreset,
  type ThemePresetId,
} from "@/lib/themes";

export interface DesignKitThemeContextValue {
  theme: ThemePresetId;
  preset: ThemePreset;
  setTheme: (theme: ThemePresetId) => void;
  presets: readonly ThemePreset[];
}

const DesignKitThemeContext = React.createContext<DesignKitThemeContextValue | null>(null);

export interface DesignKitThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: ThemePresetId;
  value?: ThemePresetId;
  onThemeChange?: (theme: ThemePresetId) => void;
  storageKey?: string;
  attribute?: string;
  enablePersistence?: boolean;
}

export function DesignKitThemeProvider({
  children,
  defaultTheme = "default",
  value: controlledTheme,
  onThemeChange,
  storageKey = "designkit-theme-preset",
  attribute = "data-theme",
  enablePersistence = true,
}: DesignKitThemeProviderProps) {
  const [internalTheme, setInternalTheme] = React.useState<ThemePresetId>(() => {
    if (controlledTheme) return controlledTheme;
    if (enablePersistence && typeof window !== "undefined") {
      try {
        const stored = window.localStorage.getItem(storageKey);
        if (isThemePresetId(stored)) return stored;
      } catch {
        // Storage unavailable
      }
    }
    return defaultTheme;
  });

  const activeTheme = controlledTheme ?? internalTheme;
  const preset = React.useMemo(() => getThemePreset(activeTheme), [activeTheme]);

  React.useEffect(() => {
    applyDesignKitTheme(activeTheme, undefined, attribute);
    if (enablePersistence && typeof window !== "undefined") {
      try {
        window.localStorage.setItem(storageKey, activeTheme);
      } catch {
        // Storage unavailable
      }
    }
  }, [activeTheme, attribute, enablePersistence, storageKey]);

  const setTheme = React.useCallback(
    (next: ThemePresetId) => {
      if (!isThemePresetId(next)) return;
      if (controlledTheme === undefined) {
        setInternalTheme(next);
      }
      onThemeChange?.(next);
    },
    [controlledTheme, onThemeChange]
  );

  const contextValue = React.useMemo<DesignKitThemeContextValue>(
    () => ({
      theme: activeTheme,
      preset,
      setTheme,
      presets: THEME_PRESETS,
    }),
    [activeTheme, preset, setTheme]
  );

  return (
    <DesignKitThemeContext.Provider value={contextValue}>
      {children}
    </DesignKitThemeContext.Provider>
  );
}

export function useDesignKitTheme(): DesignKitThemeContextValue {
  const ctx = React.useContext(DesignKitThemeContext);
  if (ctx) return ctx;
  return {
    theme: "default",
    preset: getThemePreset("default"),
    setTheme: (next) => {
      applyDesignKitTheme(next);
    },
    presets: THEME_PRESETS,
  };
}

export interface ThemePresetPickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value?: ThemePresetId;
  onValueChange?: (theme: ThemePresetId) => void;
  align?: "start" | "end";
  compact?: boolean;
}

export function ThemePresetPicker({
  value: propValue,
  onValueChange,
  align = "end",
  compact = false,
  className,
  ...props
}: ThemePresetPickerProps) {
  const ctx = useDesignKitTheme();
  const activeId = propValue ?? ctx.theme;
  const activePreset = getThemePreset(activeId);
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const select = (id: ThemePresetId) => {
    if (onValueChange) {
      onValueChange(id);
    } else {
      ctx.setTheme(id);
    }
    setOpen(false);
  };

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      data-slot="theme-preset-picker"
      className={cn("relative inline-block", className)}
      {...props}
    >
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Design theme: ${activePreset.name}`}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex items-center gap-2 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          compact && "px-2"
        )}
      >
        <span
          aria-hidden="true"
          className="size-3 rounded-full border border-foreground/20 shrink-0"
          style={{ backgroundColor: activePreset.preview.lightAccent }}
        />
        {!compact && <span className="max-w-20 truncate">{activePreset.name}</span>}
        <PaletteIcon className="size-3.5 text-muted-foreground shrink-0" />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Choose design theme"
          className={cn(
            "absolute top-full mt-2 z-50 w-72 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg outline-none animate-in fade-in-0 zoom-in-95",
            align === "end" ? "right-0" : "left-0"
          )}
        >
          <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Design System Theme
          </div>
          <div className="flex flex-col gap-0.5">
            {THEME_PRESETS.map((preset) => {
              const selected = preset.id === activeId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => select(preset.id)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    selected
                      ? "bg-accent text-accent-foreground font-medium"
                      : "text-foreground hover:bg-muted/70"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="flex size-6 shrink-0 items-center justify-center rounded-md border border-border/70 shadow-2xs"
                      style={{ backgroundColor: preset.preview.lightBg }}
                    >
                      <span
                        className="size-3 rounded-full"
                        style={{ backgroundColor: preset.preview.lightAccent }}
                      />
                    </span>
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-medium">{preset.name}</span>
                        <span className="rounded bg-muted px-1 py-0.2 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
                          {preset.badge}
                        </span>
                      </div>
                      <span className="truncate text-[10px] text-muted-foreground">
                        {preset.tagline}
                      </span>
                    </div>
                  </div>
                  {selected && <CheckIcon className="size-3.5 text-primary shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
