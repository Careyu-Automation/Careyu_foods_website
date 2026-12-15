"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form
      className="mx-auto grid max-w-md gap-3 px-4 py-16"
      onSubmit={async (event) => {
        event.preventDefault();
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await response.json();
        if (!response.ok) toast.error(data.message ?? "Could not create the account.");
        else window.location.href = "/login";
      }}
    >
      <h1 className="text-4xl font-extrabold">Create an account</h1>
      <input className="field" placeholder="Name" value={name} onChange={(event) => setName(event.target.value)} required />
      <input className="field" type="email" placeholder="Email" value={email} onChange={(event) => setEmail(event.target.value)} required />
      <input className="field" type="password" placeholder="Password, 8+ characters" value={password} onChange={(event) => setPassword(event.target.value)} required />
      <Button type="submit">Create account</Button>
    </form>
  );
}
