import { Text } from "@react-email/components";
import * as React from "react";
import { EmailLayout, APP_SEARCH_URL, emailStyles } from "./EmailLayout";

type Props = { roomTitle: string };

export default function BookingRejectedEmail({ roomTitle }: Props) {
  return (
    <EmailLayout
      preview={`Update on your booking for "${roomTitle}"`}
      heading="Booking request declined"
      badge={{ label: "Declined", color: "danger" }}
      ctaLabel="Browse more rooms"
      ctaUrl={APP_SEARCH_URL}
    >
      <Text style={emailStyles.bodyText}>
        Your booking request for <strong>&quot;{roomTitle}&quot;</strong> was declined by the owner. Don't
        worry — there are plenty of other rooms to browse.
      </Text>
    </EmailLayout>
  );
}
