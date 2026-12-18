"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";

type NavItem = { href: string; label: string; icon: string; exact?: boolean };

const NAV_BY_ROLE: Record<string, NavItem[]> = {
  CUSTOMER: [
    { href: "/dashboard/customer", label: "Overview", icon: "📊", exact: true },
    { href: "/dashboard/customer/wishlist", label: "Wishlist", icon: "❤️" },
    { href: "/dashboard/verify-identity", label: "Verification", icon: "🪪" },
    { href: "/search", label: "Browse Room", icon: "🔍" },
    { href: "/dashboard/customer/bookings", label: "My Booking", icon: "📅" },
    { href: "/dashboard/profile", label: "Profile", icon: "👤" },
  ],
  OWNER: [
    { href: "/dashboard/owner", label: "Overview", icon: "📊", exact: true },
    { href: "/dashboard/owner/verify", label: "Verification", icon: "🪪" },
    { href: "/dashboard/owner/listings", label: "My Listing", icon: "🏠" },
    { href: "/dashboard/owner/bookings", label: "Booking Request", icon: "📅" },
    { href: "/dashboard/profile", label: "Profile", icon: "👤" },
  ],
  ADMIN: [
    { href: "/dashboard/admin", label: "Overview", icon: "📊", exact: true },
    { href: "/dashboard/admin/owner-verification", label: "Owner Verification", icon: "🪪" },
    { href: "/dashboard/admin/user-verification", label: "User Verification", icon: "🧾" },
    { href: "/dashboard/admin/room-approval", label: "Room Approval", icon: "✅" },
    { href: "/dashboard/admin/users", label: "Manage User", icon: "👥" },
    { href: "/dashboard/admin/complaints", label: "Complaint / Report", icon: "⚠️" },
    { href: "/dashboard/profile", label: "Profile", icon: "👤" },
  ],
};

export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = ((session?.user as any)?.role as string) ?? "CUSTOMER";
  const name = session?.user?.name ?? "Account";
  const items = NAV_BY_ROLE[role] ?? NAV_BY_ROLE.CUSTOMER;

  return (
    <div className="flex h-full flex-col bg-ink text-white">
      <Link href="/" className="flex items-center gap-2 px-5 py-5">
        <span className="font-display text-xl font-semibold text-white">GharSewa</span>
      </Link>

      <nav className="flex-1 space-y-1 px-3 overflow-y-auto">
        {items.map((item) => {
          const active = item.exact ? pathname === item.href : pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active ? "bg-primary text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span aria-hidden>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/30 text-sm font-semibold">
            {name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{name}</p>
            <p className="text-xs text-white/50">{role}</p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="mt-3 w-full rounded-lg bg-white/10 px-3 py-2 text-sm font-medium text-white hover:bg-white/20"
        >
          Log out
        </button>
      </div>
    </div>
  );
}
