/**
 * Computes a stable pixel height for `.ads-global-shell` that works safely
 * inside Atlassian Forge `confluence:globalPage` Custom UI iframes.
 *
 * Why pixel height instead of CSS `vh`:
 * Confluence `confluence:globalPage` runs Custom UI inside an auto-resizing
 * iframe (`iframe-resizer`) that continuously sets the `<iframe>` height to
 * match our document's flow height. Inside an iframe, `vh` is relative to the
 * iframe's OWN height, not the browser window. Using `height: 85vh` creates an
 * exponential shrink feedback loop (H -> 0.85H -> 0.72H -> ... -> 0px),
 * collapsing the entire app to 0px and snapping back to 0px after any resize or
 * hover event.
 *
 * Computing a concrete pixel height from top-level browser/screen metrics
 * (`window.outerHeight` / `window.screen.availHeight`) when embedded—and never
 * reading `window.innerHeight` inside an iframe—guarantees zero feedback loops
 * while keeping the fixed header, fixed sidebar, and independently scrollable
 * workspace pane sized cleanly for the user's screen.
 */

export const SHELL_HEIGHT_CSS_VAR = '--ads-shell-height';
export const DEFAULT_SHELL_HEIGHT_PX = 720;
export const MIN_SHELL_HEIGHT_PX = 480;
export const MAX_SHELL_HEIGHT_PX = 1200;
/**
 * Approximate vertical space occupied above the Forge globalPage iframe by
 * browser chrome (tabs + address bar + bookmarks bar) plus Confluence's top
 * navigation bar and global page wrapper padding.
 */
export const EMBEDDED_HOST_CHROME_OFFSET_PX = 200;

export interface ShellViewportMetrics {
  isEmbedded: boolean;
  innerHeight: number;
  outerHeight: number;
  screenAvailHeight: number;
}

export function isRunningInsideIframe(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function readShellViewportMetrics(): ShellViewportMetrics {
  if (typeof window === 'undefined') {
    return {
      isEmbedded: false,
      innerHeight: DEFAULT_SHELL_HEIGHT_PX,
      outerHeight: 0,
      screenAvailHeight: 0,
    };
  }

  return {
    isEmbedded: isRunningInsideIframe(),
    innerHeight: Number(window.innerHeight) || 0,
    outerHeight: Number(window.outerHeight) || 0,
    screenAvailHeight: Number(window.screen?.availHeight) || 0,
  };
}

function clampShellHeight(value: number): number {
  return Math.min(
    MAX_SHELL_HEIGHT_PX,
    Math.max(MIN_SHELL_HEIGHT_PX, Math.round(value)),
  );
}

export function computeWorkspaceShellHeight(
  metrics: ShellViewportMetrics,
): number {
  if (!metrics.isEmbedded) {
    if (Number.isFinite(metrics.innerHeight) && metrics.innerHeight > 0) {
      return clampShellHeight(metrics.innerHeight);
    }
    return DEFAULT_SHELL_HEIGHT_PX;
  }

  // Embedded inside Forge/Confluence iframe: NEVER depend on `innerHeight`
  // because `innerHeight` equals the iframe's own auto-resized height.
  const hasValidAvail =
    Number.isFinite(metrics.screenAvailHeight) &&
    metrics.screenAvailHeight >= 500;
  const hasValidOuter =
    Number.isFinite(metrics.outerHeight) &&
    metrics.outerHeight >= 500 &&
    (!Number.isFinite(metrics.innerHeight) ||
      metrics.outerHeight !== metrics.innerHeight);

  let hostHeight: number | null = null;
  if (hasValidOuter && hasValidAvail) {
    hostHeight = Math.min(metrics.outerHeight, metrics.screenAvailHeight);
  } else if (hasValidOuter) {
    hostHeight = metrics.outerHeight;
  } else if (hasValidAvail) {
    hostHeight = metrics.screenAvailHeight;
  }

  if (hostHeight === null) {
    return DEFAULT_SHELL_HEIGHT_PX;
  }

  return clampShellHeight(hostHeight - EMBEDDED_HOST_CHROME_OFFSET_PX);
}

export function applyInitialShellHeight(): number {
  const heightPx = computeWorkspaceShellHeight(readShellViewportMetrics());
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.style.setProperty(
      SHELL_HEIGHT_CSS_VAR,
      `${heightPx}px`,
    );
  }
  return heightPx;
}
