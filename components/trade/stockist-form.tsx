"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const types = [
  ["SUPERMARKET", "Supermarket"],
  ["KIRANA", "Kirana"],
  ["CAFE_BAKERY", "Café / bakery"],
  ["HORECA", "HoReCa"],
  ["DISTRIBUTOR", "Distributor"],
  ["OTHER", "Other"],
] as const;

export function StockistForm({
  interestDefault = "Cornista, Milky Mist, Al Hafa",
  type = "STOCKIST",
}: {
  interestDefault?: string;
  type?: string;
}) {
  const [pending, setPending] = useState(false);
  return (
    <form
      className="grid gap-3"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        const form = new FormData(event.currentTarget);
        const response = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: form.get("type") || type,
            name: form.get("name"),
            phone: form.get("phone"),
            email: form.get("email") || "",
            businessType: form.get("businessType"),
            city: form.get("city"),
            interest: form.get("interest"),
            company: form.get("company"),
            website: form.get("website"),
          }),
        });
        setPending(false);
        const data = await response.json();
        if (!response.ok) toast.error(data.message ?? "Could not save the enquiry.");
        else {
          toast.success("Enquiry saved.");
          event.currentTarget.reset();
        }
      }}
    >
      <input className="hidden" name="website" tabIndex={-1} autoComplete="off" />
      <input className="field" name="name" placeholder="Name" required />
      <input className="field" name="phone" placeholder="Phone / WhatsApp" required />
      <input className="field" name="email" type="email" placeholder="Email (optional)" />
      <input className="field" name="company" placeholder="Business name" />
      <select className="field" name="businessType" defaultValue="KIRANA" aria-label="Business type">
        {types.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      <input className="field" name="city" placeholder="City" required />
      <textarea className="field" name="interest" defaultValue={interestDefault} required />
      <Button type="submit" disabled={pending}>Send enquiry</Button>
    </form>
  );
}
