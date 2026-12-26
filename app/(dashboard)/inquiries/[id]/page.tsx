"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { ChevronLeft, Inbox, Loader2, MessageCircle, Phone, Trash2 } from "lucide-react";
import DeleteInquiryDialog from "@/components/inquiries/DeleteInquiryDialog";
import InquiryAvatar from "@/components/inquiries/InquiryAvatar";
import type { Inquiry, InquiryStatus } from "@/lib/types";
import { formatDateTime } from "@/lib/utils/formatting";
import {
  INQUIRIES_CHANGED_EVENT,
  INQUIRY_STATUSES,
  getInquirySource,
  getMediumName,
  getPageName,
  toInternationalPhone,
} from "@/lib/utils/inquiries";

const CARD = "p-5 md:p-6 rounded-[18px] bg-[#0A0A0A] border border-[#1A1A1A]";
const HEADING = "text-sm font-medium text-gray-400";

export default function InquiryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [inquiry, setInquiry] = useState<Inquiry | null>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<InquiryStatus>("new");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<"saved" | "failed" | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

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
    <div className="flex flex-col items-center justify-center h-[60vh] text-gray-500">
      <Loader2 className="w-8 h-8 animate-spin" />
      <p className="mt-4">Loading inquiry...</p>
    </div>
  );

  if (!inquiry) return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center">
      <Inbox className="w-10 h-10 text-gray-600 mb-4" />
      <h1 className="text-xl font-medium text-white mb-2">Inquiry not available</h1>
      <p className="text-gray-400">It could not be found or loaded.</p>
      <Link
        href="/inquiries"
        className="mt-6 min-h-11 px-6 inline-flex items-center bg-[#A855F7] text-white rounded-xl font-medium hover:bg-[#9333EA] transition-colors"
      >
        Back to Inquiries
      </Link>
    </div>
  );

  const statusChanged = status !== inquiry.status;
  const notesChanged = notes !== (inquiry.notes ?? "");
  const dirty = statusChanged || notesChanged;
  const phone = toInternationalPhone(inquiry.phone);
  const source = getInquirySource(inquiry);
  const currentStep = INQUIRY_STATUSES.indexOf(status);

  const details: [string, string | null][] = [
    ["Phone", inquiry.phone],
    ["Vehicle", inquiry.vehicle],
    ["Service", inquiry.service],
    ["Source", source],
    ["Medium", getMediumName(inquiry.utm_medium)],
    ["Page", getPageName(inquiry.source_page)],
  ];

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
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      <Link
        href="/inquiries"
        className="inline-flex items-center min-h-11 text-sm text-gray-400 hover:text-white transition-colors"
      >
        <ChevronLeft className="w-4 h-4 mr-1" />
        Inquiries
      </Link>

      <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <InquiryAvatar name={inquiry.name} large />
          <div className="min-w-0">
            <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-white break-words">{inquiry.name}</h1>
            <p className="mt-1 text-sm text-gray-400 break-words">
              Received {formatDateTime(inquiry.created_at ?? "")} · via {source}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-[1fr_1fr_auto] gap-2 flex-shrink-0">
          <a
            href={`tel:+${phone}`}
            className="inline-flex items-center justify-center min-h-11 px-4 rounded-xl bg-[#A855F7] text-sm font-medium text-white hover:bg-[#9333EA] transition-colors"
          >
            <Phone className="w-4 h-4 mr-2" />
            Call
          </a>
          <a
            href={`https://wa.me/${phone}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center min-h-11 px-4 rounded-xl border border-[#333333] text-sm font-medium text-white hover:bg-white/5 transition-colors"
          >
            <MessageCircle className="w-4 h-4 mr-2" />
            WhatsApp
          </a>
          <button
            type="button"
            aria-label="Delete inquiry"
            onClick={() => setConfirmingDelete(true)}
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#262626] text-gray-400 hover:text-red-400 hover:border-red-500/40 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <div className="xl:col-span-2 space-y-6 min-w-0">
          <section className={CARD}>
            <h2 className={HEADING}>Message</h2>
            <blockquote className="mt-4 pl-4 border-l-2 border-[#A855F7] text-gray-200 whitespace-pre-wrap break-words leading-relaxed">
              {inquiry.details || "No message was included."}
            </blockquote>
          </section>

          <section className={CARD}>
            <h2 id="follow-up" className={HEADING}>Follow-up</h2>
            <div role="group" aria-labelledby="follow-up" className="mt-4 grid grid-cols-4 gap-1.5">
              {INQUIRY_STATUSES.map((option, step) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={status === option}
                  disabled={saving}
                  onClick={() => { setStatus(option); setResult(null); }}
                  className="group min-h-11 min-w-0 flex flex-col justify-center gap-2"
                >
                  <span
                    className={`block h-1 w-full rounded-full transition-colors ${
                      step <= currentStep ? "bg-gray-200" : "bg-[#262626] group-hover:bg-[#3A3A3A]"
                    }`}
                  />
                  <span
                    className={`text-xs sm:text-sm font-medium capitalize transition-colors ${
                      status === option ? "text-white" : "text-gray-500 group-hover:text-gray-300"
                    }`}
                  >
                    {option}
                  </span>
                </button>
              ))}
            </div>

            <label htmlFor="notes" className={`${HEADING} block mt-6`}>Note</label>
            <textarea
              id="notes"
              rows={4}
              maxLength={5000}
              value={notes}
              disabled={saving}
              onChange={(e) => { setNotes(e.target.value); setResult(null); }}
              placeholder="Add an internal note..."
              className="mt-2 block w-full px-4 py-3 bg-black text-white placeholder:text-gray-600 rounded-xl border border-[#1A1A1A] focus:border-[#444444] transition-colors outline-none text-sm leading-relaxed"
            />

            <div className="mt-4 flex flex-wrap items-center justify-end gap-4">
              <p role="status" className={`text-sm ${result === "failed" ? "text-red-400" : "text-gray-400"}`}>
                {result === "saved" && "Changes saved"}
                {result === "failed" && "Could not save. Please try again."}
              </p>
              <button
                type="button"
                onClick={handleSave}
                disabled={!dirty || saving}
                className="inline-flex items-center min-h-11 px-5 rounded-xl bg-[#A855F7] text-sm font-medium text-white hover:bg-[#9333EA] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Save changes
              </button>
            </div>
          </section>
        </div>

        <div className="space-y-6 min-w-0">
          <section className={CARD}>
            <h2 className={HEADING}>Details</h2>
            <dl className="mt-2 divide-y divide-[#1A1A1A] text-sm">
              {details.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-6 py-3 last:pb-0">
                  <dt className="flex-shrink-0 text-gray-500">{label}</dt>
                  <dd className="min-w-0 text-right text-gray-200 break-words">{value || "—"}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="px-5 py-4 rounded-[18px] bg-[#0A0A0A] border border-[#1A1A1A] flex items-center gap-3 text-sm text-gray-300">
            <span
              aria-hidden="true"
              className={`w-2 h-2 flex-shrink-0 rounded-full ${inquiry.marketing_consent ? "bg-green-500" : "bg-amber-500"}`}
            />
            {inquiry.marketing_consent ? "Marketing consent given" : "No marketing consent"}
          </section>
        </div>
      </div>

      {confirmingDelete && (
        <DeleteInquiryDialog
          inquiry={inquiry}
          onClose={() => setConfirmingDelete(false)}
          onDeleted={() => router.replace("/inquiries")}
        />
      )}
    </div>
  );
}
