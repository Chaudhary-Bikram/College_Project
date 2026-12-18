import * as React from "react";
import { prisma } from "@/lib/prisma";
import { sendMail } from "@/lib/mailer";
import AccountCreatedEmail from "@/emails/AccountCreatedEmail";
import PasswordResetEmail from "@/emails/PasswordResetEmail";
import ListingApprovedEmail from "@/emails/ListingApprovedEmail";
import ListingDeclinedEmail from "@/emails/ListingDeclinedEmail";
import BookingRequestedEmail from "@/emails/BookingRequestedEmail";
import BookingApprovedEmail from "@/emails/BookingApprovedEmail";
import BookingRejectedEmail from "@/emails/BookingRejectedEmail";
import BookingCancelledEmail from "@/emails/BookingCancelledEmail";

type NotificationPayload = {
  title: string;
  message: string;
  /** React Email element for the outgoing email. Falls back to plain text when omitted. */
  react?: React.ReactElement;
};

/**
 * Creates a dashboard Notification row AND emails the user via Nodemailer using
 * a React Email template. Use this instead of writing to
 * prisma.notification directly so every event (booking, listing,
 * verification, etc.) reaches the user both ways.
 */
export async function notify(userId: string, payload: NotificationPayload) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });

  await prisma.notification.create({
    data: { userId, title: payload.title, message: payload.message },
  });

  if (user?.email) {
    await sendMail({
      to: user.email,
      subject: `GharSewa — ${payload.title}`,
      text: payload.message,
      react: payload.react,
    });
  }
}

// ---- Event-specific copy + React Email templates, kept together so
// wording and the emailed template always stay in sync. ----

export const notifications = {
  bookingRequested: (roomTitle: string): NotificationPayload => ({
    title: "New booking request",
    message: `You have a new booking request for "${roomTitle}". Log in to your dashboard to approve or reject it.`,
    react: React.createElement(BookingRequestedEmail, { roomTitle }),
  }),
  bookingApproved: (roomTitle: string): NotificationPayload => ({
    title: "Booking approved",
    message: `Your booking request for "${roomTitle}" was approved. You can now download the rental agreement from your dashboard.`,
    react: React.createElement(BookingApprovedEmail, { roomTitle }),
  }),
  bookingRejected: (roomTitle: string): NotificationPayload => ({
    title: "Booking rejected",
    message: `Your booking request for "${roomTitle}" was declined by the owner.`,
    react: React.createElement(BookingRejectedEmail, { roomTitle }),
  }),
  bookingCancelled: (roomTitle: string, byWhom: "customer" | "owner"): NotificationPayload => ({
    title: "Booking cancelled",
    message:
      byWhom === "customer"
        ? `The booking request for "${roomTitle}" was cancelled by the customer.`
        : `Your booking request for "${roomTitle}" was cancelled.`,
    react: React.createElement(BookingCancelledEmail, { roomTitle, byWhom }),
  }),
  listingApproved: (roomTitle: string): NotificationPayload => ({
    title: "Listing approved",
    message: `Your listing "${roomTitle}" has been approved and is now live on GharSewa.`,
    react: React.createElement(ListingApprovedEmail, { roomTitle }),
  }),
  listingRejected: (roomTitle: string, remarks?: string): NotificationPayload => ({
    title: "Listing declined",
    message: remarks
      ? `Your listing "${roomTitle}" was declined by the admin. Reason: ${remarks}`
      : `Your listing "${roomTitle}" was declined by the admin. Please review and resubmit with accurate details.`,
    react: React.createElement(ListingDeclinedEmail, { roomTitle, remarks }),
  }),
  ownerVerified: (): NotificationPayload => ({
    title: "You're verified!",
    message: "Your homeowner/hostelowner account has been verified. The verified badge now appears on your listings.",
  }),
  ownerVerificationRejected: (remarks?: string): NotificationPayload => ({
    title: "Verification declined",
    message: remarks
      ? `Your verification was declined. Reason: ${remarks}`
      : "Your verification documents were declined. Please re-submit clear, valid documents from your dashboard.",
  }),
  identityVerified: (): NotificationPayload => ({
    title: "Identity verified",
    message: "Your identity verification was approved. A verified badge now appears on your profile.",
  }),
  identityVerificationRejected: (): NotificationPayload => ({
    title: "Identity verification declined",
    message: "Your identity verification documents were declined. Please re-submit clear, valid documents.",
  }),
  accountCreated: (email: string, tempPassword: string): NotificationPayload => ({
    title: "Your GharSewa account was created",
    message: `An administrator created an account for you. Email: ${email} | Temporary password: ${tempPassword}. Please log in and change your password immediately.`,
    react: React.createElement(AccountCreatedEmail, { email, tempPassword }),
  }),
  passwordReset: (tempPassword: string): NotificationPayload => ({
    title: "Your password was reset",
    message: `An administrator reset your password. Temporary password: ${tempPassword}. Please log in and change it immediately from your profile.`,
    react: React.createElement(PasswordResetEmail, { tempPassword }),
  }),
};
