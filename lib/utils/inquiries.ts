import type { Inquiry, InquiryStatus } from "@/lib/types";

export const INQUIRY_STATUSES: InquiryStatus[] = ["new", "contacted", "booked", "closed"];

// Fired after an inquiry is updated so the sidebar count refreshes immediately.
export const INQUIRIES_CHANGED_EVENT = "inquiries:changed";

export function getInquirySource(inquiry: Inquiry): string {
  return (
    inquiry.utm_source ||
    (inquiry.gclid ? "Google Ads" : null) ||
    inquiry.source_page ||
    "Website"
  );
}

// Digits only, with country code. Numbers without one are assumed to be UAE.
export function toInternationalPhone(phone: string): string {
  const hasPlus = phone.trim().startsWith("+");
  let digits = phone.replace(/\D/g, "");

  if (!hasPlus) {
    if (digits.startsWith("00")) digits = digits.slice(2);
    else if (digits.startsWith("0")) digits = `971${digits.slice(1)}`;
    else if (/^5\d{8}$/.test(digits)) digits = `971${digits}`;
  }

  // "+971 (0)50 ..." and similar
  return digits.replace(/^9710/, "971");
}
