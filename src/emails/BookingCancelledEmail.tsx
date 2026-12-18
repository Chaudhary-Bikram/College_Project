import { Text } from "@react-email/components";
import * as React from "react";
import { EmailLayout, APP_LOGIN_URL, emailStyles } from "./EmailLayout";

type Props = { roomTitle: string; byWhom: "customer" | "owner" };

export default function BookingCancelledEmail({ roomTitle, byWhom }: Props) {
  return (
    <EmailLayout
      preview={`Booking for "${roomTitle}" was cancelled`}
      heading="Booking cancelled"
      badge={{ label: "Cancelled", color: "warning" }}
      ctaLabel="Open dashboard"
      ctaUrl={APP_LOGIN_URL}
    >
      <Text style={emailStyles.bodyText}>
        {byWhom === "customer" ? (
          <>
            The booking request for <strong>&quot;{roomTitle}&quot;</strong> was cancelled by the customer.
          </>
        ) : (
          <>
            Your booking request for <strong>&quot;{roomTitle}&quot;</strong> was cancelled.
          </>
        )}
      </Text>
    </EmailLayout>
  );
}
