"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { Cormorant_Garamond, Yellowtail } from "next/font/google";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import cob from "../../img/cornista-ads/taste/corn-cob.webp";
import bowl from "../../img/cornista-ads/taste/corn-bowl.webp";
import kernelA from "../../img/cornista-ads/taste/kernels/a.png";
import kernelC from "../../img/cornista-ads/taste/kernels/c.png";
import kernelE from "../../img/cornista-ads/taste/kernels/e.png";
import kernelG from "../../img/cornista-ads/taste/kernels/g.png";
import kernelH from "../../img/cornista-ads/taste/kernels/h.png";
import kernelI from "../../img/cornista-ads/taste/kernels/i.png";
import kernelJ from "../../img/cornista-ads/taste/kernels/j.png";
import kernelB from "../../img/cornista-ads/taste/kernels/b.png";
import "./taste-editorial.css";

const italic = Cormorant_Garamond({
  subsets: ["latin"],
  weight: "600",
  style: "italic",
  display: "swap",
});

const script = Yellowtail({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const ease = [0.22, 1, 0.36, 1] as const;

const taglines = [
  "Nature's Little Treasure.",
  "Good Food, Great Mood.",
  "Taste the Goodness.",
  "Little Bites, Big Smiles.",
  "Naturally Wonderful.",
  "Joy in Every Crunch.",
  "A Taste of Nature.",
  "Made for Happy Moments.",
  "Freshness Meets Fun.",
  "Delightfully Natural.",
  "Snack Happy, Live Happy.",
  "Nature's Golden Goodness.",
  "Every Bite Tells a Story.",
  "Pure Taste, Pure Joy.",
  "Happiness Comes Naturally.",
  "Golden Bites of Joy.",
  "Savor the Goodness.",
  "Naturally Made to Delight.",
  "Bringing Nature Closer.",
  "A Little Crunch of Joy.",
] as const;

function Tagline({ className, reduced }: { className: string; reduced: boolean }) {
  const [index, setIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const wordRef = useRef<HTMLSpanElement>(null);
  const phrase = taglines[index];

  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % taglines.length);
    }, 2300);
    return () => window.clearInterval(timer);
  }, [reduced]);

  useLayoutEffect(() => {
    const word = wordRef.current;
    const slot = word?.parentElement;
    if (!word || !slot) return;

    const fit = () => {
      if (window.innerWidth < 980) {
        setScale(1);
        return;
      }
      const copy = word.closest(".taste-copy");
      if (!copy) return;
      const current = Number.parseFloat(word.style.fontSize) || 1;
      const natural = word.scrollWidth / current;
      const available = copy.clientWidth * 0.96;
      const next = natural > 0 ? Math.min(1, available / natural) : 1;
      setScale((value) => (Math.abs(value - next) < 0.02 ? value : next));
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(word.closest(".taste-copy") ?? slot);
    document.fonts?.ready.then(fit);
    return () => observer.disconnect();
  }, [phrase]);

  return (
    <span className="taste-happy-slot">
      <span className="taste-brush-slot">
        <motion.svg
          className="taste-brush"
          viewBox="0 0 680 150"
          preserveAspectRatio="none"
          aria-hidden="true"
          initial={reduced ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.9, delay: reduced ? 0 : 0.32, ease }}
          style={{ transformOrigin: "0% 50%" }}
        >
          <path
            fill="#efc034"
            d="M20 86C78 28 128 112 206 64C274 22 318 118 404 58C478 8 548 108 646 48C668 34 672 58 658 74C624 112 540 136 446 124C330 148 214 128 112 132C52 134 16 112 20 86Z"
          />
        </motion.svg>
      </span>
      <AnimatePresence mode="wait">
        <motion.span
          key={phrase}
          ref={wordRef}
          className={`taste-happy-word ${className}`}
          style={{ fontSize: `${scale}em` }}
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -12 }}
          transition={{ duration: reduced ? 0 : 0.45, ease }}
        >
          {phrase}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

type Spot = {
  src: { src: string };
  far?: boolean;
  front?: boolean;
  style: CSSProperties;
};

const cobKernels: Spot[] = [
  { src: kernelA, front: true, style: { top: "6%", left: "0%", ["--size" as string]: "78px", ["--fx" as string]: "10px", ["--fy" as string]: "-16px", ["--dur" as string]: "7.4s", ["--delay" as string]: "-1s", ["--rot" as string]: "-16deg" } },
  { src: kernelG, style: { top: "22%", right: "2%", ["--size" as string]: "58px", ["--fx" as string]: "-12px", ["--fy" as string]: "14px", ["--dur" as string]: "8.2s", ["--delay" as string]: "-3s", ["--rot" as string]: "12deg" } },
  { src: kernelE, far: true, style: { bottom: "16%", left: "6%", ["--size" as string]: "52px", ["--fx" as string]: "14px", ["--fy" as string]: "-10px", ["--dur" as string]: "6.8s", ["--delay" as string]: "-2s", ["--rot" as string]: "8deg" } },
  { src: kernelC, front: true, style: { bottom: "8%", right: "8%", ["--size" as string]: "70px", ["--fx" as string]: "-8px", ["--fy" as string]: "-18px", ["--dur" as string]: "9s", ["--delay" as string]: "-4.5s", ["--rot" as string]: "-8deg" } },
];

const bowlKernels: Spot[] = [
  { src: kernelH, front: true, style: { top: "4%", right: "2%", ["--size" as string]: "74px", ["--fx" as string]: "-12px", ["--fy" as string]: "12px", ["--dur" as string]: "7.8s", ["--delay" as string]: "-2.4s", ["--rot" as string]: "14deg" } },
  { src: kernelI, style: { top: "30%", left: "0%", ["--size" as string]: "56px", ["--fx" as string]: "12px", ["--fy" as string]: "-14px", ["--dur" as string]: "8.6s", ["--delay" as string]: "-1.4s", ["--rot" as string]: "-12deg" } },
  { src: kernelB, far: true, front: true, style: { bottom: "18%", right: "0%", ["--size" as string]: "64px", ["--fx" as string]: "8px", ["--fy" as string]: "-16px", ["--dur" as string]: "6.6s", ["--delay" as string]: "-3.6s", ["--rot" as string]: "6deg" } },
  { src: kernelJ, style: { bottom: "6%", left: "10%", ["--size" as string]: "48px", ["--fx" as string]: "-10px", ["--fy" as string]: "10px", ["--dur" as string]: "9.4s", ["--delay" as string]: "-5s", ["--rot" as string]: "-20deg" } },
];

function onMove(event: MouseEvent<HTMLElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  event.currentTarget.style.setProperty("--mx", x.toFixed(3));
  event.currentTarget.style.setProperty("--my", y.toFixed(3));
}

function Floaters({ spots }: { spots: Spot[] }) {
  return (
    <>
      {spots.map((spot) => (
        <span
          key={spot.src.src}
          className={`taste-floater${spot.front ? " is-front" : ""}${spot.far ? " is-far" : ""}`}
          style={spot.style}
        >
          <img src={spot.src.src} alt="" />
        </span>
      ))}
    </>
  );
}

export function TasteEditorial() {
  const reduced = useReducedMotion();

  return (
    <section
      className={reduced ? "taste is-still" : "taste"}
      data-bg="cream"
      aria-label="Freeze-dried corn. Small bites."
      onMouseMove={reduced ? undefined : onMove}
    >
      <div className="taste-wash taste-wash-green" aria-hidden="true" />
      <div className="taste-wash taste-wash-gold" aria-hidden="true" />
      <span className="taste-ambient taste-ambient-a" aria-hidden="true"><img src={kernelE.src} alt="" /></span>
      <span className="taste-ambient taste-ambient-b" aria-hidden="true"><img src={kernelG.src} alt="" /></span>

      <div className="taste-stage">
        <motion.div
          className="taste-side is-cob"
          initial={reduced ? false : { opacity: 0, x: -42 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.95, ease }}
        >
          <div className="taste-shift taste-shift-cob">
            <Floaters spots={cobKernels} />
            <div className="taste-photo-wrap">
              <img className="taste-photo" src={cob.src} alt="Fresh sweet corn cob with the husk pulled back" width={cob.width} height={cob.height} />
            </div>
          </div>
        </motion.div>

        <div className="taste-copy">
          <h2>
            <motion.span
              className={`taste-dried ${italic.className}`}
              initial={reduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.7 }}
              transition={{ duration: 0.7, ease }}
            >
              Freeze-Dried Corn.
            </motion.span>
            <motion.span
              className="taste-bites"
              initial={reduced ? false : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.7 }}
              transition={{ duration: 0.75, delay: reduced ? 0 : 0.14, ease }}
            >
              Small Bites.
            </motion.span>
            <span className="taste-happy">
              <Tagline className={script.className} reduced={Boolean(reduced)} />
            </span>
          </h2>
        </div>

        <motion.div
          className="taste-side is-bowl"
          initial={reduced ? false : { opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.9, delay: reduced ? 0 : 0.12, ease }}
        >
          <div className="taste-shift taste-shift-bowl">
            <Floaters spots={bowlKernels} />
            <div className="taste-photo-wrap">
              <img className="taste-photo" src={bowl.src} alt="Ceramic bowl of freeze-dried sweet corn kernels" width={bowl.width} height={bowl.height} />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
