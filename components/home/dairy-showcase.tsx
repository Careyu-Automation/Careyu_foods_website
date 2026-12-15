"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { preload } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import paneer from "../../img/milky-mist/web/paneer-front.webp";
import khova from "../../img/milky-mist/web/khova.webp";
import cookingButter from "../../img/milky-mist/web/cooking-butter.webp";
import tableButter from "../../img/milky-mist/web/table-butter.webp";
import cheddar from "../../img/milky-mist/web/cheddar.webp";
import slices from "../../img/milky-mist/web/slices.webp";
import curdRange from "../../img/milky-mist/web/curd-range.webp";
import milkRange from "../../img/milky-mist/web/milk-range.webp";
import fingers from "../../img/milky-mist/web/fingers.webp";
import pizza from "../../img/milky-mist/web/pizza.webp";
import "./dairy-showcase.css";

const ease = [0.22, 1, 0.36, 1] as const;
const ROTATE_MS = 4500;

const headline = ["GOODNESS,", "MADE TO BE", "ENJOYED."] as const;

const categories = [
  {
    slug: "paneer",
    name: "Paneer & Khova",
    line: "Paneer and unsweetened khova.",
    sub: null,
    images: [
      { src: paneer, alt: "Milky Mist paneer", dx: -0.4, dy: 0.25 },
      { src: khova, alt: "Milky Mist khova", dx: 0.7, dy: -0.3 },
    ],
  },
  {
    slug: "butter",
    name: "Butter",
    line: "Cooking butter and salted table butter.",
    sub: null,
    images: [
      { src: cookingButter, alt: "Milky Mist cooking butter", dx: -0.35, dy: 0.4 },
      { src: tableButter, alt: "Milky Mist salted table butter", dx: 0.65, dy: -0.35 },
    ],
  },
  {
    slug: "cheese",
    name: "Cheese",
    line: "Natural cheddar and cheese slices.",
    sub: null,
    images: [
      { src: cheddar, alt: "Milky Mist natural cheddar cheese", dx: -0.45, dy: 0.2 },
      { src: slices, alt: "Milky Mist cheese slices", dx: 0.6, dy: -0.25 },
    ],
  },
  {
    slug: "curd",
    name: "Curd & Yogurt",
    line: "Fresh curd, probiotic curd and Greek yogurt.",
    sub: null,
    images: [{ src: curdRange, alt: "Milky Mist curd and Greek yogurt", dx: 0.15, dy: 0.1 }],
  },
  {
    slug: "frozen",
    name: "Frozen Products",
    line: "Paneer fingers. Keep frozen.",
    sub: "Smart Chef",
    images: [{ src: fingers, alt: "Milky Mist paneer fingers", dx: 0.2, dy: 0.15 }],
  },
  {
    slug: "milk",
    name: "Milk & Beverages",
    line: "Toned milk, fresh cream and lassi.",
    sub: null,
    images: [{ src: milkRange, alt: "Milky Mist milk, fresh cream and lassi", dx: 0.15, dy: 0.1 }],
  },
  {
    slug: "ready",
    name: "Ready-to-Cook",
    line: "Four cheese pizza.",
    sub: "Smart Chef",
    images: [{ src: pizza, alt: "Milky Mist four cheese pizza", dx: 0.2, dy: 0.15 }],
  },
] as const;

const lineVariants = {
  hidden: { y: "110%" },
  show: { y: "0%", transition: { duration: 0.7, ease } },
};

export function DairyShowcase() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const timerRef = useRef<number | null>(null);
  const indexRef = useRef(0);
  const reducedRef = useRef(reduced);
  reducedRef.current = !!reduced;

  const category = categories[active];
  for (const item of categories) {
    item.images.forEach((image, index) => {
      preload(image.src.src, {
        as: "image",
        fetchPriority: item.slug === categories[0].slug && index === 0 ? "high" : "low",
      });
    });
  }

  function clearTimer() {
    if (timerRef.current != null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  const armRef = useRef<(delay: number) => void>(() => {});
  armRef.current = (delay: number) => {
    clearTimer();
    if (reducedRef.current) return;
    timerRef.current = window.setTimeout(() => {
      const next = (indexRef.current + 1) % categories.length;
      indexRef.current = next;
      setActive(next);
      armRef.current(ROTATE_MS);
    }, delay);
  };

  function show(next: number) {
    const safe = (next + categories.length) % categories.length;
    indexRef.current = safe;
    setActive(safe);
    armRef.current(ROTATE_MS);
  }

  useEffect(() => {
    armRef.current(ROTATE_MS);
    return () => {
      if (timerRef.current != null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [reduced]);

  function onMove(event: MouseEvent<HTMLDivElement>) {
    if (reduced || !window.matchMedia("(pointer: fine)").matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
    event.currentTarget.style.setProperty("--my", ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
  }

  return (
    <section
      id="milky-mist"
      className={reduced ? "dairy is-still" : "dairy"}
      data-bg="blue"
      data-tone={category.slug}
      aria-labelledby="dairy-heading"
    >
      <div className="dairy-glow" aria-hidden="true" />
      <div className="dairy-orb dairy-orb-a" aria-hidden="true" />
      <div className="dairy-orb dairy-orb-b" aria-hidden="true" />
      <div className="dairy-frame">
        <div className="dairy-copy">
          <motion.h2
            id="dairy-heading"
            initial={reduced ? false : "hidden"}
            whileInView="show"
            viewport={{ once: true, amount: 0.6 }}
            variants={{ show: { transition: { staggerChildren: 0.1 } } }}
          >
            {headline.map((line, index) => (
              <span className="dairy-line" key={line}>
                <motion.span className={index === 2 ? "is-mark" : undefined} variants={reduced ? undefined : lineVariants}>
                  {line}
                </motion.span>
              </span>
            ))}
          </motion.h2>
          <motion.p
            className="dairy-lead"
            initial={reduced ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ duration: 0.55, delay: reduced ? 0 : 0.28, ease }}
          >
            From everyday dairy essentials to delicious innovations, explore the world of Milky Mist.
          </motion.p>

          <div className="dairy-index" role="group" aria-label="Milky Mist categories">
            {categories.map((item, index) => (
              <button
                key={item.slug}
                type="button"
                aria-pressed={index === active}
                className={index === active ? "is-on" : undefined}
                onClick={() => show(index)}
              >
                {item.name}
              </button>
            ))}
          </div>

          <div className="dairy-switch">
            <AnimatePresence mode="wait">
              <motion.p
                key={category.slug}
                className="dairy-now"
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: reduced ? 0.01 : 0.4, ease }}
              >
                <strong>
                  {category.name.split(" ").map((word, index) => (
                    <span key={`${category.slug}-${index}`}>{word}</span>
                  ))}
                </strong>
                <span>{category.line}</span>
              </motion.p>
            </AnimatePresence>
            <div className="dairy-controls">
              <button type="button" aria-label="Previous category" onClick={() => show(active - 1)}>
                <span aria-hidden="true">←</span>
              </button>
              <button type="button" aria-label="Next category" onClick={() => show(active + 1)}>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>

        <div className="dairy-stage" onMouseMove={onMove} onMouseLeave={(event) => {
          event.currentTarget.style.removeProperty("--mx");
          event.currentTarget.style.removeProperty("--my");
        }}>
          <div className="dairy-light" aria-hidden="true" />
          <div className="dairy-brand">
            <p className="dairy-brand-name">Milky <span>Mist</span></p>
            <AnimatePresence mode="wait">
              {category.sub ? (
                <motion.p
                  key={category.slug}
                  className="dairy-brand-sub"
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: reduced ? 0.01 : 0.35, ease }}
                >
                  {category.sub}
                </motion.p>
              ) : null}
            </AnimatePresence>
          </div>
          <AnimatePresence mode="sync">
            <motion.div
              key={category.slug}
              className={`dairy-scene is-${category.slug}${category.images.length < 2 ? " is-single" : ""}`}
              aria-label={category.name}
              initial={reduced ? false : { opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0, y: -22, scale: 1.03 }}
              transition={{ duration: reduced ? 0.01 : 0.6, ease }}
            >
              {category.images.map((image, index) => (
                <motion.figure
                  key={image.alt}
                  className="dairy-piece"
                  style={{ "--dx": image.dx, "--dy": image.dy } as CSSProperties}
                  initial={reduced ? false : { opacity: 0, y: 26, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: reduced ? 0.01 : 0.6, delay: reduced ? 0 : 0.08 + index * 0.09, ease }}
                >
                  <span className="dairy-lift">
                    <img
                      src={image.src.src}
                      srcSet={`${image.src.src} ${image.src.width}w`}
                      sizes={category.images.length > 1 ? "(max-width: 860px) 70vw, 34vw" : "(max-width: 860px) 86vw, 46vw"}
                      alt={image.alt}
                      width={image.src.width}
                      height={image.src.height}
                      style={{ "--nat": `${image.src.width}px` } as CSSProperties}
                      decoding="async"
                      fetchPriority={index === 0 ? "high" : "auto"}
                    />
                  </span>
                </motion.figure>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
