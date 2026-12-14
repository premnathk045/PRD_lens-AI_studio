import { useEffect, useRef } from 'react';
import {
  SHELL_HEIGHT_CSS_VAR,
  computeWorkspaceShellHeight,
  readShellViewportMetrics,
} from '../utils/shellHeight';

/**
 * Synchronizes `--ads-shell-height` on `document.documentElement` using a
 * concrete pixel height so Atlassian Forge's `iframe-resizer` never enters a
 * `vh` shrink/grow feedback loop.
 */
export function useShellHeight(): void {
  const lastAppliedHeightRef = useRef<number | null>(null);
  const lastHostSignatureRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    const applyIfNeeded = (force: boolean) => {
      const metrics = readShellViewportMetrics();

      // When embedded inside Confluence's auto-resizing iframe, ignore
      // iframe-triggered resize events unless the top-level browser window
      // (`outerHeight`) or monitor (`screen.availHeight`) actually changed.
      const hostSignature = metrics.isEmbedded
        ? `embedded:${metrics.outerHeight}:${metrics.screenAvailHeight}`
        : `standalone:${metrics.innerHeight}`;

      if (!force && lastHostSignatureRef.current === hostSignature) {
        return;
      }
      lastHostSignatureRef.current = hostSignature;

      const nextHeight = computeWorkspaceShellHeight(metrics);
      if (lastAppliedHeightRef.current === nextHeight) {
        return;
      }
      lastAppliedHeightRef.current = nextHeight;

      document.documentElement.style.setProperty(
        SHELL_HEIGHT_CSS_VAR,
        `${nextHeight}px`,
      );
    };

    applyIfNeeded(true);

    const handleResize = () => {
      applyIfNeeded(false);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);
}
