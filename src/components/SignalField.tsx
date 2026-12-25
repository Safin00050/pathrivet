"use client";

import { useEffect, useRef } from "react";

type Blob = {
  x: number;
  y: number;
  r: number;
  color: string;
  ax: number;
  ay: number;
  sx: number;
  sy: number;
  phase: number;
};

const BLOBS: Blob[] = [
  { x: 0.02, y: 0.28, r: 0.62, color: "rgba(122, 233, 255, 0.95)", ax: 0.035, ay: 0.03, sx: 0.00018, sy: 0.00014, phase: 0.2 },
  { x: 0.18, y: 0.72, r: 0.5, color: "rgba(102, 212, 255, 0.82)", ax: 0.04, ay: 0.028, sx: 0.00015, sy: 0.0002, phase: 1.1 },
  { x: 0.42, y: 0.38, r: 0.48, color: "rgba(147, 129, 255, 0.78)", ax: 0.045, ay: 0.034, sx: 0.00016, sy: 0.00013, phase: 2.2 },
  { x: 0.68, y: 0.18, r: 0.5, color: "rgba(124, 58, 237, 0.72)", ax: 0.038, ay: 0.03, sx: 0.00014, sy: 0.00018, phase: 0.7 },
  { x: 0.92, y: 0.12, r: 0.52, color: "rgba(109, 27, 255, 0.78)", ax: 0.03, ay: 0.026, sx: 0.00012, sy: 0.00016, phase: 1.8 },
  { x: 0.78, y: 0.62, r: 0.46, color: "rgba(192, 38, 211, 0.55)", ax: 0.036, ay: 0.032, sx: 0.00017, sy: 0.00015, phase: 2.8 },
  { x: 0.9, y: 0.9, r: 0.56, color: "rgba(255, 108, 232, 0.88)", ax: 0.034, ay: 0.03, sx: 0.00013, sy: 0.00019, phase: 0.4 },
  { x: 0.62, y: 0.92, r: 0.42, color: "rgba(244, 114, 182, 0.7)", ax: 0.04, ay: 0.024, sx: 0.00019, sy: 0.00012, phase: 1.5 },
];

export function SignalField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let mouseX = 0;
    let mouseY = 0;
    let frame = 0;
    let running = true;
    let time = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawBlob = (blob: Blob, ox: number, oy: number) => {
      const driftX = reduce ? 0 : Math.sin(time * blob.sx * 60 + blob.phase) * blob.ax;
      const driftY = reduce ? 0 : Math.cos(time * blob.sy * 60 + blob.phase * 1.3) * blob.ay;
      const cx = (blob.x + driftX) * width + ox;
      const cy = (blob.y + driftY) * height + oy;
      const radius = blob.r * Math.max(width, height);
      const gradient = ctx.createRadialGradient(cx, cy, radius * 0.08, cx, cy, radius);
      gradient.addColorStop(0, blob.color);
      gradient.addColorStop(0.55, blob.color.replace(/[\d.]+\)$/, "0.28)"));
      gradient.addColorStop(1, blob.color.replace(/[\d.]+\)$/, "0)"));
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawSilk = (ox: number, oy: number) => {
      const bands = [
        { y: 0.22, amp: 46, color: "rgba(255, 255, 255, 0.16)", phase: 0.4 },
        { y: 0.48, amp: 58, color: "rgba(255, 255, 255, 0.12)", phase: 1.7 },
        { y: 0.74, amp: 40, color: "rgba(255, 236, 252, 0.14)", phase: 2.6 },
      ];
      for (const band of bands) {
        ctx.beginPath();
        for (let x = -30; x <= width + 30; x += 8) {
          const wave =
            Math.sin(x * 0.0034 + time * 0.012 + band.phase) * band.amp +
            Math.sin(x * 0.0017 + time * 0.007 + band.phase * 1.4) * (band.amp * 0.45);
          const y = height * band.y + wave + oy + (x / Math.max(width, 1) - 0.5) * 80;
          if (x === -30) ctx.moveTo(x + ox, y);
          else ctx.lineTo(x + ox, y);
        }
        ctx.strokeStyle = band.color;
        ctx.lineWidth = 28;
        ctx.lineCap = "round";
        ctx.stroke();
      }
    };

    const draw = () => {
      if (!running) return;
      if (!reduce) time += 1;

      const base = ctx.createLinearGradient(0, 0, width, height);
      base.addColorStop(0, "#7AE9FF");
      base.addColorStop(0.28, "#66D4FF");
      base.addColorStop(0.52, "#9381FF");
      base.addColorStop(0.74, "#7C3AED");
      base.addColorStop(0.88, "#6D1BFF");
      base.addColorStop(1, "#F472B6");
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, width, height);

      const ox = (mouseX - width / 2) * 0.018;
      const oy = (mouseY - height / 2) * 0.014;
      for (const blob of BLOBS) drawBlob(blob, ox, oy);
      drawSilk(ox * 0.6, oy * 0.6);

      const magenta = ctx.createRadialGradient(width * 0.92, height * 0.94, 20, width * 0.86, height * 0.88, Math.max(width, height) * 0.55);
      magenta.addColorStop(0, "rgba(255, 108, 232, 0.55)");
      magenta.addColorStop(1, "rgba(255, 108, 232, 0)");
      ctx.fillStyle = magenta;
      ctx.fillRect(0, 0, width, height);

      frame = window.requestAnimationFrame(draw);
    };

    const onMove = (event: MouseEvent) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
    };

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        window.cancelAnimationFrame(frame);
      } else if (!running) {
        running = true;
        frame = window.requestAnimationFrame(draw);
      }
    };

    resize();
    mouseX = width / 2;
    mouseY = height / 2;
    frame = window.requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="signal-canvas" aria-hidden="true" />;
}
