"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, useScroll, useSpring } from "framer-motion";

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function ScrollProgress() {
  const path = usePathname();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  const reduced = useReducedMotion();
  if (path === "/" || reduced) return null;
  return <motion.div style={{ scaleX }} className="fixed left-0 top-0 z-[75] h-1 w-full origin-left bg-brand-yellow" />;
}

export function PageLoader() {
  const path = usePathname();
  const reduced = useReducedMotion();
  const [show, setShow] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (path === "/" || reduced || sessionStorage.getItem("careyu-loader")) return;
    setShow(true);
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const next = Math.min(100, ((now - start) / 900) * 100);
      setProgress(next);
      if (next < 100) frame = requestAnimationFrame(tick);
      else {
        sessionStorage.setItem("careyu-loader", "1");
        setTimeout(() => setShow(false), 280);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [path, reduced]);

  if (path === "/" || !show) return null;
  return (
    <div className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-brand-cream text-brand-ink">
      <img src="/images/logo.svg" alt="" className="h-16 w-16" />
      <p className="mt-4 text-xs font-bold uppercase tracking-[0.28em]">Careyu Foods</p>
      <div className="mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-brand-ink/10">
        <div className="h-full bg-brand-red" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

export function CustomCursor() {
  const path = usePathname();
  const reduced = useReducedMotion();
  const [on, setOn] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [ring, setRing] = useState({ x: 0, y: 0 });
  const [hot, setHot] = useState(false);

  useEffect(() => {
    if (path === "/" || reduced || window.matchMedia("(pointer: coarse)").matches) return;
    document.body.classList.add("has-cursor");
    setOn(true);
    let x = 0;
    let y = 0;
    let rx = 0;
    let ry = 0;
    let frame = 0;
    const move = (event: MouseEvent) => {
      x = event.clientX;
      y = event.clientY;
      setPos({ x, y });
      const target = event.target as HTMLElement | null;
      setHot(Boolean(target?.closest("a, button")));
    };
    const loop = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      setRing({ x: rx, y: ry });
      frame = requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", move);
    frame = requestAnimationFrame(loop);
    return () => {
      document.body.classList.remove("has-cursor");
      window.removeEventListener("mousemove", move);
      cancelAnimationFrame(frame);
    };
  }, [path, reduced]);

  if (path === "/" || !on) return null;
  return (
    <>
      <span
        className="pointer-events-none fixed z-[85] h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-red"
        style={{ left: pos.x, top: pos.y }}
      />
      <span
        className="pointer-events-none fixed z-[85] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand-ink/70 transition-[width,height] duration-200"
        style={{ left: ring.x, top: ring.y, width: hot ? 54 : 28, height: hot ? 54 : 28 }}
      />
    </>
  );
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const path = usePathname();
  useEffect(() => {
    if (reduced || path === "/") return;
    let destroy = () => {};
    let active = true;
    (async () => {
      const Lenis = (await import("lenis")).default;
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (!active) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      const ticker = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(ticker);
      gsap.ticker.lagSmoothing(0);
      destroy = () => {
        gsap.ticker.remove(ticker);
        lenis.destroy();
      };
    })();
    return () => {
      active = false;
      destroy();
    };
  }, [path, reduced]);
  return children;
}

export function KernelField() {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const canvas = document.getElementById("kernels") as HTMLCanvasElement | null;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const kernels = Array.from({ length: 16 }, () => ({
      x: Math.random(),
      y: Math.random() * -1,
      s: 4 + Math.random() * 5,
      v: 0.15 + Math.random() * 0.35,
      r: Math.random() * Math.PI,
    }));
    let frame = 0;
    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const kernel of kernels) {
        kernel.y += kernel.v / 60;
        kernel.r += 0.01;
        if (kernel.y > 1.1) kernel.y = -0.1;
        ctx.save();
        ctx.translate(kernel.x * canvas.width, kernel.y * canvas.height);
        ctx.rotate(kernel.r);
        ctx.fillStyle = "#F9C21E";
        ctx.beginPath();
        ctx.ellipse(0, 0, kernel.s, kernel.s * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [reduced]);
  if (reduced) return null;
  return <canvas id="kernels" className="pointer-events-none absolute inset-0 h-full w-full opacity-70" aria-hidden />;
}
