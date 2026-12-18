import { Text } from "@react-email/components";
import * as React from "react";
import { EmailLayout, APP_LOGIN_URL, emailStyles } from "./EmailLayout";

type Props = { roomTitle: string };

export default function BookingApprovedEmail({ roomTitle }: Props) {
  return (
    <EmailLayout
      preview={`Your booking for "${roomTitle}" was approved`}
      heading="Booking approved 🎉"
      badge={{ label: "Approved", color: "success" }}
      ctaLabel="Download agreement"
      ctaUrl={APP_LOGIN_URL}
    >
      <Text style={emailStyles.bodyText}>
        Your booking request for <strong>&quot;{roomTitle}&quot;</strong> was approved by the owner. You can
        now download your rental agreement from your dashboard.
      </Text>
    </EmailLayout>
  );
}
