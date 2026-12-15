"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import caramelFront from "../../img/pouch-front/caramel-butter-17g-front.png";
import caramelBack from "../../img/pouch-back/caramel-butter-17g-back.png";
import sourCreamFront from "../../img/pouch-front/sour-cream-onion-11g-front.png";
import sourCreamBack from "../../img/pouch-back/sour-cream-onion-11g-back.png";
import wasabiFront from "../../img/pouch-front/wasabi-11g-front.png";
import wasabiBack from "../../img/pouch-back/wasabi-11g-back.png";
import whiteChocolateFront from "../../img/pouch-front/white-chocolate-17g-front.png";
import whiteChocolateBack from "../../img/pouch-back/white-chocolate-17g-back.png";
import kernelA from "../../img/cornista-ads/kernels/g.png";
import kernelB from "../../img/cornista-ads/kernels/h.png";
import kernelC from "../../img/cornista-ads/kernels/i.png";
import kernelD from "../../img/cornista-ads/kernels/j.png";
import caramelScene from "../../img/cornista-ads/caramel-ingredients.png";
import onionScene from "../../img/cornista-ads/sour-cream-onion.png";
import wasabiScene from "../../img/cornista-ads/wasabi-rhizome.png";
import chocolateScene from "../../img/cornista-ads/chocolate-ingredients.png";
import "./cornista-showcase.css";

const flavours = [
  {
    name: "Caramel Butter",
    weight: "17 g",
    description: "Freeze-dried sweet corn with a golden caramel butter finish.",
    accent: "#e0a322",
    wash: "#f8e7b4",
    front: caramelFront,
    back: caramelBack,
    scene: caramelScene,
  },
  {
    name: "Sour Cream & Onion",
    weight: "11 g",
    description: "Crunchy sweet corn with cool sour cream and onion.",
    accent: "#4f8fbf",
    wash: "#c5e4f8",
    front: sourCreamFront,
    back: sourCreamBack,
    scene: onionScene,
  },
  {
    name: "Wasabi",
    weight: "11 g",
    description: "Sweet corn with a clean, fresh wasabi kick.",
    accent: "#3f8f4a",
    wash: "#d7efc8",
    front: wasabiFront,
    back: wasabiBack,
    scene: wasabiScene,
  },
  {
    name: "White Chocolate",
    weight: "17 g",
    description: "Freeze-dried sweet corn in a creamy white chocolate coat.",
    accent: "#b7aa96",
    wash: "#f7f4ee",
    front: whiteChocolateFront,
    back: whiteChocolateBack,
    scene: chocolateScene,
  },
] as const;

const HOLD_MS = 4500;
const IDLE_MS = 7000;

const kernelSrc = [kernelA, kernelB, kernelC, kernelD];

const kernelLayouts: Record<(typeof flavours)[number]["name"], { x: string; y: string; w: number; depth: number }[]> = {
  "Caramel Butter": [
    { x: "2%", y: "4%", w: 118, depth: 14 },
    { x: "78%", y: "9%", w: 78, depth: 5 },
    { x: "84%", y: "54%", w: 96, depth: 9 },
    { x: "0%", y: "34%", w: 70, depth: 4 },
  ],
  "Sour Cream & Onion": [
    { x: "14%", y: "3%", w: 104, depth: 10 },
    { x: "72%", y: "1%", w: 74, depth: 4 },
    { x: "80%", y: "32%", w: 112, depth: 15 },
    { x: "1%", y: "26%", w: 68, depth: 5 },
  ],
  Wasabi: [
    { x: "5%", y: "7%", w: 84, depth: 6 },
    { x: "74%", y: "5%", w: 116, depth: 14 },
    { x: "86%", y: "44%", w: 72, depth: 4 },
    { x: "0%", y: "22%", w: 90, depth: 8 },
  ],
  "White Chocolate": [
    { x: "0%", y: "10%", w: 108, depth: 11 },
    { x: "76%", y: "3%", w: 70, depth: 4 },
    { x: "82%", y: "46%", w: 88, depth: 7 },
    { x: "68%", y: "70%", w: 114, depth: 15 },
  ],
};

export function CornistaShowcase() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0, on: false });
  const idle = useRef<number | null>(null);
  const flavour = flavours[active];

  useEffect(() => {
    flavours.forEach((item) => {
      [item.front.src, item.back.src].forEach((src) => {
        const image = new window.Image();
        image.src = src;
      });
    });
  }, []);

  useEffect(() => {
    if (paused || reduced) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % flavours.length);
    }, HOLD_MS);
    return () => window.clearInterval(timer);
  }, [paused, reduced, active]);

  useEffect(() => () => {
    if (idle.current) window.clearTimeout(idle.current);
  }, []);

  function hold() {
    setPaused(true);
    if (idle.current) window.clearTimeout(idle.current);
    idle.current = window.setTimeout(() => setPaused(false), IDLE_MS);
  }

  function choose(index: number) {
    setActive(index);
    hold();
  }

  function step(direction: number) {
    choose((active + direction + flavours.length) % flavours.length);
  }

  return (
    <div
      className={`cornista${flavour.name === "Sour Cream & Onion" ? " is-cool" : ""}`}
      style={{ ["--accent" as string]: flavour.accent, ["--wash" as string]: flavour.wash }}
    >
      <div className="cornista-wrap">
        <motion.header
          className="cornista-intro"
          initial={reduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-8% 0px" }}
          transition={{ duration: 0.55 }}
        >
          <p className="cornista-kicker">Our Brands / Cornista</p>
          <h2>Small Bites. Big Happiness.</h2>
          <p className="cornista-lead">Discover the joy of freeze-dried sweet corn, crafted with delightful flavours and an irresistible crunch.</p>
        </motion.header>

        <div className="cornista-stage">
          <motion.div
            className="cornista-visual"
            initial={reduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-8% 0px" }}
            transition={{ duration: 0.6 }}
            onMouseMove={(event) => {
              if (reduced) return;
              const box = event.currentTarget.getBoundingClientRect();
              const x = (event.clientX - box.left) / box.width - 0.5;
              const y = (event.clientY - box.top) / box.height - 0.5;
              setTilt({ x: y * -6, y: x * 8, on: true });
            }}
            onMouseLeave={() => setTilt({ x: 0, y: 0, on: false })}
          >
            <div className="cornista-glow" aria-hidden="true" />
            <div className={`cornista-scene${reduced ? " is-still" : ""}`} aria-hidden="true">
              {kernelLayouts[flavour.name].map((spot, index) => (
                <span
                  key={kernelSrc[index].src}
                  className={`kernel m${index}`}
                  style={{
                    ["--kx" as string]: spot.x,
                    ["--ky" as string]: spot.y,
                    ["--kw" as string]: `${spot.w}px`,
                    ["--px" as string]: reduced ? "0px" : `${tilt.y * spot.depth * 0.35}px`,
                    ["--py" as string]: reduced ? "0px" : `${tilt.x * spot.depth * 0.28}px`,
                  }}
                >
                  <img src={kernelSrc[index].src} alt="" />
                </span>
              ))}
            </div>
            <div className={`cornista-float${reduced ? " is-still" : ""}`}>
              <div
                className="cornista-tilt"
                style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(${tilt.on && !reduced ? 1.06 : 1})` }}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={flavour.name}
                    className="cornista-swap"
                    initial={reduced ? false : { opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
                    transition={{ duration: reduced ? 0 : 0.45 }}
                  >
                    <div className="cornista-pair">
                      <img className="cornista-pouch is-back" src={flavour.back.src} width={flavour.back.width} height={flavour.back.height} alt={`Cornista ${flavour.name} pouch, back`} />
                      <img className="cornista-pouch is-front" src={flavour.front.src} width={flavour.front.width} height={flavour.front.height} alt={`Cornista ${flavour.name} pouch, front`} />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            <div className="cornista-shadow" aria-hidden="true" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.img
                key={flavour.name}
                className={`bit ingredient${flavour.name === "Wasabi" || flavour.name === "Sour Cream & Onion" ? " is-photo" : ""}${flavour.name === "Sour Cream & Onion" ? " is-dip" : ""}`}
                src={flavour.scene.src}
                alt=""
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.45 }}
              />
            </AnimatePresence>
          </motion.div>

          <motion.div
            className="cornista-copy"
            initial={reduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-8% 0px" }}
            transition={{ duration: 0.6, delay: 0.05 }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={flavour.name}
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: reduced ? 0 : 0.35 }}
              >
                <p className="cornista-kicker">Cornista</p>
                <h3>{flavour.name}</h3>
                <p className="cornista-note">{flavour.description}</p>
                <p className="cornista-weight">Net weight <strong>{flavour.weight}</strong></p>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>

        <div className="cornista-nav">
          <button type="button" className="cornista-arrow" aria-label="Previous flavour" onClick={() => step(-1)}>‹</button>
          <div className="cornista-flavours" role="tablist" aria-label="Cornista flavours">
            {flavours.map((item, index) => (
              <button
                key={item.name}
                type="button"
                role="tab"
                aria-selected={index === active}
                onClick={() => choose(index)}
              >
                {index === active && <motion.span layoutId="cornista-pip" className="cornista-pip" />}
                <span>{item.name}</span>
              </button>
            ))}
          </div>
          <button type="button" className="cornista-arrow" aria-label="Next flavour" onClick={() => step(1)}>›</button>
        </div>
      </div>
    </div>
  );
}
