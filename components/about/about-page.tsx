"use client";

import type { ReactNode } from "react";
import NextImage, { type StaticImageData } from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import ceoPortrait from "../../img/profile-pic/ceo pic.png";
import jeyavelPortrait from "../../img/profile-pic/Jeyavel pic.png";
import "./about-page.css";

const company =
  "Careyu Foods is committed to bringing quality food products to consumers through trusted sourcing, efficient distribution and strong retail partnerships. We focus on delivering great products, maintaining quality standards and building lasting relationships with our customers and partners.";

const values = [
  "Quality and Consistency",
  "Customer Satisfaction",
  "Trusted Partnerships",
  "Operational Excellence",
  "Long-term Business Relationships",
] as const;

const messages = {
  ceo: [
    "At Careyu Foods, we believe that a healthy, fulfilling life begins with the simplest of choices: what we choose to put on our plates every day.",
    "When we started Careyu Foods, our vision was clear. We wanted to bridge the gap between nature’s purest bounty and modern lifestyles. We know that great food cannot be rushed or artificially engineered—it starts at the source. That is why we are deeply committed to working closely with trusted growers and suppliers to procure only the highest quality, natural raw materials.",
    "Every ingredient we select is chosen with purpose. By keeping our processes honest and staying true to nature, we ensure that every Careyu product retains its natural goodness, nutrition, and authentic flavor. To us, creating the “right product” means crafting food that you can trust completely—food that nourishes your body, energizes your mind, and supports a sustainable, healthy lifestyle for you and your family.",
    "For us, success is not just measured by the products we create, but by the healthier lives they help build. Whether it’s a quick snack or a daily staple, every Careyu Foods product is a promise of quality, transparency, and care. Thank you for making Careyu Foods a part of your daily journey toward better living. Together, let’s celebrate real food, real ingredients, and a healthier tomorrow.",
  ],
  director: [
    "In today’s fast-paced world, consumers deserve food they can trust completely—and partners they can count on. At Careyu Foods, we have built our organization around two core pillars: uncompromising product quality and customer-centric service.",
    "Everything we do begins and ends with our consumers. Your trust is our greatest asset, and earning it every single day drives our commitment to delivering not just exceptional products, but also seamless, dependable service.",
    "To us, true quality is never an accident—it is the result of strict discipline at every stage of our operations. From the moment raw materials leave the farm to the moment our finished products reach your hands, we follow a tightly controlled, transparent supply chain. By partnering directly with responsible suppliers and maintaining rigorous traceability, we ensure that every ingredient arrives fresh, pure, and uncompromised.",
    "Inside our facilities, we combine modern, precision-driven manufacturing methods with gentle processing techniques designed to lock in natural nutrition and authentic taste. Every batch undergoes stringent quality checks and adheres to the highest food safety standards, ensuring consistency you can rely on with every bite.",
    "Whether you are a consumer welcoming our food into your home or a retail partner growing alongside us, our promise remains the same: uncompromising quality, ethical processes, and dedicated service.",
    "Thank you for placing your confidence in Careyu Foods.",
  ],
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

function Portrait({
  name,
  role,
  image,
  frameClassName = "",
}: {
  name: string;
  role: string;
  image: StaticImageData | null;
  frameClassName?: string;
}) {
  const reduced = useReducedMotion();
  if (!image) {
    return (
      <figure className="corp-portrait is-empty">
        <div className={`corp-frame letter-frame ${frameClassName}`}>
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
      <div className={`corp-frame has-photo letter-frame ${frameClassName}`}>
        <NextImage src={image} alt={`${name}, ${role}`} fill sizes="188px" />
      </div>
    </figure>
  );
}

function LeaderLetter({
  id,
  kicker,
  title,
  accent,
  paragraphs,
  name,
  role,
  image,
}: {
  id: string;
  kicker: string;
  title: string;
  accent: string;
  paragraphs: readonly string[];
  name: string;
  role: string;
  image: StaticImageData | null;
}) {
  return (
    <section className="corp-leader is-letter" aria-labelledby={id}>
      <div className="corp-wrap">
        <div className="letter-board">
        <div className="letter-top">
          <Reveal>
            <Portrait name={name} role={role} image={image} />
          </Reveal>
          <Reveal delay={0.08}>
            <div className="corp-message">
              <div className="letter-kicker">
                <p className="corp-kicker">{kicker}</p>
                {/* <span className="letter-rule" aria-hidden="true" /> */}
              </div>
              <h2 id={id}>
                {title} <span className="letter-accent">{accent}</span>
              </h2>
              <div className="corp-letter">
                {paragraphs.slice(0, 2).map((paragraph) => (
                  <p key={paragraph} className="corp-quote">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.12}>
          <div className="corp-message letter-continue">
            <div className="corp-letter">
              {paragraphs.slice(2).map((paragraph) => (
                <p key={paragraph} className="corp-quote">
                  {paragraph}
                </p>
              ))}
            </div>
            <div className="letter-sign">
              <p className="corp-regards">Warm regards,</p>
              <p className="corp-sign">{name}</p>
              <p className="corp-role">{role}</p>
            </div>
          </div>
        </Reveal>
        </div>
      </div>
    </section>
  );
}

export function AboutPageView() {
  return (
    <article className="corp-about" id="about">
      <section className="corp-intro" aria-labelledby="about-company">
        <div className="corp-wrap">
          <Reveal>
            <p className="corp-kicker">About Careyu Foods</p>
            <h1 id="about-company">
              Building grounds today.
              <br />
              <span>For a healthier</span>
              <br />
              eco-tomorrow.
            </h1>
          </Reveal>
          <div className="corp-intro-grid">
            <Reveal delay={0.08}>
              <p className="corp-lede">{company}</p>
            </Reveal>
            <Reveal delay={0.14}>
              <ul className="corp-values" key="about-values">
                {values.map((value) => (
                  <li key={value}>{value}</li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <LeaderLetter
        id="about-ceo"
        kicker="Chief Executive Officer"
        title="A Vision for"
        accent="Better Living"
        paragraphs={messages.ceo}
        name="Bernard Hamilton"
        role="Chief Executive Officer"
        image={ceoPortrait}
      />
      <LeaderLetter
        id="about-director"
        kicker="Chief Operating Officer"
        title="Our Promise of"
        accent="Quality & Exceptional Service"
        paragraphs={messages.director}
        name="Jeyavel"
        role="Chief Operating Officer"
        image={jeyavelPortrait}
      />
    </article>
  );
}
