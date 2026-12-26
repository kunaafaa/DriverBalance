import type { Inquiry, InquiryStatus } from "@/lib/types";

export const INQUIRY_STATUSES: InquiryStatus[] = ["new", "contacted", "booked", "closed"];

// Fired after an inquiry is updated so the sidebar count refreshes immediately.
export const INQUIRIES_CHANGED_EVENT = "inquiries:changed";

// Display names only. The stored values are never changed.
const SOURCE_NAMES = new Map([
  ["ig", "Instagram"],
  ["instagram", "Instagram"],
  ["fb", "Facebook"],
  ["facebook", "Facebook"],
  ["google", "Google"],
  ["tiktok", "TikTok"],
  ["wa", "WhatsApp"],
  ["whatsapp", "WhatsApp"],
  ["snapchat", "Snapchat"],
  ["yt", "YouTube"],
  ["youtube", "YouTube"],
]);

const MEDIUM_NAMES = new Map([
  ["social", "Social media"],
  ["cpc", "Paid ad"],
  ["paid", "Paid ad"],
]);

const PAGE_NAMES = new Map([
  ["", "Home page"],
  ["contact", "Contact page"],
]);

function displayName(value: string, names: Map<string, string>): string {
  const text = value.trim();
  return names.get(text.toLowerCase()) ?? text.charAt(0).toUpperCase() + text.slice(1);
}

export function getMediumName(medium: string | null): string | null {
  return medium && displayName(medium, MEDIUM_NAMES);
}

export function getPageName(page: string | null): string | null {
  return page && displayName(page.trim().replace(/^\/+|\/+$/g, ""), PAGE_NAMES);
}

export function getInquirySource(inquiry: Inquiry): string {
  if (inquiry.utm_source) return displayName(inquiry.utm_source, SOURCE_NAMES);
  if (inquiry.gclid) return "Google";
  return getPageName(inquiry.source_page) || "Website";
}

// Stored codes whose display name contains the term, so "Instagram" also finds "ig".
export function getSourceCodesMatching(term: string): string[] {
  const text = term.toLowerCase();
  if (text.length < 3) return [];
  return [...SOURCE_NAMES].filter(([, name]) => name.toLowerCase().includes(text)).map(([code]) => code);
}

export function getInitials(name: string): string {
  const words = name.match(/[\p{L}\p{N}]+/gu) ?? [];
  return words.slice(0, 2).map((word) => Array.from(word)[0].toUpperCase()).join("") || "?";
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
