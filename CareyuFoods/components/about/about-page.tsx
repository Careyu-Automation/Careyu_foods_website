"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import "./about-page.css";

/**
 * Existing website copy. Portrait paths stay empty until approved
 * photographs are added to the project. Do not substitute generated faces.
 */
const portraits = {
  ceo: "",
  director: "",
};

const company =
  "Careyu Foods is committed to bringing quality food products to consumers through trusted sourcing, efficient distribution and strong retail partnerships. We focus on delivering great products, maintaining quality standards and building lasting relationships with our customers and partners.";

const values = [
  "Quality and consistency",
  "Customer satisfaction",
  "Trusted partnerships",
  "Operational excellence",
  "Long-term business relationships",
] as const;

const messages = {
  ceo: "At Careyu Foods, our vision is to build a trusted food business that puts quality, customer satisfaction and strong partnerships first. We believe in creating lasting value through every product we deliver.",
  director:
    "Our focus is on delivering dependable products and creating meaningful relationships with our customers and partners. We continuously strive for better quality, service and operational excellence.",
} as const;

const ease = [0.22, 0.8, 0.2, 1] as const;

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.65, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

function Portrait({ name, role, src }: { name: string; role: string; src: string }) {
  const reduced = useReducedMotion();
  if (!src) {
    return (
      <figure className="corp-portrait is-empty">
        <div className="corp-frame">
          <span>Portrait to be added</span>
        </div>
        <figcaption className="sr-only">
          {name}, {role}. Approved portrait not yet in the project.
        </figcaption>
      </figure>
    );
  }
  return (
    <figure className={`corp-portrait${reduced ? "" : " can-zoom"}`}>
      <div className="corp-frame">
        <img src={src} alt={`${name}, ${role}`} />
      </div>
    </figure>
  );
}

export function AboutPageView() {
  const reduced = useReducedMotion();
  return (
    <article className="corp-about">
      <section className="corp-intro" aria-labelledby="about-company">
        <div className="corp-wrap">
          <Reveal>
            <p className="corp-kicker">About Careyu Foods</p>
            <h1 id="about-company">
              Good food.
              <br />
              <span>Great people.</span>
              <br />
              A shared vision.
            </h1>
          </Reveal>
          <div className="corp-intro-grid">
            <Reveal delay={0.08}>
              <p className="corp-lede">{company}</p>
            </Reveal>
            <Reveal delay={0.14}>
              <ul className="corp-values">
                {values.map((value) => (
                  <li key={value}>{value}</li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <div className="corp-rule" aria-hidden="true">
        <motion.span
          initial={reduced ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease }}
        />
      </div>

      <section className="corp-leader is-ceo" aria-labelledby="about-ceo">
        <div className="corp-wrap corp-split">
          <Reveal>
            <Portrait name="Bernard Hamilton" role="Chief Executive Officer" src={portraits.ceo} />
          </Reveal>
          <Reveal delay={0.08}>
            <div className="corp-message">
              <p className="corp-kicker">Chief Executive Officer</p>
              <h2 id="about-ceo">A note from our CEO</h2>
              <p className="corp-quote">{messages.ceo}</p>
              <p className="corp-sign">Bernard Hamilton</p>
              <p className="corp-role">Chief Executive Officer</p>
            </div>
          </Reveal>
        </div>
      </section>

      <div className="corp-rule" aria-hidden="true">
        <motion.span
          initial={reduced ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease }}
        />
      </div>

      <section className="corp-leader is-director" aria-labelledby="about-director">
        <div className="corp-wrap corp-split">
          <Reveal>
            <div className="corp-message">
              <p className="corp-kicker">Director</p>
              <h2 id="about-director">A note from our Director</h2>
              <p className="corp-quote">{messages.director}</p>
              <p className="corp-sign">Jai Vel</p>
              <p className="corp-role">Director</p>
            </div>
          </Reveal>
          <Reveal className="corp-aside" delay={0.08}>
            <Portrait name="Jai Vel" role="Director" src={portraits.director} />
          </Reveal>
        </div>
      </section>
    </article>
  );
}
