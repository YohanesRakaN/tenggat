"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

gsap.registerPlugin(useGSAP);

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Memunculkan elemen `[data-reveal]` di dalam wadah satu per satu, sekali saja. */
export function useReveal() {
  const scope = useRef(null);
  useGSAP(
    () => {
      const items = gsap.utils.toArray("[data-reveal]", scope.current);
      if (reduced() || items.length === 0) return;
      gsap.from(items, { y: 10, autoAlpha: 0, duration: 0.35, stagger: 0.05, ease: "power2.out", clearProps: "all" });
    },
    { scope },
  );
  return scope;
}

/**
 * Menggeser elemen `[data-pos]` ke posisi persennya. Pertama kali tampil,
 * penanda berangkat dari `data-from` (hari H) lalu mundur ke tempatnya;
 * setelah itu setiap perubahan posisi dianimasikan dari posisi terakhir.
 */
export function useRulerMotion(signature) {
  const scope = useRef(null);
  useGSAP(
    () => {
      const markers = gsap.utils.toArray("[data-pos]", scope.current);
      markers.forEach((el, i) => {
        const first = !el.dataset.placed;
        const left = `${el.dataset.pos}%`;
        el.dataset.placed = "true";
        if (reduced()) return gsap.set(el, { left });
        if (first) {
          gsap.fromTo(
            el,
            { left: `${el.dataset.from ?? el.dataset.pos}%` },
            { left, duration: 0.6, delay: Math.min(i, 8) * 0.03, ease: "power3.out" },
          );
        } else {
          gsap.to(el, { left, duration: 0.25, ease: "power3.out", overwrite: true });
        }
      });
      return () => markers.forEach((el) => delete el.dataset.placed);
    },
    { scope, dependencies: [signature] },
  );
  return scope;
}

/** Mengisi batang anggaran sampai `ratio` (0 sampai 1). */
export function useBarMotion(ratio) {
  const ref = useRef(null);
  useGSAP(
    () => {
      if (reduced()) gsap.set(ref.current, { scaleX: ratio });
      else gsap.to(ref.current, { scaleX: ratio, duration: 0.6, ease: "power3.out" });
    },
    { dependencies: [ratio] },
  );
  return ref;
}
