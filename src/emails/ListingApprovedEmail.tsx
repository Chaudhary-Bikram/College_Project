import { Text } from "@react-email/components";
import * as React from "react";
import { EmailLayout, APP_LOGIN_URL, emailStyles } from "./EmailLayout";

type Props = { roomTitle: string };

export default function ListingApprovedEmail({ roomTitle }: Props) {
  return (
    <EmailLayout
      preview={`"${roomTitle}" is now live on GharSewa`}
      heading="Your listing is live! ✅"
      badge={{ label: "Listing approved", color: "success" }}
      ctaLabel="View your listings"
      ctaUrl={APP_LOGIN_URL}
    >
      <Text style={emailStyles.bodyText}>
        Great news — <strong>&quot;{roomTitle}&quot;</strong> has been reviewed and approved by our team. It's
        now visible to customers browsing GharSewa.
      </Text>
    </EmailLayout>
  );
}
