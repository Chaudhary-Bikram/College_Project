import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import DashboardShell from "@/components/DashboardShell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  // Admin-created accounts (or password resets) must set a new password
  // before using any other dashboard page.
  if (session?.user && (session.user as any).mustResetPassword) {
    redirect("/force-password-reset");
  }

  return <DashboardShell>{children}</DashboardShell>;
}
