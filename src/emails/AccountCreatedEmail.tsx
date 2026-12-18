import { Text, Section, Row, Column } from "@react-email/components";
import * as React from "react";
import { EmailLayout, APP_LOGIN_URL, emailStyles } from "./EmailLayout";

type Props = { email: string; tempPassword: string };

export default function AccountCreatedEmail({ email, tempPassword }: Props) {
  return (
    <EmailLayout
      preview="Your GharSewa account is ready"
      heading="Welcome to GharSewa 🎉"
      badge={{ label: "Account created", color: "info" }}
      ctaLabel="Log in to GharSewa"
      ctaUrl={APP_LOGIN_URL}
    >
      <Text style={emailStyles.bodyText}>
        An administrator created a GharSewa account for you. Here are your sign-in details:
      </Text>
      <Section style={{ margin: "16px 0" }}>
        <Row style={{ borderBottom: "1px solid #E2E8F0" }}>
          <Column style={{ padding: "8px 0", fontSize: 13, color: "#94A3B8" }}>Email</Column>
          <Column style={{ padding: "8px 0", fontSize: 14, fontWeight: 600, textAlign: "right" }}>{email}</Column>
        </Row>
        <Row>
          <Column style={{ padding: "8px 0", fontSize: 13, color: "#94A3B8" }}>Temporary password</Column>
          <Column style={{ padding: "8px 0", fontSize: 14, fontWeight: 600, textAlign: "right", fontFamily: "monospace" }}>
            {tempPassword}
          </Column>
        </Row>
      </Section>
      <Text style={emailStyles.bodyText}>
        You'll be asked to set your own password the first time you log in.
      </Text>
    </EmailLayout>
  );
}
