"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import caramelFront from "../../img/pouch-front/caramel-butter-17g-front.png";
import wasabiFront from "../../img/pouch-front/wasabi-11g-front.png";
import whiteChocolateFront from "../../img/pouch-front/white-chocolate-17g-front.png";
import sourCreamFront from "../../img/pouch-front/sour-cream-onion-11g-front.png";
import { siteConfig } from "@/lib/siteConfig";
import { AboutPageView } from "@/components/about/about-page";
import { CornistaShowcase } from "./cornista-showcase";
import "./relish.css";

const heroFlavours = [
  { image: caramelFront, name: "Cornista Caramel Butter, 17 g", className: "f1" },
  { image: wasabiFront, name: "Cornista Wasabi, 11 g", className: "f2" },
  { image: whiteChocolateFront, name: "Cornista White Chocolate, 17 g", className: "f3" },
  { image: sourCreamFront, name: "Cornista Sour Cream & Onion, 11 g", className: "f4" },
];

const businessMap: Record<string, string> = {
  Supermarket: "SUPERMARKET",
  "Kirana store": "KIRANA",
  "Café / bakery": "CAFE_BAKERY",
  HoReCa: "HORECA",
};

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
  const [note, setNote] = useState("");
  const [reduced, setReduced] = useState(false);
  const [navOpen, setNavOpen] = useState(false);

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
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      nav?.classList.toggle("hide", y > last && y > 120);
      last = y;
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
            <img src="/images/careyu-foods-logo.png" alt="Careyu Foods" />
          </Link>
          <div className="links">
            <a href="#about" onClick={() => setNavOpen(false)}>About</a>
            <a href="#brands" onClick={() => setNavOpen(false)}>Our Brands</a>
            <a href="#supply" onClick={() => setNavOpen(false)}>Who We Supply</a>
            <Link href="/shop" onClick={() => setNavOpen(false)}>Shop</Link>
          </div>
          <div className="nav-end">
            <a className="btn nav-cta" href="#stock" onClick={() => setNavOpen(false)}>
              <span className="wide">Become a Stockist</span>
              <span className="short">Stockist</span>
            </a>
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

      <header className="hero" data-bg="cream">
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
          <div className="copy">
            <h1>
              <span className="wd"><span>Relish</span></span>{" "}
              <span className="wd"><span className="hl">on us.</span></span>
            </h1>
            <motion.p
              className="lead"
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
            >
              We bring premium foods from across the globe to India’s shelves, making world-class flavours accessible to everyone.
            </motion.p>
            <motion.div
              className="actions"
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <motion.div whileHover={reduced ? undefined : { y: -3 }} transition={{ duration: 0.25 }}>
                <Link className="btn mg" href="/shop">Discover Our Products</Link>
              </motion.div>
              <motion.div whileHover={reduced ? undefined : { y: -3 }} transition={{ duration: 0.25 }}>
                <Link className="btn d mg" href="#about">Explore Our Story</Link>
              </motion.div>
            </motion.div>
          </div>
          <div className="stage" id="st" ref={stageRef}>
            <div className="halo a" />
            <div className="halo b" />
            <div className="cast" />
            <div className="cast soft" />
            {heroFlavours.map((flavour, index) => (
              <motion.div
                key={flavour.name}
                className={`flavour ${flavour.className}`}
                initial={reduced ? false : { opacity: 0, y: 28 }}
                animate={reduced ? { opacity: 1, y: 0 } : { opacity: 1, y: [0, -10, 0] }}
                transition={
                  reduced
                    ? { duration: 0.4 }
                    : {
                        opacity: { duration: 0.8, delay: 0.12 + index * 0.08 },
                        y: { duration: 5.2 + index * 0.35, repeat: Infinity, ease: "easeInOut", delay: 0.8 + index * 0.15 },
                      }
                }
              >
                <div className="tilt">
                  <img src={flavour.image.src} alt={flavour.name} width={flavour.image.width} height={flavour.image.height} />
                </div>
              </motion.div>
            ))}
          </div>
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

      <AboutPageView />

      <section id="brands">
        <CornistaShowcase />
        <div className="w">
          <div className="brand-stack">
          <div className="panel mm rv" data-bg="blue">
            <div className="eb">Authorised distributor · Madurai district</div>
            <h3 style={{ fontSize: 40 }}>Fresh dairy, <span className="hl">delivered cold.</span></h3>
            <p style={{ marginTop: 10, fontSize: 14, maxWidth: 520 }}>From our own cold store in Madurai, we supply the Milky Mist range to supermarkets, kirana stores, bakeries and HoReCa across the district.</p>
            <div className="grid4">
              {[
                ["Paneer & khova", "Fresh, high-protein"],
                ["Butter", "Table, cooking, tubs"],
                ["Cheese", "Slices, cubes, spreads"],
                ["Curd", "Pouch, set, probiotic"],
                ["Yogurt", "Fruit, Greek, Skyr"],
                ["Pizza cheese", "Mozzarella, cheddar"],
                ["Desserts", "Shrikhand, Mishti Doi"],
                ["Milk & drinks", "Milk, lassi, buttermilk"],
              ].map(([title, copy], index) => (
                <div className="card rv" style={{ ["--i" as string]: index }} key={title}><b>{title}</b>{copy}</div>
              ))}
            </div>
            <span className="chip">Fresh · chilled</span><span className="chip">Frozen</span><span className="chip">Ambient</span>
            <p style={{ marginTop: 16 }}><a className="btn d mg" href="#stock">Ask for the Milky Mist price list</a></p>
          </div>

          <div className="panel hf rv" data-bg="lilac">
            <div className="eb">Super stockist · Madurai &amp; South Tamil Nadu</div>
            <h3 style={{ fontSize: 40 }}>Open. Fry. <span className="hl">Enjoy.</span></h3>
            <p style={{ marginTop: 10, fontSize: 14, maxWidth: 520 }}>Ready-to-fry frozen snacks from Hafa Frozen Foods, Chennai. Made since 2007, ISO 22000:2018, HACCP and Halal certified.</p>
            <div className="lists">
              <div className="card"><b>Veg</b><br />Samosas · Spring rolls · Cutlets &amp; patties · Cheese corn nuggets · Momos · Tortilla wrap</div>
              <div className="card"><b>Non-veg</b><br />Chicken nuggets · Fingers · Pops · Samosa &amp; roll · Murtabak · Fish fingers · Mutton samosa</div>
            </div>
            <p style={{ marginTop: 16 }}><a className="btn d mg" href="#stock">Ask for the Al Hafa price list</a></p>
          </div>
          </div>

          <div className="soon rv" data-bg="cream">
            <div className="eb" style={{ color: "#f9c21e" }}>Coming soon</div>
            <h3>More Thai brands are on the way.</h3>
            <p style={{ marginTop: 8, fontSize: 14 }}>Manufacturers looking for an Indian import partner, talk to us.</p>
          </div>
        </div>
      </section>

      <section id="supply">
        <div className="w">
          <div className="eb rv">Who we supply</div>
          <h2 className="rv">From the corner shop to <span className="hl">the chain store.</span></h2>
          <div className="sup">
            {[
              ["🏬", "Supermarkets", "Modern trade and chain stores"],
              ["🏪", "Kirana stores", "Neighbourhood general stores"],
              ["☕", "Cafés & bakeries", "Counter snacks and add-ons"],
              ["🍽️", "HoReCa", "Hotels, restaurants, caterers"],
            ].map(([icon, title, copy], index) => (
              <div className="card rv" style={{ ["--i" as string]: index }} key={title}>
                <span>{icon}</span><b>{title}</b><p style={{ fontSize: 12 }}>{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="stock" className="cta">
        <div className="w">
          <div className="eb" style={{ color: "#a8141e" }}>Become a stockist</div>
          <h2>Let’s fill <span className="hl">your shelves.</span></h2>
          <div className="two">
            <div>
              <p style={{ margin: "10px 0 20px" }}>Tell us about your store or business and our team will call you back with prices and delivery details.</p>
              <div className="card" style={{ marginBottom: 10 }}><b>Chennai (HQ)</b><br />{siteConfig.address.street}, Chennai {siteConfig.address.pincode} · {siteConfig.phone}</div>
              <div className="card" style={{ marginBottom: 10 }}><b>Madurai</b><br />[STREET ADDRESS], Madurai [PINCODE] · {siteConfig.phone}</div>
              <div className="card"><b>Email</b><br />{siteConfig.email}</div>
            </div>
            <form
              onSubmit={async (event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                const kind = String(form.get("business") || "Supermarket");
                const response = await fetch("/api/leads", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    type: "STOCKIST",
                    name: form.get("name"),
                    phone: form.get("phone"),
                    businessType: businessMap[kind] ?? "OTHER",
                    city: form.get("city"),
                    interest: form.get("message"),
                    message: form.get("message"),
                  }),
                });
                if (response.ok) {
                  setNote("Thanks! Our team will call you back.");
                  event.currentTarget.reset();
                } else {
                  const data = await response.json().catch(() => ({}));
                  setNote(data.message ?? "Could not send that yet. Start the database, then try again.");
                }
              }}
            >
              <h3 style={{ fontSize: 22 }}>Send us an enquiry</h3>
              <input name="name" placeholder="Your name" required />
              <input name="phone" placeholder="Phone / WhatsApp" required />
              <select name="business" aria-label="Business type">
                <option>Supermarket</option>
                <option>Kirana store</option>
                <option>Café / bakery</option>
                <option>HoReCa</option>
              </select>
              <input name="city" placeholder="City" />
              <textarea name="message" rows={3} placeholder="For example: Cornista for 3 stores, Milky Mist supply in Madurai" />
              <button className="btn" type="submit">Send enquiry</button>
              {note && <small style={{ color: note.startsWith("Thanks") ? "#2a7a3a" : "#a8141e" }}>{note}</small>}
              <small>We’ll only use your details to reply to this enquiry.</small>
            </form>
          </div>
        </div>
      </section>

      <footer>
        <div className="w">
          <span>© 2026 CAREYU FOODS · FSSAI Lic. {siteConfig.fssai} · GSTIN {siteConfig.gstin}</span>
          <span>Brand names belong to their respective owners.</span>
        </div>
      </footer>
    </>
  );
}
