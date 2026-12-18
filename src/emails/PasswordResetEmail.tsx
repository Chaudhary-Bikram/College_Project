import { Text, Section } from "@react-email/components";
import * as React from "react";
import { EmailLayout, APP_LOGIN_URL, emailStyles } from "./EmailLayout";

type Props = { tempPassword: string };

export default function PasswordResetEmail({ tempPassword }: Props) {
  return (
    <EmailLayout
      preview="Your GharSewa password was reset"
      heading="Your password was reset"
      badge={{ label: "Security update", color: "warning" }}
      ctaLabel="Log in to GharSewa"
      ctaUrl={APP_LOGIN_URL}
    >
      <Text style={emailStyles.bodyText}>
        An administrator reset your password. Use this temporary password to log back in:
      </Text>
      <Section style={{ textAlign: "center", margin: "16px 0" }}>
        <Text
          style={{
            display: "inline-block",
            padding: "12px 24px",
            borderRadius: 8,
            backgroundColor: "#F1F5F9",
            fontFamily: "monospace",
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: "2px",
            margin: 0,
          }}
        >
          {tempPassword}
        </Text>
      </Section>
      <Text style={emailStyles.bodyText}>
        You'll be asked to set your own password immediately after logging in.
      </Text>
    </EmailLayout>
  );
}
