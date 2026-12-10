import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import {
  createLenisOptions,
  easeOutExpo,
  parseInternalAnchorId,
  shouldEnableLenis,
} from '../utils/lenisConfig';

interface UseLenisOptions {
  /** Pause Lenis background scrolling when a modal or drawer is open. */
  locked?: boolean;
}

export function useLenis({ locked = false }: UseLenisOptions = {}) {
  const lenisRef = useRef<Lenis | null>(null);
  const lockedRef = useRef(locked);
  lockedRef.current = locked;

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId: number | null = null;
    let instance: Lenis | null = null;

    const handleAnchorClick = (event: MouseEvent) => {
      if (
        !instance ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) {
        return;
      }

      const targetId = parseInternalAnchorId(anchor.getAttribute('href'));
      if (!targetId) {
        return;
      }

      const destination = document.getElementById(targetId);
      if (!destination) {
        return;
      }

      event.preventDefault();

      if (lockedRef.current) {
        instance.start();
      }

      instance.scrollTo(destination, {
        offset: targetId === 'home' ? 0 : -64,
        duration: 1.2,
        easing: easeOutExpo,
      });

      if (window.location.hash !== `#${targetId}`) {
        window.history.pushState(null, '', `#${targetId}`);
      }
    };

    const stopLenis = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      document.removeEventListener('click', handleAnchorClick);
      if (instance) {
        instance.destroy();
        instance = null;
      }
      lenisRef.current = null;
    };

    const startLenis = () => {
      if (instance || !shouldEnableLenis(mediaQuery.matches)) {
        return;
      }

      const options = createLenisOptions();
      instance = new Lenis({
        ...options,
        prevent: (node) => Boolean(node.closest('[data-lenis-prevent]')),
      });
      lenisRef.current = instance;

      if (lockedRef.current) {
        instance.stop();
      }

      document.addEventListener('click', handleAnchorClick);

      const raf = (time: number) => {
        instance?.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };

      rafId = window.requestAnimationFrame(raf);
    };

    const handleMotionPreferenceChange = (event: MediaQueryListEvent) => {
      if (shouldEnableLenis(event.matches)) {
        startLenis();
      } else {
        stopLenis();
      }
    };

    startLenis();
    mediaQuery.addEventListener('change', handleMotionPreferenceChange);

    return () => {
      mediaQuery.removeEventListener('change', handleMotionPreferenceChange);
      stopLenis();
    };
  }, []);

  useEffect(() => {
    const instance = lenisRef.current;
    if (!instance) {
      return;
    }
    if (locked) {
      instance.stop();
    } else {
      instance.start();
    }
  }, [locked]);
}
