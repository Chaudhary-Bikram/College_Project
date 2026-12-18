import { Text } from "@react-email/components";
import * as React from "react";
import { EmailLayout, OtpCodeBlock, emailStyles } from "./EmailLayout";

type Props = {
  heading: string;
  introText: string;
  code: string;
  preview?: string;
};

export default function OtpEmail({ heading, introText, code, preview }: Props) {
  return (
    <EmailLayout preview={preview ?? heading} heading={heading}>
      <Text style={emailStyles.bodyText}>{introText}</Text>
      <OtpCodeBlock code={code} />
    </EmailLayout>
  );
}
