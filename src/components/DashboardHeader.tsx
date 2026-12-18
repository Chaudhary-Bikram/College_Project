"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";

export default function DashboardHeader() {
  const { data: session } = useSession();
  const role = (session?.user as any)?.role as string | undefined;
  const name = session?.user?.name ?? "Account";
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const homeHref = role === "ADMIN" ? "/dashboard/admin" : role === "OWNER" ? "/dashboard/owner" : "/dashboard/customer";

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-6">
          <Link href="/" className="font-display text-xl font-semibold text-primary">
            GharSewa
          </Link>
          <Link href={homeHref} className="text-sm font-medium text-ink/70 hover:text-ink">
            Dashboard
          </Link>
          <Link href="/search" className="text-sm font-medium text-ink/70 hover:text-ink">
            Browse Rooms
          </Link>
        </div>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-ink hover:bg-slate-100"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
              {name.charAt(0).toUpperCase()}
            </span>
            {name}
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-48 rounded-md border border-slate-200 bg-white py-1 shadow-lg">
              <Link
                href="/dashboard/profile"
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-sm text-ink hover:bg-slate-50"
              >
                View Profile
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-slate-50"
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
