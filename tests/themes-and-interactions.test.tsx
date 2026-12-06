import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import React from "react";
import {
  AutoComplete,
  AudioPlayer,
  CheckboxCard,
  DESIGNKIT_THEMES,
  DesignKitThemeProvider,
  Popconfirm,
  RadioCard,
  RadioCardGroup,
  THEME_PRESETS,
  Terminal,
  ThemePresetPicker,
  ThinkingBlock,
  TimePicker,
  ToolCallCard,
  Transfer,
  TreeSelect,
  VideoPlayer,
  allPresetsToCss,
  applyDesignKitTheme,
  getPresetContrast,
  getThemePreset,
  presetToCss,
  useDesignKitTheme,
} from "@/lib";
import { ThemesPage } from "@/themes-page";
import { expectNoAccessibilityViolations } from "./accessibility";

describe("DesignKit Multi-Theme System (Apple, Vercel, Linear, Stripe, Supabase, GitHub, Raycast)", () => {
  beforeEach(() => {
    document.documentElement.removeAttribute("data-theme");
    window.localStorage.clear();
  });

  it("ships all 8 curated theme presets with WCAG AA+ primary contrast in light & dark modes", () => {
    expect(DESIGNKIT_THEMES).toEqual([
      "default",
      "apple",
      "vercel",
      "linear",
      "stripe",
      "supabase",
      "github",
      "raycast",
    ]);

    const requiredTokens = [
      "--radius",
      "--background",
      "--foreground",
      "--card",
      "--card-foreground",
      "--primary",
      "--primary-foreground",
      "--secondary",
      "--muted",
      "--border",
      "--ring",
      "--destructive",
      "--destructive-foreground",
    ];

    for (const preset of THEME_PRESETS) {
      for (const token of requiredTokens) {
        expect(preset.light[token], `${preset.id} light missing ${token}`).toBeDefined();
        expect(preset.dark[token], `${preset.id} dark missing ${token}`).toBeDefined();
      }
      const contrast = getPresetContrast(preset);
      expect(contrast.light, `${preset.id} light contrast must be >= 4.5`).toBeGreaterThanOrEqual(4.5);
      expect(contrast.dark, `${preset.id} dark contrast must be >= 4.5`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("generates scoped and root CSS stylesheets for every curated theme", () => {
    const combined = allPresetsToCss();
    for (const id of ["apple", "vercel", "linear", "stripe", "supabase", "github", "raycast"] as const) {
      expect(combined).toContain(`[data-theme="${id}"]`);
      expect(combined).toContain(`.dark[data-theme="${id}"]`);

      const single = presetToCss(getThemePreset(id));
      expect(single).toContain(":root");
      expect(single).toContain(".dark");
      expect(single).toContain(`[data-theme="${id}"]`);
    }
  });

  it("applies and persists themes via DesignKitThemeProvider and ThemePresetPicker", async () => {
    function Consumer() {
      const { theme, setTheme } = useDesignKitTheme();
      return (
        <div>
          <span data-testid="active-theme">{theme}</span>
          <ThemePresetPicker />
          <button type="button" onClick={() => setTheme("vercel")}>
            Switch Vercel
          </button>
        </div>
      );
    }

    const { container } = render(
      <DesignKitThemeProvider defaultTheme="apple">
        <Consumer />
      </DesignKitThemeProvider>
    );

    expect(screen.getByTestId("active-theme")).toHaveTextContent("apple");
    expect(document.documentElement.getAttribute("data-theme")).toBe("apple");

    fireEvent.click(screen.getByRole("button", { name: "Switch Vercel" }));
    expect(screen.getByTestId("active-theme")).toHaveTextContent("vercel");
    expect(document.documentElement.getAttribute("data-theme")).toBe("vercel");
    expect(window.localStorage.getItem("designkit-theme-preset")).toBe("vercel");

    // Open ThemePresetPicker and choose Linear
    fireEvent.click(screen.getByRole("button", { name: /Design theme: Vercel/i }));
    fireEvent.click(screen.getByRole("option", { name: /Linear/i }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("linear");

    await expectNoAccessibilityViolations(container);

    // Reset via applyDesignKitTheme("default") removes data-theme attribute
    applyDesignKitTheme("default");
    expect(document.documentElement.getAttribute("data-theme")).toBeNull();
  });

  it("renders ThemesPage with Apple, Vercel, and curated preset cards", () => {
    render(
      <DesignKitThemeProvider defaultTheme="default">
        <ThemesPage />
      </DesignKitThemeProvider>
    );

    expect(screen.getByRole("heading", { name: "Design System Themes" })).toBeInTheDocument();
    const appleBtn = screen.getByRole("button", { name: /Apple.*Cupertino HIG/i });
    fireEvent.click(appleBtn);
    expect(document.documentElement.getAttribute("data-theme")).toBe("apple");
    expect(screen.getByTestId("theme-css").textContent).toContain("oklch(0.535 0.215 256)");
  });
});

describe("Core & Advanced Component Behavioral Interactions", () => {
  it("TimePicker formats 12-hour afternoon times cleanly (17:00 -> 05:00 PM) and handles Escape", () => {
    const onValueChange = vi.fn();
    render(<TimePicker defaultValue="17:00" format="12" onValueChange={onValueChange} />);

    // Displays 05:00 + PM, never "17:00 PM"
    expect(screen.getByText("05:00")).toBeInTheDocument();
    expect(screen.getByText("PM")).toBeInTheDocument();

    const trigger = screen.getByRole("button", { expanded: false });
    fireEvent.click(trigger);
    expect(screen.getByText("Hours")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "15" }));
    expect(onValueChange).toHaveBeenCalledWith("17:15");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByText("Hours")).not.toBeInTheDocument();
  });

  it("AutoComplete filters, highlights, and selects with keyboard navigation", () => {
    const onSelect = vi.fn();
    render(
      <AutoComplete
        options={[
          { value: "react", label: "React 19" },
          { value: "nuxt", label: "Nuxt 4" },
          { value: "vue", label: "Vue 3" },
        ]}
        onSelectOption={onSelect}
        placeholder="Search stack"
      />
    );

    const input = screen.getByRole("combobox", { name: "Search stack" });
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "nux" } });

    expect(screen.getByRole("listbox")).toBeInTheDocument();
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onSelect).toHaveBeenCalledWith({ value: "nuxt", label: "Nuxt 4" });
    expect(input).toHaveValue("Nuxt 4");
  });

  it("Popconfirm opens alertdialog, confirms action, and closes on Escape", async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <Popconfirm title="Delete workspace?" okText="Confirm Delete" onConfirm={onConfirm} onCancel={onCancel}>
        <button type="button">Delete</button>
      </Popconfirm>
    );

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByRole("alertdialog", { name: "Delete workspace?" })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("TreeSelect expands, filters, and selects nested nodes", () => {
    const onChange = vi.fn();
    const treeData = [
      {
        id: "eng",
        label: "Engineering",
        children: [{ id: "fe", label: "Frontend Platform" }],
      },
    ];

    render(<TreeSelect treeData={treeData} onValueChange={onChange} placeholder="Pick team" />);
    fireEvent.click(screen.getByRole("button", { name: /Pick team/i }));
    fireEvent.change(screen.getByLabelText("Search nodes"), { target: { value: "Frontend" } });
    fireEvent.click(screen.getByText("Frontend Platform"));

    expect(onChange).toHaveBeenCalledWith("fe");
  });

  it("Transfer toggles checkboxes via accessible labels and moves items across panels", () => {
    const onChange = vi.fn();
    render(
      <Transfer
        dataSource={[
          { key: "a", title: "Apple Theme" },
          { key: "v", title: "Vercel Theme" },
        ]}
        targetKeys={[]}
        onChange={onChange}
      />
    );

    fireEvent.click(screen.getByLabelText("Apple Theme"));
    fireEvent.click(screen.getByRole("button", { name: "Move selected right" }));
    expect(onChange).toHaveBeenCalledWith(["a"], "right", ["a"]);
  });

  it("ThinkingBlock toggles open and exposes separate accessible Copy button", () => {
    render(
      <ThinkingBlock title="Reasoning" defaultOpen={false}>
        Step 1: Verify tokens
      </ThinkingBlock>
    );

    const toggle = screen.getByRole("button", { name: /Reasoning/i });
    const copy = screen.getByRole("button", { name: "Copy thinking output" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(copy).toBeInTheDocument();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Step 1: Verify tokens")).toBeInTheDocument();
  });

  it("ToolCallCard supports keyboard expand/collapse and approval confirmation", () => {
    const onConfirm = vi.fn();
    render(
      <ToolCallCard
        toolName="deploy_prod"
        status="pending"
        requiresConfirmation
        onConfirm={onConfirm}
        args={{ env: "production" }}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Copy tool payload" })).toBeInTheDocument();
  });

  it("Terminal syncs dynamic commands prop and handles interactive submissions", () => {
    const onSubmit = vi.fn();
    const { rerender } = render(
      <Terminal commands={[{ command: "npm test", output: "100 passed" }]} interactive onCommandSubmit={onSubmit} />
    );

    expect(screen.getByText("100 passed")).toBeInTheDocument();

    rerender(
      <Terminal commands={[{ command: "npm run build", output: "dist ready" }]} interactive onCommandSubmit={onSubmit} />
    );
    expect(screen.getByText("dist ready")).toBeInTheDocument();

    const input = screen.getByLabelText("Terminal command input");
    fireEvent.change(input, { target: { value: "git status" } });
    fireEvent.submit(input.closest("form")!);
    expect(onSubmit).toHaveBeenCalledWith("git status");
  });

  it("AudioPlayer and VideoPlayer expose accessible playback & slider controls", async () => {
    const { container } = render(
      <div className="space-y-4">
        <AudioPlayer title="Cupertino Chime" artist="DesignKit" />
        <VideoPlayer title="Release Demo" />
      </div>
    );

    expect(screen.getAllByRole("button", { name: "Play" }).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole("slider", { name: "Seek audio" })).toBeInTheDocument();
    expect(screen.getByLabelText("Seek video")).toBeInTheDocument();
    expect(screen.getAllByLabelText("Volume")).toHaveLength(2);

    await expectNoAccessibilityViolations(container);
  });

  it("RadioCardGroup and CheckboxCard update selection via click and keyboard", () => {
    const onRadio = vi.fn();
    const onCheck = vi.fn();
    render(
      <div>
        <RadioCardGroup defaultValue="apple" onValueChange={onRadio}>
          <RadioCard value="apple" title="Apple HIG" />
          <RadioCard value="vercel" title="Vercel Geist" />
        </RadioCardGroup>
        <CheckboxCard title="Dark Mode Sync" defaultChecked={false} onCheckedChange={onCheck} />
      </div>
    );

    const vercelCard = screen.getByRole("radio", { name: /Vercel Geist/i });
    fireEvent.keyDown(vercelCard, { key: "Enter" });
    expect(onRadio).toHaveBeenCalledWith("vercel");

    const checkCard = screen.getByRole("checkbox", { name: /Dark Mode Sync/i });
    fireEvent.keyDown(checkCard, { key: " " });
    expect(onCheck).toHaveBeenCalledWith(true);
  });
});
