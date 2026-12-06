import { render, cleanup } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import axe from "axe-core";
import { catalog } from "@/catalog";

// Core custom & enriched DesignKit primitives enforced to have ZERO axe-core violations.
const STRICT_A11Y_SLUGS = new Set([
  "audio-player",
  "auto-complete",
  "card-choice",
  "chat-container",
  "code-block",
  "color-picker",
  "comparison-slider",
  "contribution-graph",
  "copy-button",
  "delta-badge",
  "descriptions",
  "designkit-logo",
  "diff-viewer",
  "direction",
  "dock",
  "file-dropzone",
  "file-tree",
  "filter-chips",
  "float-button",
  "icon-motion",
  "item",
  "marquee",
  "media-gallery",
  "mentions",
  "message",
  "message-scroller",
  "model-selector",
  "multiselect",
  "number-input",
  "number-ticker",
  "password-input",
  "popconfirm",
  "price-card",
  "prompt-input",
  "qr-code",
  "rating",
  "result",
  "ring-progress",
  "scroll-progress",
  "scroll-shadow",
  "segmented-control",
  "shimmer-button",
  "signature-pad",
  "snippet",
  "sparkline",
  "spoiler",
  "spotlight",
  "statistic",
  "stepper",
  "table-of-contents",
  "tag",
  "tags-input",
  "terminal",
  "theme-provider",
  "thinking-block",
  "tilt-card",
  "time-picker",
  "timeline",
  "tool-call-card",
  "trace",
  "tracker",
  "transfer",
  "tree-select",
  "video-player",
  "watermark",
]);

describe("Full Catalog Runtime & Accessibility Verification", () => {
  it("ensures every single UI component in the catalog has at least one working example", () => {
    const missing = catalog.filter((entry) => entry.examples.length === 0).map((entry) => entry.slug);
    expect(missing).toEqual([]);
    expect(catalog.length).toBeGreaterThanOrEqual(138);
  });

  it("renders all catalog component examples with zero crashes, zero console errors, and strict a11y on DesignKit primitives", async () => {
    const renderFailures: Array<{ slug: string; example: string; error: string }> = [];
    const consoleErrors: Array<{ slug: string; example: string; messages: string[] }> = [];
    const strictA11yFailures: Array<{
      slug: string;
      example: string;
      violations: Array<{ id: string; impact: string | null | undefined; sample: string }>;
    }> = [];

    for (const entry of catalog) {
      for (const ex of entry.examples) {
        const errors: string[] = [];
        const errSpy = vi.spyOn(console, "error").mockImplementation((...args) => {
          const msg = args.map((a) => (typeof a === "string" ? a : String(a))).join(" ");
          if (
            !msg.includes("Not implemented: HTMLCanvasElement") &&
            !msg.includes("Could not render this chart")
          ) {
            errors.push(msg);
          }
        });

        try {
          const Comp = ex.Component;
          const { container } = render(<Comp />);
          if (!container.innerHTML.trim()) {
            renderFailures.push({ slug: entry.slug, example: ex.slug, error: "Rendered empty HTML" });
          } else if (STRICT_A11Y_SLUGS.has(entry.slug)) {
            const axeResult = await axe.run(container, {
              rules: {
                "color-contrast": { enabled: false },
                region: { enabled: false },
              },
            });
            if (axeResult.violations.length > 0) {
              strictA11yFailures.push({
                slug: entry.slug,
                example: ex.slug,
                violations: axeResult.violations.map((v) => ({
                  id: v.id,
                  impact: v.impact,
                  sample: v.nodes[0]?.html?.slice(0, 120) ?? "",
                })),
              });
            }
          }
        } catch (err) {
          renderFailures.push({
            slug: entry.slug,
            example: ex.slug,
            error: err instanceof Error ? err.message : String(err),
          });
        } finally {
          errSpy.mockRestore();
          cleanup();
        }

        if (errors.length > 0) {
          consoleErrors.push({ slug: entry.slug, example: ex.slug, messages: errors.slice(0, 3) });
        }
      }
    }

    expect(renderFailures).toEqual([]);
    expect(consoleErrors).toEqual([]);
    expect(strictA11yFailures).toEqual([]);
  }, 120000);
});
