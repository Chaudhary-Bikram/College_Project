import { Text } from "@react-email/components";
import * as React from "react";
import { EmailLayout, APP_LOGIN_URL, emailStyles } from "./EmailLayout";

type Props = { roomTitle: string; remarks?: string };

export default function ListingDeclinedEmail({ roomTitle, remarks }: Props) {
  return (
    <EmailLayout
      preview={`"${roomTitle}" needs a few changes`}
      heading="Your listing needs changes"
      badge={{ label: "Listing declined", color: "danger" }}
      ctaLabel="Edit your listing"
      ctaUrl={APP_LOGIN_URL}
    >
      <Text style={emailStyles.bodyText}>
        Your listing <strong>&quot;{roomTitle}&quot;</strong> was reviewed but couldn't be approved as
        submitted.
      </Text>
      {remarks && (
        <Text style={emailStyles.remarksBox}>
          <strong>Admin remarks:</strong> {remarks}
        </Text>
      )}
      <Text style={emailStyles.bodyText}>Please update the listing and resubmit for review.</Text>
    </EmailLayout>
  );
}
