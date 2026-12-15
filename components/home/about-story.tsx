"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import caramelFront from "../../img/pouch-front/caramel-butter-17g-front.png";
import wasabiFront from "../../img/pouch-front/wasabi-11g-front.png";
import whiteChocolateFront from "../../img/pouch-front/white-chocolate-17g-front.png";
import sourCreamFront from "../../img/pouch-front/sour-cream-onion-11g-front.png";
import caramelBack from "../../img/pouch-back/caramel-butter-17g-back.png";
import wasabiBack from "../../img/pouch-back/wasabi-11g-back.png";
import whiteChocolateBack from "../../img/pouch-back/white-chocolate-17g-back.png";
import sourCreamBack from "../../img/pouch-back/sour-cream-onion-11g-back.png";
import "./about-story.css";

const variants = [
  { name: "Caramel Butter", front: caramelFront, back: caramelBack },
  { name: "Wasabi", front: wasabiFront, back: wasabiBack },
  { name: "White Chocolate", front: whiteChocolateFront, back: whiteChocolateBack },
  { name: "Sour Cream & Onion", front: sourCreamFront, back: sourCreamBack },
] as const;

const company =
  "Careyu Foods is committed to bringing quality food products to consumers through trusted sourcing, efficient distribution and strong retail partnerships. We focus on delivering great products, maintaining quality standards and building lasting relationships with our customers and partners.";

const messages = {
  ceo: "At Careyu Foods, our vision is to build a trusted food business that puts quality, customer satisfaction and strong partnerships first. We believe in creating lasting value through every product we deliver.",
  director:
    "Our focus is on delivering dependable products and creating meaningful relationships with our customers and partners. We continuously strive for better quality, service and operational excellence.",
} as const;

const ease = [0.22, 0.8, 0.2, 1] as const;

export function AboutStory() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const shown = variants[active];

  useEffect(() => {
    variants.forEach((variant) => {
      [variant.front.src, variant.back.src].forEach((src) => {
        const image = new Image();
        image.src = src;
      });
    });
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % variants.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [paused, active]);
  const rise = (delay = 0) => ({
    initial: reduced ? false : { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-8% 0px" as const },
    transition: { duration: 0.6, delay, ease },
  });

  return (
    <section className="about-us" id="about" aria-labelledby="about-heading">
      <div className="w">
        <p className="eb">About Careyu Foods</p>
        <motion.h2 id="about-heading" {...rise()}>
          Good food.
          <br />
          <span className="hl">Great people.</span>
          <br />
          A shared <span className="hl">vision.</span>
        </motion.h2>

        <div className="about-feature">
          <div className="about-showcase">
            <div
              className="about-stage"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            >
              <AnimatePresence initial={false}>
                <motion.div
                  key={shown.name}
                  className="about-swap"
                  initial={reduced ? false : { opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, x: -18 }}
                  transition={{ duration: reduced ? 0 : 0.4, ease }}
                >
                  <div className="about-pair">
                  <img
                    src={shown.front.src}
                    width={shown.front.width}
                    height={shown.front.height}
                    alt={`Cornista ${shown.name} pouch, front`}
                  />
                  <img
                    src={shown.back.src}
                    width={shown.back.width}
                    height={shown.back.height}
                    alt={`Cornista ${shown.name} pouch, back`}
                  />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="about-picks" role="tablist" aria-label="Cornista flavours">
              {variants.map((variant, index) => (
                <button
                  key={variant.name}
                  type="button"
                  role="tab"
                  aria-selected={active === index}
                  onClick={() => setActive(index)}
                >
                  {variant.name}
                </button>
              ))}
            </div>
          </div>
          <motion.div className="about-intro" {...rise(0.08)}>
            <h3>Careyu Foods</h3>
            <p>{company}</p>
          </motion.div>
        </div>

        <div className="about-voices">
          <motion.article className="about-voice is-ceo" {...rise(0.05)}>
            <p className="about-quote">
              <span aria-hidden="true">“</span>
              {messages.ceo}
            </p>
            <p className="about-who">
              <strong>Bernard Hamilton</strong>
              <span>Chief Executive Officer</span>
            </p>
          </motion.article>

          <motion.article className="about-voice is-director" {...rise(0.12)}>
            <p className="about-who">
              <strong>Jeyavel</strong>
              <span>Chief Operating Officer</span>
            </p>
            <p className="about-quote">
              <span aria-hidden="true">“</span>
              {messages.director}
            </p>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
