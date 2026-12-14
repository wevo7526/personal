import { useSyncExternalStore } from "react";

const reducedMotion = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion() {
  return window.matchMedia(reducedMotion).matches;
}

function subscribe(onChange: () => void) {
  const query = window.matchMedia(reducedMotion);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, prefersReducedMotion, () => true);
}

// Runs `onEnter` once, the first time the element scrolls into view.
export function observeOnce(element: Element, onEnter: () => void, threshold = 0.2) {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      onEnter();
    },
    { threshold },
  );
  observer.observe(element);
  return () => observer.disconnect();
}
