"use client";

import { useRouter } from "next/navigation";
import DecisionButtons from "@/components/DecisionButtons";

export default function AdminIdentityActions({ userId }: { userId: string }) {
  const router = useRouter();

  const decide = async (decision: "VERIFIED" | "REJECTED") => {
    await fetch("/api/identity-verification", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, decision }),
    });
    router.refresh();
  };

  return (
    <DecisionButtons
      onApprove={() => decide("VERIFIED")}
      onDecline={() => decide("REJECTED")}
    />
  );
}
