"use client";

import { useRouter } from "next/navigation";
import DecisionButtons from "@/components/DecisionButtons";

export default function AdminRoomActions({ roomId }: { roomId: string }) {
  const router = useRouter();

  const decide = async (isApproved: boolean, approvalRemarks?: string) => {
    await fetch(`/api/rooms/${roomId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isApproved, approvalRemarks: approvalRemarks ?? null }),
    });
    router.refresh();
  };

  return (
    <DecisionButtons
      requireRemarks
      onApprove={() => decide(true)}
      onDecline={(remarks) => decide(false, remarks)}
    />
  );
}
