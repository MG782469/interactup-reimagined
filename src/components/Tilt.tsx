"use client";

import { useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Gives its child a gentle 3D tilt that follows the pointer (mouse or pen only).
 * Rests at a slight angle, so it reads as an object even on touch screens. Decorative only.
 */
export function Tilt({ children, max = 10, className = "" }: { children: React.ReactNode; max?: number; className?: string }) {
  const el = useRef<HTMLDivElement>(null);

  function move(e: React.PointerEvent) {
    if (e.pointerType === "touch" || prefersReducedMotion() || !el.current) return;
    const r = el.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.current.style.setProperty("--ry", `${(x * max * 2).toFixed(2)}deg`);
    el.current.style.setProperty("--rx", `${(-y * max * 2).toFixed(2)}deg`);
    el.current.dataset.active = "true";
  }
  function leave() {
    if (!el.current) return;
    el.current.style.removeProperty("--ry");
    el.current.style.removeProperty("--rx");
    delete el.current.dataset.active;
  }

  return (
    <div className={`tilt-stage ${className}`}>
      <div ref={el} className="tilt" onPointerMove={move} onPointerLeave={leave}>
        {children}
      </div>
    </div>
  );
}
