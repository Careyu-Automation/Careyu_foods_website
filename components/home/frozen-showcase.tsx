"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { preload } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { StaticImageData } from "next/image";
import samosa from "../../img/frozen/web/samosa.webp";
import springRoll from "../../img/frozen/web/spring-roll.webp";
import patties from "../../img/frozen/web/patties.webp";
import nuggets from "../../img/frozen/web/nuggets.webp";
import crunchyPizza from "../../img/frozen/web/crunchy-pizza.webp";
import fingers from "../../img/frozen/web/fingers.webp";
import cutlet from "../../img/frozen/web/cutlet.webp";
import cheeseBall from "../../img/frozen/web/cheese-ball.webp";
import tortillaWrap from "../../img/frozen/web/tortilla-wrap.webp";
import murdhapa from "../../img/frozen/web/murdhapa.webp";
import pops from "../../img/frozen/web/pops.webp";
import samosaPatti from "../../img/frozen/web/samosa-patti.webp";
import momos from "../../img/frozen/web/momos.webp";
import "./frozen-showcase.css";


const ease = [0.22, 1, 0.36, 1] as const;
const ROTATE_MS = 4000;

const headline = ["OPEN.", "FRY.", "ENJOY."] as const;

const categories: {
  slug: string;
  name: string;
  line: string;
  image: StaticImageData | null;
}[] = [
  { slug: "samosa", name: "Samosa", line: "Crispy samosas, ready to fry.", image: samosa },
  { slug: "rolls", name: "Rolls & Spring Rolls", line: "Golden spring rolls, ready to fry.", image: springRoll },
  { slug: "patties", name: "Patties", line: "Patties from the frozen range.", image: patties },
  { slug: "nuggets", name: "Nuggets", line: "Crunchy nuggets, ready to fry.", image: nuggets },
  { slug: "pizza", name: "Crunchy Pizza", line: "Crunchy pizza from the frozen range.", image: crunchyPizza },
  { slug: "fingers", name: "Fish & Chicken Finger", line: "Fish and chicken fingers.", image: fingers },
  { slug: "cutlet", name: "Cutlet", line: "Cutlets, ready to fry.", image: cutlet },
  { slug: "cheese-ball", name: "Cheese Ball", line: "Cheese balls from the frozen range.", image: cheeseBall },
  { slug: "wrap", name: "Tortilla Wrap", line: "Tortilla wraps, ready to cook.", image: tortillaWrap },
  { slug: "murdhapa", name: "Murdhapa", line: "Murdhapa from the Al Hafa range.", image: murdhapa },
  { slug: "pops", name: "Pops", line: "Pops, ready to fry.", image: pops },
  { slug: "patti", name: "Samosa Patti", line: "Samosa patti for the fryer.", image: samosaPatti },
  { slug: "momos", name: "Momos", line: "Momos from the frozen range.", image: momos },
];

const lineVariants = {
  hidden: { y: "110%" },
  show: { y: "0%", transition: { duration: 0.7, ease } },
};

export function FrozenShowcase() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const timerRef = useRef<number | null>(null);
  const indexRef = useRef(0);
  const reducedRef = useRef(reduced);
  reducedRef.current = !!reduced;

  const category = categories[active];
  for (const item of categories) {
    if (!item.image) continue;
    preload(item.image.src, {
      as: "image",
      fetchPriority: item.slug === categories[0].slug ? "high" : "low",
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
      id="al-hafa"
      className={reduced ? "frozen is-still" : "frozen"}
      data-bg="cream"
      data-tone={category.slug}
      aria-labelledby="frozen-heading"
    >
      <div className="frozen-glow" aria-hidden="true" />
      <div className="frozen-orb frozen-orb-a" aria-hidden="true" />
      <div className="frozen-orb frozen-orb-b" aria-hidden="true" />
      <div className="frozen-frame">
        <div className="frozen-copy">
          <motion.h2
            id="frozen-heading"
            initial={reduced ? false : "hidden"}
            whileInView="show"
            viewport={{ once: true, amount: 0.6 }}
            variants={{ show: { transition: { staggerChildren: 0.1 } } }}
          >
            {headline.map((line, index) => (
              <span className="frozen-line" key={line}>
                <motion.span className={index === 2 ? "is-mark" : undefined} variants={reduced ? undefined : lineVariants}>
                  {line}
                </motion.span>
              </span>
            ))}
          </motion.h2>
          <motion.p
            className="frozen-lead"
            initial={reduced ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ duration: 0.55, delay: reduced ? 0 : 0.28, ease }}
          >
            Delicious moments begin with Al Hafa. Discover our range of crispy, flavourful and convenient frozen snacks, crafted for every craving.
          </motion.p>

          <div className="frozen-index" role="group" aria-label="Al Hafa categories">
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

          <div className="frozen-switch">
            <AnimatePresence mode="wait">
              <motion.p
                key={category.slug}
                className="frozen-now"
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
            <div className="frozen-controls">
              <button type="button" aria-label="Previous category" onClick={() => show(active - 1)}>
                <span aria-hidden="true">←</span>
              </button>
              <button type="button" aria-label="Next category" onClick={() => show(active + 1)}>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>

        <div
          className="frozen-stage"
          onMouseMove={onMove}
          onMouseLeave={(event) => {
            event.currentTarget.style.removeProperty("--mx");
            event.currentTarget.style.removeProperty("--my");
          }}
        >
          <div className="frozen-light" aria-hidden="true" />
          <p className="frozen-brand-name">AL-<span>HAFA</span></p>
          <AnimatePresence mode="sync">
            <motion.div
              key={category.slug}
              className="frozen-scene"
              aria-label={category.name}
              initial={reduced ? false : { opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0, y: -22, scale: 1.03 }}
              transition={{ duration: reduced ? 0.01 : 0.6, ease }}
            >
              {category.image ? (
                <motion.figure
                  className="frozen-piece"
                  initial={reduced ? false : { opacity: 0, y: 26, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: reduced ? 0.01 : 0.6, delay: reduced ? 0 : 0.08, ease }}
                >
                  <span className="frozen-lift">
                    <img
                      src={category.image.src}
                      srcSet={`${category.image.src} ${category.image.width}w`}
                      sizes="(max-width: 860px) 72vw, 34vw"
                      alt=""
                      width={category.image.width}
                      height={category.image.height}
                      style={{ "--nat": `${category.image.width}px` } as CSSProperties}
                      decoding="async"
                      fetchPriority="high"
                    />
                  </span>
                </motion.figure>
              ) : (
                <p className="frozen-missing">
                  <span>Al Hafa</span>
                  {category.name}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
