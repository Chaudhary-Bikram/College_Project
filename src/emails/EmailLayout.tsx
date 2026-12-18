import {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Section,
  Text,
  Button,
  Hr,
  Link,
} from "@react-email/components";
import * as React from "react";

const APP_URL = process.env.NEXTAUTH_URL ?? "https://gharsewa.com";
export const APP_LOGIN_URL = `${APP_URL}/login`;
export const APP_SEARCH_URL = `${APP_URL}/search`;

export const BRAND_COLOR = "#0F766E";

type BadgeColor = "success" | "warning" | "danger" | "info";

const BADGE_COLORS: Record<BadgeColor, { bg: string; text: string }> = {
  success: { bg: "#D1FAE5", text: "#047857" },
  warning: { bg: "#FEF3C7", text: "#B45309" },
  danger: { bg: "#FEE2E2", text: "#B91C1C" },
  info: { bg: "#DBEAFE", text: "#1D4ED8" },
};

type Props = {
  preview?: string;
  heading: string;
  badge?: { label: string; color: BadgeColor };
  ctaLabel?: string;
  ctaUrl?: string;
  children: React.ReactNode;
};

export function EmailLayout({ preview, heading, badge, ctaLabel, ctaUrl, children }: Props) {
  return (
    <Html lang="en">
      <Head />
      {preview && <Preview>{preview}</Preview>}
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Section style={styles.headerBar}>
            <Text style={styles.logo}>GharSewa</Text>
          </Section>

          <Section style={styles.content}>
            {badge && (
              <Text style={{ ...styles.badge, ...BADGE_COLORS[badge.color] }}>{badge.label}</Text>
            )}
            <Text style={styles.heading}>{heading}</Text>
            {children}

            {ctaLabel && ctaUrl && (
              <Section style={{ marginTop: 28 }}>
                <Button href={ctaUrl} style={styles.button}>
                  {ctaLabel}
                </Button>
              </Section>
            )}
          </Section>

          <Hr style={styles.hr} />

          <Section style={styles.footer}>
            <Text style={styles.footerText}>
              GharSewa — Room Finder for the Kathmandu Valley
              <br />
              <Link href={APP_URL} style={styles.footerLink}>
                {APP_URL.replace(/^https?:\/\//, "")}
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

/** A prominent, letter-spaced code block used by every OTP email. */
export function OtpCodeBlock({ code }: { code: string }) {
  return (
    <>
      <Section style={{ textAlign: "center", margin: "20px 0" }}>
        <Text style={styles.otpCode}>{code}</Text>
      </Section>
      <Text style={styles.mutedText}>
        This code expires in 15 minutes. If you didn't request this, you can safely ignore this email.
      </Text>
    </>
  );
}

const styles: Record<string, React.CSSProperties> = {
  body: {
    backgroundColor: "#F8FAFC",
    fontFamily:
      "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif",
    padding: "32px 16px",
    margin: 0,
  },
  container: {
    maxWidth: 520,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    overflow: "hidden",
    border: "1px solid #E2E8F0",
    margin: "0 auto",
  },
  headerBar: {
    backgroundColor: BRAND_COLOR,
    padding: "24px 32px",
  },
  logo: {
    fontSize: 20,
    fontWeight: 700,
    color: "#ffffff",
    letterSpacing: "-0.02em",
    margin: 0,
  },
  content: {
    padding: "32px",
  },
  badge: {
    display: "inline-block",
    padding: "4px 12px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
    marginBottom: 16,
  },
  heading: {
    margin: "0 0 16px",
    fontSize: 20,
    lineHeight: 1.4,
    color: "#1E293B",
    fontWeight: 700,
  },
  button: {
    display: "inline-block",
    padding: "12px 28px",
    fontSize: 14,
    fontWeight: 600,
    color: "#ffffff",
    textDecoration: "none",
    borderRadius: 8,
    backgroundColor: BRAND_COLOR,
  },
  hr: {
    borderColor: "#E2E8F0",
    margin: 0,
  },
  footer: {
    padding: "20px 32px",
    backgroundColor: "#F8FAFC",
  },
  footerText: {
    margin: 0,
    fontSize: 12,
    color: "#94A3B8",
  },
  footerLink: {
    color: BRAND_COLOR,
    textDecoration: "none",
  },
  otpCode: {
    display: "inline-block",
    padding: "14px 28px",
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
    fontSize: 28,
    fontWeight: 700,
    letterSpacing: "10px",
    color: "#1E293B",
    margin: 0,
  },
  mutedText: {
    margin: 0,
    fontSize: 13,
    color: "#94A3B8",
  },
  bodyText: {
    margin: "0 0 12px",
    fontSize: 14,
    lineHeight: 1.7,
    color: "#475569",
  },
  remarksBox: {
    marginTop: 12,
    padding: "12px 16px",
    backgroundColor: "#FEF2F2",
    borderRadius: 8,
    border: "1px solid #FECACA",
    fontSize: 14,
    color: "#475569",
  },
};

export { styles as emailStyles };
