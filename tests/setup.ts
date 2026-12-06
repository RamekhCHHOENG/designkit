import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Polyfill window.matchMedia for JSDOM
if (typeof window !== "undefined") {
  window.matchMedia =
    window.matchMedia ||
    function (query: string) {
      return {
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      };
    };

  // Polyfill ResizeObserver for JSDOM
  class ResizeObserverPolyfill {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  window.ResizeObserver = window.ResizeObserver || ResizeObserverPolyfill;
  global.ResizeObserver = global.ResizeObserver || ResizeObserverPolyfill;

  // Polyfill IntersectionObserver for JSDOM (used by Embla Carousel, EChart, etc.)
  class IntersectionObserverPolyfill {
    readonly root = null;
    readonly rootMargin = "";
    readonly thresholds: ReadonlyArray<number> = [];
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }
  window.IntersectionObserver =
    window.IntersectionObserver ||
    (IntersectionObserverPolyfill as unknown as typeof IntersectionObserver);
  global.IntersectionObserver =
    global.IntersectionObserver ||
    (IntersectionObserverPolyfill as unknown as typeof IntersectionObserver);

  // Polyfill scrollIntoView and getAnimations for JSDOM (used by cmdk & Base UI ScrollArea)
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {};
  }
  if (!Element.prototype.getAnimations) {
    Element.prototype.getAnimations = () => [];
  }

  // Ensure an in-memory localStorage implementation is available in JSDOM
  if (typeof window.localStorage === "undefined" || typeof window.localStorage.setItem !== "function") {
    const store = new Map<string, string>();
    const memoryStorage: Storage = {
      get length() {
        return store.size;
      },
      clear() {
        store.clear();
      },
      getItem(key: string) {
        return store.has(key) ? store.get(key)! : null;
      },
      key(index: number) {
        return Array.from(store.keys())[index] ?? null;
      },
      removeItem(key: string) {
        store.delete(key);
      },
      setItem(key: string, value: string) {
        store.set(key, String(value));
      },
    };
    Object.defineProperty(window, "localStorage", {
      value: memoryStorage,
      configurable: true,
      writable: true,
    });
  }
}

afterEach(() => {
  if (typeof document !== "undefined") {
    cleanup();
    document.body.style.overflow = "";
  }
});
