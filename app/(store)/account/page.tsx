import { auth, signOut } from "@/auth";

export const metadata = { title: "Account" };

export default async function AccountPage() {
  const session = await auth();
  return (
    <div>
      <h1 className="text-4xl font-extrabold">Hello {session?.user?.name ?? "there"}</h1>
      <p className="mt-2 text-sm text-foreground/70">{session?.user?.email} · {session?.user?.role}</p>
      <form className="mt-6" action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}>
        <button className="rounded-full bg-brand-ink px-4 py-2 text-sm font-bold text-brand-cream" type="submit">Sign out</button>
      </form>
    </div>
  );
}
