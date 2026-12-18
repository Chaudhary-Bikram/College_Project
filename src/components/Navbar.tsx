"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
  const { data: session } = useSession();
  const role = (session?.user as any)?.role as string | undefined;

  const dashboardHref =
    role === "ADMIN" ? "/dashboard/admin" : role === "OWNER" ? "/dashboard/owner" : "/dashboard/customer";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-display text-xl font-semibold text-primary">
          GharSewa
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-ink/80 md:flex">
          <Link href="/search">Search Rooms</Link>
          <Link href="/#categories">Categories</Link>
          <Link href="/#how-it-works">How it works</Link>
        </nav>

        <div className="flex items-center gap-3">
          {session ? (
            <>
              <Link
                href={dashboardHref}
                className="rounded-md px-3 py-2 text-sm font-medium text-ink hover:bg-slate-100"
              >
                Dashboard
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="rounded-md bg-slate-100 px-3 py-2 text-sm font-medium text-ink hover:bg-slate-200"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-md px-3 py-2 text-sm font-medium text-ink hover:bg-slate-100">
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
