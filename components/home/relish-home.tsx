"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { StaticImageData } from "next/image";
import careyuLogo from "../../img/careyu_food.png";
import caramelFront from "../../img/pouch-front/caramel-butter-17g-front.png";
import milkyMark from "../../img/milky-mist/web/cooking-butter.webp";
import hafaMark from "../../img/frozen/web/cheese-ball.webp";
import wasabiFront from "../../img/pouch-front/wasabi-11g-front.png";
import whiteChocolateFront from "../../img/pouch-front/white-chocolate-17g-front.png";
import sourCreamFront from "../../img/pouch-front/sour-cream-onion-11g-front.png";
import cornCob from "../../img/cornista-ads/corn-cob-cut.webp";
import kernelA from "../../img/cornista-ads/kernels/a.png";
import kernelC from "../../img/cornista-ads/kernels/c.png";
import kernelD from "../../img/cornista-ads/kernels/d.png";
import kernelF from "../../img/cornista-ads/kernels/f.png";
import caramelBits from "../../img/cornista-ads/caramel-ingredients.png";
import wasabiBits from "../../img/cornista-ads/wasabi-ingredients.png";
import chocolateBits from "../../img/cornista-ads/chocolate-ingredients.png";
import creamBowl from "../../img/cornista-ads/sour-cream-bowl.png";
import cornBowl from "../../img/cornista-ads/freeze-dried-bowl-noshadow2.webp";
import { scrollToSection } from "@/lib/scroll-section";
import { AboutPageView } from "@/components/about/about-page";
import { ContactPage } from "@/components/contact/contact-page";
import { SiteFooter } from "@/components/layout/site-footer";
import { CornistaShowcase } from "./cornista-showcase";
import { TasteEditorial } from "./taste-editorial";
import { DairyShowcase } from "./dairy-showcase";
import { FrozenShowcase } from "./frozen-showcase";
import "./relish.css";

const heroFlavours = [
  { image: caramelFront, name: "Cornista Caramel Butter, 17 g", className: "f1" },
  { image: wasabiFront, name: "Cornista Wasabi, 11 g", className: "f2" },
  { image: whiteChocolateFront, name: "Cornista White Chocolate, 17 g", className: "f3" },
  { image: sourCreamFront, name: "Cornista Sour Cream & Onion, 11 g", className: "f4" },
];

const snackFlavours: {
  image: StaticImageData;
  name: string;
  ingredient: StaticImageData;
  ingredientName: string;
}[] = [
  { image: caramelFront, name: "Cornista Caramel Butter, 17 g", ingredient: caramelBits, ingredientName: "Caramel cubes, sauce and butter" },
  { image: wasabiFront, name: "Cornista Wasabi, 11 g", ingredient: wasabiBits, ingredientName: "Wasabi paste, root and leaves" },
  { image: whiteChocolateFront, name: "Cornista White Chocolate, 17 g", ingredient: chocolateBits, ingredientName: "White chocolate and cream" },
  { image: sourCreamFront, name: "Cornista Sour Cream & Onion, 11 g", ingredient: creamBowl, ingredientName: "Sour cream dip with onion" },
];

const heroSlides = [
  {
    id: "relish",
    label: "Relish on us.",
    title: (
      <>
        <span>Relish </span>
        <span className="hl in">on us.</span>
      </>
    ),
    lead: "We bring premium foods from across the globe to India’s shelves, making world-class flavours accessible to everyone.",
  },
  {
    id: "pure",
    label: "Pure Corn, Naturally Preserved.",
    title: (
      <>
        <span className="hero-line">Pure Corn,</span>
        <span className="hero-line hl in">Naturally Preserved.</span>
      </>
    ),
    lead: "Discover the joy of freeze-dried sweet corn, crafted with delightful flavours and an irresistible crunch.",
  },
  {
    id: "snack",
    label: "Snack Moments, Naturally Better.",
  },
];

const snackPoints = [
  { name: "100% Natural", kind: "leaf" },
  { name: "Freeze-Dried Technology", kind: "flake" },
  { name: "No Added Preservatives", kind: "shield" },
  { name: "Light & Crispy", kind: "cubes" },
] as const;

function SnackGlyph({ kind }: { kind: (typeof snackPoints)[number]["kind"] }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="11.5" />
      {kind === "leaf" && <path d="M11.2 20.2c1.6-6.4 7-8.6 11.6-8.8-1 5.6-5 9.4-10.4 10.4M13.2 18.4c2.2.5 3.8 0 5.2-1.8" />}
      {kind === "flake" && <path d="M16 8.8v14.4M9.6 12.2l12.8 7.6M22.4 12.2 9.6 19.8" />}
      {kind === "shield" && <path d="M16 9.2 22.2 11.8v4.4c0 3.5-2.5 6-6.2 7.6-3.7-1.6-6.2-4.1-6.2-7.6v-4.4L16 9.2Z" />}
      {kind === "cubes" && <path d="M11.2 12.4h4v4h-4v-4Zm5.6 0h4v4h-4v-4ZM11.2 17.6h4v4h-4v-4Zm5.6 0h4v4h-4v-4Z" />}
    </svg>
  );
}

const brandLinks = [
  { name: "Cornista", href: "#cornista", image: caramelFront, line: "Small bites. Big happiness.", tone: "cornista" },
  { name: "Milky Mist", href: "#milky-mist", image: milkyMark, line: "Goodness, made to be enjoyed.", tone: "milky" },
  { name: "Al Hafa", href: "#al-hafa", image: hafaMark, line: "Open. Fry. Enjoy.", tone: "hafa" },
] as const;

const tickerWords = [
  { label: "Cold Storage", highlight: false },
  { label: "Import", highlight: true },
  { label: "Distribution", highlight: false },
  { label: "Retail", highlight: true },
] as const;

const RIBBON_WIDTH = 1440;
const RIBBON_HEIGHT = 140;
const RIBBON_AMP = 14;
const RIBBON_TOP = 20;
const RIBBON_THICK = 76;
const TEXT_WAVE_AMP = 8;

function ribbonEdge(base: number) {
  const segments = 8;
  const yAt = (t: number) => base + Math.sin(t * Math.PI * 2) * RIBBON_AMP;
  const slope = (t: number) => (Math.cos(t * Math.PI * 2) * RIBBON_AMP * Math.PI * 2) / RIBBON_WIDTH;
  const n = (value: number) => Math.round(value * 10) / 10;
  let forward = `M 0 ${n(yAt(0))}`;
  const reverseSegments: string[] = [];
  for (let index = 0; index < segments; index += 1) {
    const t0 = index / segments;
    const t1 = (index + 1) / segments;
    const x0 = RIBBON_WIDTH * t0;
    const x1 = RIBBON_WIDTH * t1;
    const y0 = yAt(t0);
    const y1 = yAt(t1);
    const dx = (x1 - x0) / 3;
    const c1x = x0 + dx;
    const c1y = y0 + slope(t0) * dx;
    const c2x = x1 - dx;
    const c2y = y1 - slope(t1) * dx;
    forward += ` C ${n(c1x)} ${n(c1y)} ${n(c2x)} ${n(c2y)} ${n(x1)} ${n(y1)}`;
    reverseSegments.unshift(`C ${n(c2x)} ${n(c2y)} ${n(c1x)} ${n(c1y)} ${n(x0)} ${n(y0)}`);
  }
  const reverse = `M ${n(RIBBON_WIDTH)} ${n(yAt(1))} ${reverseSegments.join(" ")}`;
  return { forward, reverse };
}

const ribbonTop = ribbonEdge(RIBBON_TOP);
const ribbonBottom = ribbonEdge(RIBBON_TOP + RIBBON_THICK);
const ribbonAbove = `M 0 0 H ${RIBBON_WIDTH} ${ribbonTop.reverse.replace(/^M/, "L")} Z`;
const ribbonBelow = `${ribbonBottom.forward} L ${RIBBON_WIDTH} ${RIBBON_HEIGHT} L 0 ${RIBBON_HEIGHT} Z`;
const ribbonFill = `${ribbonTop.forward} ${ribbonBottom.reverse.replace(/^M/, "L")} Z`;

function TickerSequence({ id }: { id: string }) {
  return (
    <div className="mq-copy">
      {Array.from({ length: 10 }, (_, loop) =>
        tickerWords.map((word) => (
          <span className="mq-pair" key={`${id}-${loop}-${word.label}`}>
            <span className={word.highlight ? "mq-wave mq-gold" : "mq-wave"}>{word.label}</span>
            <span className="mq-dot mq-wave" />
          </span>
        )),
      )}
    </div>
  );
}

export function RelishHome() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [brandsOpen, setBrandsOpen] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroDir, setHeroDir] = useState(1);
  const [heroPaused, setHeroPaused] = useState(false);

  useEffect(() => {
    if (reduced || heroPaused) return;
    const timer = window.setInterval(() => {
      setHeroDir(1);
      setHeroIndex((current) => (current + 1) % heroSlides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [reduced, heroPaused]);

  const showHero = (next: number, direction: number) => {
    setHeroDir(direction);
    setHeroIndex((next + heroSlides.length) % heroSlides.length);
  };

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(media.matches);
    const root = document.querySelector(".relish");
    if (!root) return;

    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          entry.target.querySelectorAll<HTMLElement>(".cu").forEach((el) => {
            const target = Number(el.dataset.n || 0);
            if (media.matches) {
              el.textContent = String(target);
              return;
            }
            let current = 0;
            const timer = window.setInterval(() => {
              current += Math.ceil(target / 30);
              if (current >= target) {
                current = target;
                window.clearInterval(timer);
              }
              el.textContent = String(current);
            }, 30);
          });
          reveal.unobserve(entry.target);
        });
      },
      { threshold: 0.2 },
    );
    root.querySelectorAll(".rv,.hl").forEach((node) => reveal.observe(node));

    const tones = () => root.querySelectorAll<HTMLElement>("[data-bg]");
    const fitStack = () => {
      const cards = [...root.querySelectorAll<HTMLElement>(".brand-stack .panel")];
      cards.forEach((card) => {
        card.style.minHeight = "";
      });
      if (window.innerWidth < 900 || window.innerHeight < 820 || media.matches) return;
      const tallest = Math.max(...cards.map((card) => card.getBoundingClientRect().height), 0);
      cards.forEach((card, index) => {
        card.style.minHeight = `${Math.ceil(tallest) + index * 24}px`;
      });
    };
    fitStack();
    window.addEventListener("resize", fitStack);

    const nav = document.getElementById("relish-nav");
    const onScroll = () => {
      const y = document.scrollingElement?.scrollTop || window.scrollY || 0;
      nav?.classList.toggle("is-scrolled", y > 12);
      const line = window.innerHeight * 0.4;
      let tone = "cream";
      tones().forEach((node) => {
        if (node.getBoundingClientRect().top <= line && node.dataset.bg) tone = node.dataset.bg;
      });
      document.body.dataset.bg = tone;
      const bar = document.querySelector<HTMLElement>(".relish .pg");
      if (bar) {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        bar.style.transform = `scaleX(${y / max})`;
      }
      if (!media.matches && stageRef.current) {
        stageRef.current.style.translate = `0 ${y * 0.12}px`;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const hero = root.querySelector(".hero");
      if (!media.matches && hero) {
        for (let i = 0; i < 5; i += 1) {
        const kernel = document.createElement("div");
        kernel.className = "kern";
        const size = 3 + Math.random() * 6;
        kernel.style.left = `${8 + Math.random() * 84}%`;
        kernel.style.width = `${size}px`;
        kernel.style.height = `${size * 0.7}px`;
        kernel.style.filter = `blur(${(Math.random() * 1.8).toFixed(2)}px)`;
        kernel.style.animationDuration = `${11 + Math.random() * 10}s`;
        kernel.style.animationDelay = `${-Math.random() * 12}s`;
        kernel.style.opacity = String(0.16 + Math.random() * 0.28);
        hero.appendChild(kernel);
      }
    }

    const move = (event: MouseEvent) => {
      if (media.matches || !stageRef.current) return;
      const x = event.clientX / window.innerWidth - 0.5;
      const y = event.clientY / window.innerHeight - 0.5;
      stageRef.current.style.transform = `rotateY(${x * 4}deg) rotateX(${-y * 3}deg)`;
      const heroEl = root.querySelector<HTMLElement>(".hero");
      heroEl?.style.setProperty("--dx", `${x * 18}px`);
      heroEl?.style.setProperty("--dy", `${y * 12}px`);
    };
    window.addEventListener("mousemove", move);

    const magnets = root.querySelectorAll<HTMLElement>(".mg");
    const enterMagnet = (event: MouseEvent) => {
      const node = event.currentTarget as HTMLElement;
      const rect = node.getBoundingClientRect();
      node.style.transform = `translate(${(event.clientX - rect.left - rect.width / 2) * 0.2}px, ${(event.clientY - rect.top - rect.height / 2) * 0.3}px)`;
    };
    const leaveMagnet = (event: MouseEvent) => {
      (event.currentTarget as HTMLElement).style.transform = "";
    };
    magnets.forEach((node) => {
      node.addEventListener("mousemove", enterMagnet);
      node.addEventListener("mouseleave", leaveMagnet);
    });

    const dot = root.querySelector<HTMLElement>(".cur");
    const ring = root.querySelector<HTMLElement>(".ring");
    let mx = 0;
    let my = 0;
    let rx = 0;
    let ry = 0;
    let frame = 0;
    const track = (event: MouseEvent) => {
      mx = event.clientX;
      my = event.clientY;
      if (dot) dot.style.transform = `translate(${mx}px, ${my}px)`;
    };
    const loop = () => {
      rx += (mx - rx) * 0.15;
      ry += (my - ry) * 0.15;
      if (ring) ring.style.transform = `translate(${rx}px, ${ry}px)`;
      frame = requestAnimationFrame(loop);
    };
    if (!media.matches) {
      window.addEventListener("mousemove", track);
      frame = requestAnimationFrame(loop);
      root.querySelectorAll("a,button,.card").forEach((node) => {
        node.addEventListener("mouseenter", () => ring?.classList.add("big"));
        node.addEventListener("mouseleave", () => ring?.classList.remove("big"));
      });
      root.querySelectorAll<HTMLElement>(".card").forEach((card) => {
        card.addEventListener("mousemove", (event) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
          card.style.setProperty("--my", `${event.clientY - rect.top}px`);
        });
      });
    }

    return () => {
      reveal.disconnect();
      window.removeEventListener("resize", fitStack);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mousemove", track);
      cancelAnimationFrame(frame);
      delete document.body.dataset.bg;
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mq = document.querySelector<HTMLElement>(".mq");
    const track = mq?.querySelector<HTMLElement>(".mq-track");
    if (!mq || !track) return;

    let items: { el: HTMLElement; localX: number }[] = [];
    let frame = 0;
    let stopped = false;

    const measure = () => {
      const trackLeft = track.getBoundingClientRect().left;
      items = [...track.querySelectorAll<HTMLElement>(".mq-wave")].map((el) => {
        const rect = el.getBoundingClientRect();
        return { el, localX: rect.left + rect.width / 2 - trackLeft };
      });
    };

    const tick = () => {
      if (stopped) return;
      const tx = new DOMMatrix(getComputedStyle(track).transform).m41;
      const width = mq.getBoundingClientRect().width || 1;
      for (const item of items) {
        const y = Math.sin(((item.localX + tx) / width) * Math.PI * 2) * TEXT_WAVE_AMP;
        item.el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      }
      frame = requestAnimationFrame(tick);
    };

    measure();
    frame = requestAnimationFrame(tick);
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    const fontsReady = document.fonts?.ready.then(() => {
      if (!stopped) measure();
    });

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      void fontsReady;
      items.forEach(({ el }) => {
        el.style.transform = "";
      });
    };
  }, []);

  return (
    <>
      {!reduced && (
        <div className="ld">
          <span>CAREYU</span>
          <i />
        </div>
      )}
      <div className="pg" />
      <div className="cur" />
      <div className="ring" />
      <nav id="relish-nav" className={navOpen ? "open" : undefined}>
        <div className="w">
          <Link href="/" className="logo" aria-label="Careyu Foods">
            <img src={careyuLogo.src} alt="" />
          </Link>
          <div className="links">
            <a href="#about" onClick={() => { setNavOpen(false); setBrandsOpen(false); }}>About</a>
            <div
              className={`nav-drop${brandsOpen ? " is-open" : ""}`}
              onMouseEnter={() => {
                if (window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 801px)").matches) setBrandsOpen(true);
              }}
              onMouseLeave={() => {
                if (window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 801px)").matches) setBrandsOpen(false);
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") setBrandsOpen(false);
              }}
            >
              <button
                type="button"
                className="nav-drop-btn"
                aria-expanded={brandsOpen}
                aria-haspopup="true"
                aria-controls="brand-menu"
                onClick={(event) => {
                  const canHover = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 801px)").matches;
                  if (canHover && event.detail !== 0) {
                    setBrandsOpen(true);
                    return;
                  }
                  setBrandsOpen((open) => !open);
                }}
              >
                Our Brands
                <span aria-hidden="true">▾</span>
              </button>
              <div className="nav-drop-panel" id="brand-menu">
                <ul className="brand-mega">
                  {brandLinks.map((brand) => (
                    <li key={brand.href}>
                      <a
                        className="brand-mega-card"
                        data-brand={brand.tone}
                        href={brand.href}
                        onClick={(event) => {
                          setNavOpen(false);
                          setBrandsOpen(false);
                          if (scrollToSection(brand.href.slice(1))) event.preventDefault();
                        }}
                      >
                        <span className="brand-mega-visual">
                          <img src={brand.image.src} alt="" />
                        </span>
                        <span className="brand-mega-copy">
                          <span className="brand-mega-name">{brand.name}</span>
                          <span className="brand-mega-line">{brand.line}</span>
                          <span className="brand-mega-go">Explore Brand →</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <a href="#brands" onClick={() => { setNavOpen(false); setBrandsOpen(false); }}>Product Gallery</a>
            <a
              href="#shop"
              onClick={(event) => {
                setNavOpen(false);
                setBrandsOpen(false);
                if (scrollToSection("shop")) event.preventDefault();
              }}
            >
              Shop
            </a>
            <a href="#contact" onClick={() => { setNavOpen(false); setBrandsOpen(false); }}>Contact Us</a>
          </div>
          <div className="nav-end">
            <button
              type="button"
              className="menu"
              aria-label={navOpen ? "Close menu" : "Open menu"}
              aria-expanded={navOpen}
              onClick={() => setNavOpen((open) => !open)}
            >
              <span />
            </button>
          </div>
        </div>
      </nav>

      <header
        className={`hero${heroDir < 0 ? " is-prev" : ""}${heroSlides[heroIndex]?.id === "snack" ? " is-snack" : ""}`}
        data-bg="cream"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
        onFocusCapture={() => setHeroPaused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHeroPaused(false);
        }}
      >
        <div className="hero-atmosphere" aria-hidden="true">
          <div className="wash" />
          <div className="orb orb-left drift-slow" />
          <div className="orb orb-product drift-mid" />
          <div className="orb orb-corner drift-slow" />
          <svg className="curves drift-mid" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
            <path d="M-40 620C180 540 260 700 460 640C700 566 760 420 1040 470C1180 496 1260 430 1280 400" />
            <path d="M-20 180C160 120 280 260 470 190C690 108 820 40 1040 96C1160 128 1240 80 1300 60" />
            <path d="M820 760C940 680 1080 740 1220 650" />
          </svg>
          <svg className="kernels drift-slow" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
            <g className="cluster a">
              <path d="M36 748c4-10 5-18 0-26c-5 8-4 16 0 26z" transform="rotate(-24 36 735)" />
              <path d="M92 724c4-10 5-18 0-26c-5 8-4 16 0 26z" transform="rotate(-8 92 711)" />
              <path d="M150 708c4-10 5-18 0-26c-5 8-4 16 0 26z" transform="rotate(8 150 695)" />
              <path d="M208 700c4-10 5-18 0-26c-5 8-4 16 0 26z" transform="rotate(18 208 687)" />
            </g>
            <g className="cluster b">
              <path d="M980 86c4-10 5-18 0-26c-5 8-4 16 0 26z" transform="rotate(20 980 73)" />
              <path d="M1036 70c4-10 5-18 0-26c-5 8-4 16 0 26z" transform="rotate(8 1036 57)" />
              <path d="M1092 62c4-10 5-18 0-26c-5 8-4 16 0 26z" transform="rotate(-6 1092 49)" />
              <path d="M1148 68c4-10 5-18 0-26c-5 8-4 16 0 26z" transform="rotate(-18 1148 55)" />
            </g>
          </svg>
          <span className="mote m1" />
          <span className="mote m2" />
          <span className="mote m3" />
          <span className="mote m4" />
          <span className="mote m5" />
          <span className="mote m6" />
        </div>
        <div className="w">
          <div className="hero-slides" aria-roledescription="carousel" aria-label="Featured Careyu Foods">
            {heroSlides.map((slide, slideIndex) => (
              <div
                key={slide.id}
                className={`hero-slide${slide.id === "relish" ? " is-relish" : ""}${slide.id === "pure" ? " is-long" : ""}${slide.id === "snack" ? " is-snack" : ""}${slideIndex === heroIndex ? " is-active" : ""}`}
                aria-hidden={slideIndex !== heroIndex}
              >
                {slide.id === "snack" ? (
                  <>
                    <div className="copy snack-copy">
                      <p className="snack-kicker">Freeze-dried corn snacks</p>
                      <h1>
                        <span className="hero-line">Snack Moments,</span>
                        <span className="hero-line hl in">Naturally Better.</span>
                      </h1>
                      <p className="lead">Crispy, flavourful corn snacks made with advanced freeze-drying technology.</p>
                      <ul className="snack-points">
                        {snackPoints.map((point) => (
                          <li key={point.name}>
                            <SnackGlyph kind={point.kind} />
                            <span>{point.name}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="stage snack-stage">
                      <svg className="snack-leaf is-a" viewBox="0 0 90 56" aria-hidden="true"><path d="M6 48C22 10 58 2 86 12 54 16 28 30 6 48Zm14-8c8-10 22-14 36-12" /></svg>
                      <svg className="snack-leaf is-b" viewBox="0 0 80 46" aria-hidden="true"><path d="M4 40C18 8 50 2 76 12 48 14 22 26 4 40Zm12-6c8-8 20-12 32-10" /></svg>
                      <Image src={kernelA} alt="" unoptimized sizes="72px" className="snack-kernel k1" />
                      <Image src={kernelD} alt="" unoptimized sizes="64px" className="snack-kernel k2" />
                      <Image src={kernelF} alt="" unoptimized sizes="72px" className="snack-kernel k3" />
                      <Image src={kernelC} alt="" unoptimized sizes="64px" className="snack-kernel k4" />
                      <div className="snack-plinth" />
                      <Image src={cornCob} alt="" unoptimized sizes="(max-width: 800px) 1px, 360px" className="snack-cob" />
                      <div className="snack-row">
                        {snackFlavours.map((flavour) => (
                          <div key={flavour.name} className="snack-pouch">
                            <div className="snack-pack-frame">
                              <Image
                                src={flavour.image}
                                alt={flavour.name}
                                fill
                                unoptimized
                                priority
                                sizes="(max-width: 800px) 24vw, 280px"
                                className="snack-pack"
                                style={{ objectFit: "contain", objectPosition: "center bottom" }}
                              />
                            </div>
                            <div className="snack-ingredient-slot">
                              <Image
                                src={flavour.ingredient}
                                alt={flavour.ingredientName}
                                unoptimized
                                priority
                                sizes="(max-width: 800px) 22vw, 160px"
                                className="snack-ingredient"
                                style={{ width: "100%", height: "100%", objectFit: "contain", objectPosition: "center top" }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : slide.id === "relish" ? (
                  <>
                    <div className="copy relish-copy">
                      <p className="snack-kicker">Freeze-dried snacks</p>
                      <h1>
                        <span className="hero-line">Relish</span>
                        <span className="hero-line hl in">on us.</span>
                      </h1>
                      <p className="lead">We bring premium, freeze-dried corn snacks that are naturally nutritious, light, and irresistibly tasty.</p>
                      <div className="actions">
                        <a className="btn mg" href="#cornista">Discover Our Products <span aria-hidden="true">→</span></a>
                        <a className="btn line mg" href="#about">Explore Our Story <span aria-hidden="true">→</span></a>
                      </div>
                    </div>
                    <div className="stage relish-stage">
                      <Image src={kernelA} alt="" unoptimized sizes="72px" className="relish-kernel r1" />
                      <Image src={kernelD} alt="" unoptimized sizes="64px" className="relish-kernel r2" />
                      <Image src={kernelF} alt="" unoptimized sizes="72px" className="relish-kernel r3" />
                      <Image src={kernelC} alt="" unoptimized sizes="56px" className="relish-kernel r4" />
                      <Image src={cornCob} alt="" unoptimized sizes="(max-width: 800px) 42vw, 320px" className="relish-cob" />
                      <div className="relish-packs">
                        {heroFlavours.map((flavour) => (
                          <img key={flavour.name} className={`relish-pack ${flavour.className}`} src={flavour.image.src} alt={flavour.name} width={flavour.image.width} height={flavour.image.height} />
                        ))}
                      </div>
                      <Image src={cornBowl} alt="" unoptimized sizes="(max-width: 800px) 34vw, 260px" className="relish-bowl" />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="copy">
                      <h1>{slide.title}</h1>
                      <p className="lead">{slide.lead}</p>
                      <div className="actions">
                        <a className="btn mg" href="#cornista">Discover Our Products</a>
                        <a className="btn d mg" href="#about">Explore Our Story</a>
                      </div>
                    </div>
                    <div className="stage" ref={slideIndex === heroIndex ? stageRef : undefined}>
                      <div className="halo a" />
                      <div className="halo b" />
                      <div className="cast" />
                      <div className="cast soft" />
                      <div className="product-group">
                        {heroFlavours.map((flavour) => (
                          <div key={`${slide.id}-${flavour.name}`} className={`flavour ${flavour.className}`}>
                            <div className="tilt">
                              <img src={flavour.image.src} alt={flavour.name} width={flavour.image.width} height={flavour.image.height} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
        <button type="button" className="hero-arrow is-prev" aria-label="Previous slide" onClick={() => showHero(heroIndex - 1, -1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" /></svg>
        </button>
        <button type="button" className="hero-arrow is-next" aria-label="Next slide" onClick={() => showHero(heroIndex + 1, 1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5" /></svg>
        </button>
        <div className="hero-dots" role="tablist" aria-label="Hero slides">
            {heroSlides.map((slide, slideIndex) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-label={slide.label}
                aria-selected={slideIndex === heroIndex}
                className={slideIndex === heroIndex ? "is-active" : ""}
                onClick={() => showHero(slideIndex, slideIndex >= heroIndex ? 1 : -1)}
              />
            ))}
          </div>
        <div className="mq" role="region" aria-label="Cold Storage, Import, Distribution, Retail" style={{ ["--mq-center" as string]: `${((RIBBON_TOP + RIBBON_THICK / 2) / RIBBON_HEIGHT) * 100}%` }}>
        <svg className="mq-ribbon" viewBox={`0 0 ${RIBBON_WIDTH} ${RIBBON_HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="mq-hero-blend" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#d3ae64" />
              <stop offset="42%" stopColor="#d8b66f" />
              <stop offset="100%" stopColor="#e2cd9a" />
            </linearGradient>
            <linearGradient id="mq-ribbon-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2a1c12" />
              <stop offset="48%" stopColor="#100d09" />
              <stop offset="100%" stopColor="#1b130e" />
            </linearGradient>
          </defs>
          <path className="mq-hero-fill" d={ribbonAbove} />
          <path className="mq-cream-fill" d={ribbonBelow} />
          <g className="mq-shape">
            <path d={ribbonFill} fill="url(#mq-ribbon-fill)" />
            <path className="mq-edge mq-edge-glow" d={ribbonTop.forward} />
            <path className="mq-edge" d={ribbonTop.forward} />
            <path className="mq-edge mq-edge-glow" d={ribbonBottom.forward} />
            <path className="mq-edge" d={ribbonBottom.forward} />
          </g>
        </svg>
        <div className="mq-viewport">
          <div className="mq-track" aria-hidden="true">
            <TickerSequence id="a" />
            <TickerSequence id="b" />
          </div>
        </div>
      </div>
      </header>

      <section id="brands">
        <div id="shop" />
        <CornistaShowcase />
        <TasteEditorial />
        <DairyShowcase />
        <FrozenShowcase />
      </section>

      <AboutPageView />

      <ContactPage />

      <SiteFooter />
    </>
  );
}
