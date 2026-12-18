"use client";

import { useRouter } from "next/navigation";
import DecisionButtons from "@/components/DecisionButtons";

export default function AdminOwnerActions({ ownerId }: { ownerId: string }) {
  const router = useRouter();

  const decide = async (decision: "VERIFIED" | "REJECTED", remarks?: string) => {
    await fetch("/api/owners/verify", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ownerId, decision, remarks }),
    });
    router.refresh();
  };

  return (
    <DecisionButtons
      requireRemarks
      onApprove={() => decide("VERIFIED")}
      onDecline={(remarks) => decide("REJECTED", remarks)}
    />
  );
}
