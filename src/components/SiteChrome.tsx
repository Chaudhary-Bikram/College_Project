"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const NO_CHROME_PREFIXES = ["/dashboard", "/login", "/register", "/verify-email", "/force-password-reset"];

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideChrome = NO_CHROME_PREFIXES.some((p) => pathname?.startsWith(p));

  if (hideChrome) {
    // Dashboard routes render their own header/footer (see
    // src/app/dashboard/layout.tsx). Auth pages (login/register/etc.)
    // render full-bleed with no public site nav or footer at all.
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
