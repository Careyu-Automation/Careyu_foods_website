"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import careyuLogo from "../../img/careyu_food.png";
import { SocialLinks } from "@/components/social/social-links";
import { scrollToSection } from "@/lib/scroll-section";
import "./site-footer.css";

const columns = [
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/#about" },
      { label: "Our Story", href: "/#about" },
      { label: "Contact Us", href: "/#contact" },
    ],
  },
  {
    title: "Our Brands",
    links: [
      { label: "Cornista", href: "/#cornista" },
      { label: "Milky Mist", href: "/#milky-mist" },
      { label: "Al Hafa", href: "/#al-hafa" },
    ],
  },
  {
    title: "Quick Links",
    links: [
      { label: "Product Gallery", href: "/#brands" },
      { label: "Shop", href: "/#shop" },
    ],
  },
] as const;

function onSectionClick(event: MouseEvent<HTMLAnchorElement>, href: string) {
  if (window.location.pathname !== "/") return;
  const id = href.slice(href.indexOf("#") + 1);
  if (scrollToSection(id)) event.preventDefault();
}

export function SiteFooter() {
  const reduced = useReducedMotion();
  return (
    <footer className="site-footer">
      <motion.div
        className="site-footer-inner"
        initial={reduced ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <Link href="/" className="site-footer-logo" aria-label="Careyu Foods">
          <img src={careyuLogo.src} alt="Careyu Foods" />
        </Link>
        <div className="site-footer-grid">
          {columns.map((column) => (
            <div key={column.title}>
              <p className="site-footer-label">{column.title}</p>
              <ul>
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.href.includes("#") ? (
                      <a href={link.href} onClick={(event) => onSectionClick(event, link.href)}>{link.label}</a>
                    ) : (
                      <Link href={link.href}>{link.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="site-footer-label">Connect With Us</p>
            <SocialLinks variant="footer" />
          </div>
        </div>
      </motion.div>
      <div className="site-footer-bar">
        <p>Copyright © 2026 Careyu Foods. All Rights Reserved.</p>
        <p className="site-footer-legal">
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms &amp; Conditions</Link>
        </p>
      </div>
    </footer>
  );
}
