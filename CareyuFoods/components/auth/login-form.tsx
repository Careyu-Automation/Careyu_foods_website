"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

function safeNext(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/account";
  return value;
}

export function LoginForm() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");

  return (
    <div className="mx-auto grid max-w-md gap-4 px-4 py-16">
      <h1 className="text-4xl font-extrabold">Sign in</h1>
      <form
        className="grid gap-3"
        onSubmit={async (event) => {
          event.preventDefault();
          const result = await signIn("credentials", { email, password, redirect: false });
          if (result?.error) toast.error("Those details did not match.");
          else window.location.href = next;
        }}
      >
        <input className="field" type="email" placeholder="Email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <input className="field" type="password" placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        <Button type="submit">Sign in</Button>
      </form>
      {process.env.NEXT_PUBLIC_GOOGLE === "1" && (
        <Button variant="outline" type="button" onClick={() => signIn("google", { callbackUrl: next })}>Continue with Google</Button>
      )}
      <form
        className="grid gap-3 border-t border-line pt-4"
        onSubmit={async (event) => {
          event.preventDefault();
          const result = await signIn("credentials", { phone, otp, redirect: false });
          if (result?.error) toast.error("That code did not work.");
          else window.location.href = next;
        }}
      >
        <p className="text-sm font-semibold">Phone code</p>
        <input className="field" placeholder="Phone" value={phone} onChange={(event) => setPhone(event.target.value)} />
        <Button
          type="button"
          variant="outline"
          onClick={async () => {
            const response = await fetch("/api/auth/otp", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ phone }),
            });
            const data = await response.json();
            if (!response.ok) toast.error(data.message ?? "Could not send a code.");
            else toast.success(data.devCode ? `Development code ${data.devCode}` : "Code sent on WhatsApp when a template is set.");
          }}
        >
          Send code
        </Button>
        <input className="field" placeholder="6-digit code" value={otp} onChange={(event) => setOtp(event.target.value)} />
        <Button type="submit" variant="ink">Sign in with code</Button>
      </form>
      <a className="text-sm underline" href="/register">Create an account</a>
    </div>
  );
}
