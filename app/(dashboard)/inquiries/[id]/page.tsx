"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { CheckCircle2, ChevronLeft, Inbox, Loader2, MessageCircle, Phone, XCircle } from "lucide-react";
import InquiryStatusBadge from "@/components/inquiries/InquiryStatusBadge";
import type { Inquiry, InquiryStatus } from "@/lib/types";
import { formatDateTime } from "@/lib/utils/formatting";
import {
  INQUIRIES_CHANGED_EVENT,
  INQUIRY_STATUSES,
  getInquirySource,
  toInternationalPhone,
} from "@/lib/utils/inquiries";

const CARD = "bg-[#0D0D0D] p-5 md:p-8 rounded-3xl border border-[#1A1A1A]";
const LABEL = "text-[10px] font-bold text-gray-400 uppercase tracking-widest";

function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="min-w-0">
      <p className={LABEL}>{label}</p>
      <p className="mt-1 font-bold text-white break-words">{value || "—"}</p>
    </div>
  );
}

export default function InquiryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [inquiry, setInquiry] = useState<Inquiry | null>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<InquiryStatus>("new");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<"saved" | "failed" | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await axios.get<Inquiry>(`/api/inquiries/${id}`);
        setInquiry(data);
        setStatus(data.status);
        setNotes(data.notes ?? "");
      } catch (error) {
        console.error("Failed to fetch inquiry", error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[60vh]">
      <div className="w-12 h-12 border-4 border-[#A855F7] border-t-transparent rounded-full animate-spin" />
      <p className="mt-4 text-gray-500 font-bold">Loading inquiry...</p>
    </div>
  );

  if (!inquiry) return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center">
      <Inbox className="w-10 h-10 text-red-500 mb-4" />
      <h1 className="text-xl font-bold text-white mb-2">Inquiry not available</h1>
      <p className="text-gray-400">It could not be found or loaded.</p>
      <Link
        href="/inquiries"
        className="mt-6 px-6 py-2 bg-[#A855F7] text-white rounded-xl font-bold hover:bg-[#9333EA] transition-all"
      >
        Back to Inquiries
      </Link>
    </div>
  );

  const statusChanged = status !== inquiry.status;
  const notesChanged = notes !== (inquiry.notes ?? "");
  const dirty = statusChanged || notesChanged;
  const phone = toInternationalPhone(inquiry.phone);

  const handleSave = async () => {
    setSaving(true);
    setResult(null);
    try {
      // Send only what changed so a colleague's edit to the other field survives
      const { data } = await axios.patch<Inquiry>(`/api/inquiries/${id}`, {
        ...(statusChanged && { status }),
        ...(notesChanged && { notes: notes || null }),
      });
      setInquiry(data);
      setStatus(data.status);
      setNotes(data.notes ?? "");
      setResult("saved");
      window.dispatchEvent(new Event(INQUIRIES_CHANGED_EVENT));
    } catch (error) {
      console.error("Failed to update inquiry", error);
      setResult("failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="min-w-0">
          <Link
            href="/inquiries"
            className="inline-flex items-center text-gray-400 hover:text-white font-bold text-sm mb-4 transition-all"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Inquiries
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white min-w-0 break-words">{inquiry.name}</h1>
            <InquiryStatusBadge status={inquiry.status} />
          </div>
          <p className="text-gray-500 font-medium text-sm mt-2">
            Received {formatDateTime(inquiry.created_at ?? "")}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 flex-shrink-0">
          <a
            href={`tel:+${phone}`}
            className="inline-flex items-center justify-center px-5 py-3 bg-[#A855F7] text-white font-bold rounded-2xl hover:bg-[#9333EA] transition-all"
          >
            <Phone className="w-5 h-5 mr-2" />
            Call
          </a>
          <a
            href={`https://wa.me/${phone}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center px-5 py-3 bg-green-700 text-white font-bold rounded-2xl hover:bg-green-800 transition-all"
          >
            <MessageCircle className="w-5 h-5 mr-2" />
            WhatsApp
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-2 space-y-6 min-w-0">
          <section className={CARD}>
            <h2 className="text-lg font-black text-white mb-4 tracking-tight">Message</h2>
            <p className="text-gray-300 whitespace-pre-wrap break-words leading-relaxed">
              {inquiry.details || "No message was included."}
            </p>
          </section>

          <section className={CARD}>
            <h2 className="text-lg font-black text-white mb-6 tracking-tight">Follow-up</h2>
            <p id="status-label" className={LABEL}>Status</p>
            <div role="group" aria-labelledby="status-label" className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
              {INQUIRY_STATUSES.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={status === option}
                  disabled={saving}
                  onClick={() => { setStatus(option); setResult(null); }}
                  className={`px-3 py-3 rounded-xl border text-sm font-bold capitalize transition-all ${
                    status === option
                      ? "bg-[#A855F7] border-[#A855F7] text-white"
                      : "bg-[#111111] border-[#1A1A1A] text-gray-400 hover:text-white hover:border-purple-900"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>

            <label htmlFor="notes" className={`${LABEL} block mt-6`}>Notes</label>
            <textarea
              id="notes"
              rows={5}
              maxLength={5000}
              value={notes}
              disabled={saving}
              onChange={(e) => { setNotes(e.target.value); setResult(null); }}
              placeholder="Add internal notes about this inquiry..."
              className="mt-2 w-full px-4 py-3 bg-[#111111] text-white rounded-xl border border-[#1A1A1A] focus:border-purple-900 transition-all outline-none font-medium text-sm"
            />

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <button
                onClick={handleSave}
                disabled={!dirty || saving}
                className="inline-flex items-center px-6 py-3 bg-[#A855F7] text-white font-bold rounded-2xl hover:bg-[#9333EA] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Save Changes
              </button>
              <p role="status" className={`text-sm font-bold ${result === "failed" ? "text-red-400" : "text-green-500"}`}>
                {result === "saved" && "Changes saved"}
                {result === "failed" && "Could not save. Please try again."}
              </p>
            </div>
          </section>
        </div>

        <div className="space-y-6 min-w-0">
          <section
            className={`p-5 md:p-6 rounded-3xl border flex items-start gap-4 ${
              inquiry.marketing_consent
                ? "bg-green-500/10 border-green-500/30"
                : "bg-red-500/10 border-red-500/30"
            }`}
          >
            {inquiry.marketing_consent ? (
              <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0" />
            ) : (
              <XCircle className="w-6 h-6 text-red-400 flex-shrink-0" />
            )}
            <div>
              <h2 className={LABEL}>Marketing consent</h2>
              <p className={`mt-1 font-black ${inquiry.marketing_consent ? "text-green-500" : "text-red-400"}`}>
                {inquiry.marketing_consent ? "Yes, consent given" : "No consent"}
              </p>
              <p className="mt-1 text-sm text-gray-400">
                {inquiry.marketing_consent
                  ? "This person agreed to receive marketing."
                  : "Reply to this inquiry only. Do not send marketing."}
              </p>
            </div>
          </section>

          <section className={`${CARD} space-y-5`}>
            <h2 className="text-lg font-black text-white tracking-tight">Details</h2>
            <Field label="Phone" value={inquiry.phone} />
            <Field label="Vehicle" value={inquiry.vehicle} />
            <Field label="Service" value={inquiry.service} />
            <Field label="Source" value={getInquirySource(inquiry)} />
            <Field label="Page" value={inquiry.source_page} />
            {inquiry.utm_medium && <Field label="Medium" value={inquiry.utm_medium} />}
            {inquiry.utm_campaign && <Field label="Campaign" value={inquiry.utm_campaign} />}
          </section>
        </div>
      </div>
    </div>
  );
}
