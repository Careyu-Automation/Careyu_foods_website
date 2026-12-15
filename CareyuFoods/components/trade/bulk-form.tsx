"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { retailProducts } from "@/lib/catalog";

export function BulkForm() {
  const [lines, setLines] = useState(retailProducts().map((product) => ({ sku: product.variant.sku, qty: 0, name: product.name })));
  return (
    <form
      className="mt-4 grid gap-3"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const response = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "BULK_ORDER",
            name: form.get("company"),
            company: form.get("company"),
            phone: form.get("phone"),
            email: form.get("email") || "",
            city: form.get("city"),
            message: JSON.stringify(lines.filter((line) => line.qty > 0)),
            interest: "Bulk order",
          }),
        });
        if (!response.ok) toast.error("Could not send the bulk order.");
        else toast.success("Bulk order sent as a lead. Pricing comes back on the quote.");
      }}
    >
      {lines.map((line, index) => (
        <label key={line.sku} className="flex items-center justify-between gap-3 text-sm">
          <span className="min-w-0">{line.name}</span>
          <input
            className="field shrink-0"
            style={{ width: "6.5rem" }}
            type="number"
            min={0}
            value={line.qty}
            onChange={(event) => {
              const qty = Number(event.target.value);
              setLines((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, qty } : item)));
            }}
          />
        </label>
      ))}
      <input className="field" name="company" placeholder="Business name" required />
      <input className="field" name="phone" placeholder="Phone" required />
      <input className="field" name="email" placeholder="Email" />
      <input className="field" name="city" placeholder="City" required />
      <Button type="submit">Request quote</Button>
    </form>
  );
}
