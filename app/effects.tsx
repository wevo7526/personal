"use client";

import { useEffect, useRef, useState } from "react";
import { observeOnce, prefersReducedMotion } from "./motion";

const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/_+=";
const numbers = new Intl.NumberFormat("en-US");
const easeOut = (t: number) => 1 - (1 - t) ** 4;

export function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.motion = "live";
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-shown", "");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.12 },
    );
    document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      delete root.dataset.motion;
    };
  }, []);

  return null;
}

export function Scramble({ text, delay = 350, duration = 1100 }: { text: string; delay?: number; duration?: number }) {
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let frame = 0;
    const begin = performance.now() + delay;
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - begin) / duration));
      const resolved = Math.floor(easeOut(progress) * text.length);
      setShown(
        [...text]
          .map((char, i) => (i < resolved || char === " " ? char : glyphs[Math.floor(Math.random() * glyphs.length)]))
          .join(""),
      );
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, delay, duration]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{shown}</span>
    </>
  );
}

export function Counter({ value, duration = 1600 }: { value: number; duration?: number }) {
  const element = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    if (!element.current || prefersReducedMotion()) return;
    let frame = 0;
    const stop = observeOnce(element.current, () => {
      const begin = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - begin) / duration);
        setShown(Math.round(easeOut(progress) * value));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, 0);
    return () => {
      stop();
      cancelAnimationFrame(frame);
    };
  }, [value, duration]);

  return (
    <span ref={element}>
      <span className="sr-only">{numbers.format(value)}</span>
      <span aria-hidden="true">{numbers.format(shown)}</span>
    </span>
  );
}
