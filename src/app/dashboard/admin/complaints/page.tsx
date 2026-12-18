import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ComplaintActions from "@/components/ComplaintActions";

export default async function ComplaintsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "ADMIN") redirect("/login");

  const complaints = await prisma.complaint.findMany({
    include: { user: { select: { fullName: true, email: true } }, room: { select: { title: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const statusColors: Record<string, string> = {
    OPEN: "bg-amber-100 text-amber-700",
    UNDER_REVIEW: "bg-blue-100 text-blue-700",
    RESOLVED: "bg-emerald-100 text-emerald-700",
    DISMISSED: "bg-slate-100 text-slate-600",
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">Complaint / Report</h1>
      <p className="mt-1 text-sm text-ink/60">Recent complaints and reports filed by customers.</p>

      {complaints.length === 0 ? (
        <p className="mt-6 text-sm text-ink/60">No complaints have been filed yet.</p>
      ) : (
        <div className="mt-6 space-y-3">
          {complaints.map((c) => (
            <div key={c.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{c.reason.replace(/_/g, " ")}</p>
                    <span className={`rounded-full px-2 py-0.5 text-xs ${statusColors[c.status]}`}>{c.status}</span>
                  </div>
                  <p className="mt-1 text-sm text-ink/70">{c.details}</p>
                  <p className="mt-1 text-xs text-ink/50">
                    Filed by {c.user.fullName} ({c.user.email}){c.room ? ` · Re: "${c.room.title}"` : ""}
                  </p>
                </div>
                {(c.status === "OPEN" || c.status === "UNDER_REVIEW") && <ComplaintActions complaintId={c.id} />}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
