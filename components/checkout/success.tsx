"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";
import Link from "next/link";
import { useReducedMotion } from "@/components/motion/chrome";
import { Button } from "@/components/ui/button";

export function Success({ order }: { order: string }) {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || !order) return;
    confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 }, colors: ["#F9C21E", "#A8141E", "#FFF9EE"] });
  }, [order, reduced]);
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <p className="type-label text-xs uppercase text-brand-red">Order received</p>
      <h1 className="mt-3 text-4xl sm:text-5xl">Thank you</h1>
      {order ? <p className="type-tech mt-3 text-lg">{order}</p> : null}
      <p className="mt-4 text-foreground/75">We email a confirmation when Resend is configured. Track it from your account after you sign in with the same email.</p>
      <Button asChild className="mt-6"><Link href="/account/orders">View orders</Link></Button>
    </div>
  );
}
