"use client";

import React, { useEffect, useRef } from "react";

interface ContinuousMotionCanvasProps {
  atmosphere: "sunset" | "midnight";
  density?: number;
  className?: string;
}

/**
 * Renders subtle drifting golden dust motes, faint CAD drafting coordinate ticks,
 * and continuous atmospheric luminescence across architectural stages.
 */
export default function ContinuousMotionCanvas({
  atmosphere,
  density = 46,
  className = "",
}: ContinuousMotionCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const atmoRef = useRef(atmosphere);

  useEffect(() => {
    atmoRef.current = atmosphere;
  }, [atmosphere]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const particles = Array.from({ length: density }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + (i % 3) * 0.65,
      vx: (Math.random() - 0.5) * 0.00028,
      vy: -0.00018 - Math.random() * 0.00035,
      alpha: 0.2 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = parent.clientWidth * dpr;
      canvas.height = parent.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const start = performance.now();
    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      const t = (now - start) * 0.001;
      const isNight = atmoRef.current === "midnight";

      ctx.clearRect(0, 0, w, h);

      // Slowly sweeping architectural light horizon band
      const beamX = ((t * 0.04) % 1.4 - 0.2) * w;
      const grad = ctx.createLinearGradient(beamX - 180, 0, beamX + 180, h);
      grad.addColorStop(0, "rgba(184, 147, 98, 0)");
      grad.addColorStop(
        0.5,
        isNight ? "rgba(232, 184, 125, 0.045)" : "rgba(184, 147, 98, 0.055)",
      );
      grad.addColorStop(1, "rgba(184, 147, 98, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Continuous drifting dust motes
      for (const p of particles) {
        p.x += p.vx + Math.sin(t * 0.5 + p.phase) * 0.00008;
        p.y += p.vy;
        if (p.y < -0.02) p.y = 1.02;
        if (p.x < -0.02) p.x = 1.02;
        if (p.x > 1.02) p.x = -0.02;

        const px = p.x * w;
        const py = p.y * h;
        const twinkle = 0.6 + 0.4 * Math.sin(t * 1.8 + p.phase);

        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle = isNight
          ? `rgba(244, 198, 134, ${p.alpha * twinkle})`
          : `rgba(184, 147, 98, ${p.alpha * 0.75 * twinkle})`;
        ctx.fill();
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
