# Global Widget Mount Contract (`mount-contract-v1`)

- **Contract ID:** `shop-widget-mount-v1`
- **Applies To:** Every shop frontend micro-frontend widget embedded inside host pages
- **Status:** `Active Baseline`
- **Owner:** `@org/arch-stewards` & `@org/platform-engineers`

## 1. Bundle & Global Entry Point
- Shipped as a **single self-contained IIFE script** (no dynamic chunk splitting, no external CSS files, no bundled font files, zero accidental ESM `export` statements).
- Exposes a single global namespace on `window`:
  ```ts
  window.<WidgetGlobalName>.mountWidget(hostElement: HTMLElement, config: WidgetConfig): WidgetHandle
  ```
- Example: `window.OrderStatusWidget.mountWidget(el, config)`.

## 2. TypeScript Contract

```ts
export interface WidgetConfig {
  /** Base URL for the backing HTTP API (no trailing slash). */
  apiBaseUrl: string;
  /** BCP 47 locale string, e.g. "en" or "de-DE". */
  locale: string;
  /** Optional identifier distinguishing parallel mounts on the same page. */
  instanceId?: string;
  /** Optional CSP nonce applied when <style> fallback is used under strict style-src policies. */
  cspNonce?: string;
  /** Optional async callback supplied by the host to attach a Bearer token. */
  getAuthToken?: () => string | null | Promise<string | null>;
}

export interface WidgetHandle {
  /** Idempotent teardown: aborts in-flight requests, unmounts React root, releases listeners. */
  unmount: () => void;
}
```

> Widget-specific domain inputs (e.g., `orderId`) extend `WidgetConfig` in the widget's own repository while preserving every field above.

## 3. Isolation & Styling Guarantees
- **Shadow DOM:** Every mounted instance attaches its own `ShadowRoot` (`mode: "open"`). Multiple parallel instances on the same host page must stay fully isolated.
- **Style Injection:** Load compiled CSS via `?inline` and attach through `adoptedStyleSheets` where supported, with a `<style>` fallback inside the `ShadowRoot` (setting `style.nonce = config.cspNonce` when provided). **Never** inject `<style>` or `<link>` elements into `document.head`.
- **Host Reset & Font Inheritance:**
  ```css
  :host {
    all: initial;
    display: block;
    box-sizing: border-box;
    font-family: inherit;
    color: inherit;
    line-height: 1.5;
  }
  ```
- **Zero Bundled Fonts:** Widgets inherit the host page's font family. They must never bundle `.woff`/`.woff2`/`.ttf`/`.otf`/`.eot`, `data:font/` URIs, or `@font-face` declarations, and must trigger zero font network requests (`document.fonts.size === 0` in the isolated smoke harness).
- **Theming Hooks:** Expose optional CSS custom properties (e.g., `--widget-primary-color`, `--widget-surface-color`, `--widget-border-color`, `--widget-radius`) with sensible defaults so host shells can theme without piercing internals.
- **Portal Containment:** All modals, dialogs, drawers, popovers, and tooltips mount strictly inside a container element **within the `ShadowRoot`**—never inside `document.body`.

## 4. Lifecycle & Network Hygiene
- **Abort on Unmount:** Pass an `AbortSignal` to all in-flight HTTP requests and call `abort()` during `unmount()` so torn-down widgets never update unmounted state or leak requests.
- **Idempotent Unmount & Re-mount:** Calling `unmount()` more than once must be a safe no-op. Mounting a new instance onto the same `hostElement` after `unmount()` must succeed cleanly.
- **Error Handling:** Parse RFC 9457 `application/problem+json` (stripping `; charset=utf-8`), tolerate additive fields on `200 OK` responses, and fail gracefully on non-JSON gateway errors (`502`).
