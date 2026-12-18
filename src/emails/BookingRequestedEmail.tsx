import { Text } from "@react-email/components";
import * as React from "react";
import { EmailLayout, APP_LOGIN_URL, emailStyles } from "./EmailLayout";

type Props = { roomTitle: string };

export default function BookingRequestedEmail({ roomTitle }: Props) {
  return (
    <EmailLayout
      preview={`New booking request for "${roomTitle}"`}
      heading="You have a new booking request 📩"
      badge={{ label: "Action needed", color: "info" }}
      ctaLabel="Review booking request"
      ctaUrl={APP_LOGIN_URL}
    >
      <Text style={emailStyles.bodyText}>
        A customer requested to book <strong>&quot;{roomTitle}&quot;</strong>. Log in to review the request
        and approve or decline it.
      </Text>
    </EmailLayout>
  );
}
