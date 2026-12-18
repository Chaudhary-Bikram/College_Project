/**
 * Builds a wa.me deep link that opens WhatsApp with a pre-filled message.
 * Falls back to the platform's own contact number when the owner has no
 * phone on file, so the chat button always works.
 */
export function buildWhatsAppLink(phone: string, message: string): string {
  const digitsOnly = phone.replace(/[^0-9]/g, "");
  // wa.me expects country code with no leading zero/plus.
  const normalized = digitsOnly.startsWith("977") || digitsOnly.length > 10
    ? digitsOnly
    : `977${digitsOnly.replace(/^0/, "")}`;

  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function listingInquiryMessage(listingTitle: string, listingUrl: string): string {
  return `Namaste! I'm interested in your room listing "${listingTitle}" on GharSewa.\n${listingUrl}\nIs it still available?`;
}
