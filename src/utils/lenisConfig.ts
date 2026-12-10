export interface LenisConfigOptions {
  lerp: number;
  duration: number;
  easing: (t: number) => number;
  smoothWheel: boolean;
  wheelMultiplier: number;
  touchMultiplier: number;
  orientation: 'vertical';
  gestureOrientation: 'vertical';
}

/**
 * Exponential ease-out curve matching Lenis's signature luxury glide feel.
 */
export function easeOutExpo(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped >= 1) {
    return 1;
  }
  if (clamped <= 0) {
    return 0;
  }
  return Math.min(1, 1.001 - Math.pow(2, -10 * clamped));
}

/**
 * Determines whether smooth momentum scrolling should be active based on user accessibility preference.
 */
export function shouldEnableLenis(prefersReducedMotion: boolean): boolean {
  return !prefersReducedMotion;
}

/**
 * Produces the canonical Lenis configuration tuned for smooth, slightly damped scrolling without input lag.
 */
export function createLenisOptions(): LenisConfigOptions {
  return {
    lerp: 0.08,
    duration: 1.2,
    easing: easeOutExpo,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.5,
    orientation: 'vertical',
    gestureOrientation: 'vertical',
  };
}

/**
 * Extracts a valid in-page element ID from an anchor href like "#services".
 * Returns null for empty hashes ("#"), external URLs, mailto links, or non-hash paths.
 */
export function parseInternalAnchorId(href: string | null | undefined): string | null {
  if (!href || !href.startsWith('#') || href.length < 2) {
    return null;
  }
  const id = href.slice(1).trim();
  if (!id || id.includes(' ')) {
    return null;
  }
  return id;
}
