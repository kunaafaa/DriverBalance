"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Inbox, Trash2 } from "lucide-react";
import type { Inquiry } from "@/lib/types";
import { formatDate, formatDateTime } from "@/lib/utils/formatting";
import { getInquirySource } from "@/lib/utils/inquiries";
import InquiryAvatar from "@/components/inquiries/InquiryAvatar";
import InquiryStatusBadge from "@/components/inquiries/InquiryStatusBadge";

interface InquiriesTableProps {
  inquiries: Inquiry[];
  pagination: { page: number; pages: number; total: number };
  onPageChange: (page: number) => void;
  onDelete: (inquiry: Inquiry) => void;
}

const COLUMNS = ["Name", "Vehicle and service", "Source", "Status", "Date"];
const PAGE_BUTTON =
  "min-h-11 px-4 text-sm font-medium text-gray-300 border border-[#262626] rounded-xl hover:bg-white/5 disabled:opacity-40 disabled:cursor-not-allowed transition-colors";

export default function InquiriesTable({ inquiries, pagination, onPageChange, onDelete }: InquiriesTableProps) {
  const router = useRouter();

  if (inquiries.length === 0) {
    return (
      <div className="py-20 px-4 text-center rounded-[18px] bg-[#0A0A0A] border border-[#1A1A1A]">
        <Inbox className="w-10 h-10 text-gray-600 mx-auto mb-4" />
        <h2 className="text-gray-300 font-medium">No inquiries found</h2>
        <p className="mt-1 text-gray-500 text-sm">Website inquiries matching your filters will appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Cards: phones and tablets */}
      <ul className="xl:hidden space-y-3">
        {inquiries.map((inquiry) => (
          <li key={inquiry.id}>
            <Link
              href={`/inquiries/${inquiry.id}`}
              className="block p-4 rounded-[18px] bg-[#0A0A0A] border border-[#1A1A1A] hover:border-[#333333] transition-colors"
            >
              <div className="flex items-start gap-3">
                <InquiryAvatar name={inquiry.name} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-white break-words">{inquiry.name}</p>
                  <p className="mt-0.5 text-sm text-gray-400 break-words">{inquiry.phone}</p>
                </div>
                <InquiryStatusBadge status={inquiry.status} />
              </div>
              <div className="mt-4 text-sm">
                <p className="text-gray-200 break-words">{inquiry.vehicle || "No vehicle given"}</p>
                <p className="mt-0.5 text-gray-400 break-words">{inquiry.service || "No service given"}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#1A1A1A] flex items-center justify-between gap-3 text-xs text-gray-400">
                <span className="truncate">{getInquirySource(inquiry)}</span>
                <span className="flex-shrink-0">{formatDateTime(inquiry.created_at ?? "")}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {/* Rows: desktop */}
      <div className="hidden xl:block rounded-[18px] bg-[#0A0A0A] border border-[#1A1A1A] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#1A1A1A]">
              {COLUMNS.map((column) => (
                <th key={column} className="px-5 py-4 text-xs font-medium text-gray-500">{column}</th>
              ))}
              <th className="px-5 py-4"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1A1A1A]">
            {inquiries.map((inquiry) => (
              <tr
                key={inquiry.id}
                onClick={() => router.push(`/inquiries/${inquiry.id}`)}
                className="hover:bg-white/[0.03] transition-colors cursor-pointer"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <InquiryAvatar name={inquiry.name} />
                    <div className="min-w-0">
                      <Link
                        href={`/inquiries/${inquiry.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-medium text-white hover:underline [overflow-wrap:anywhere]"
                      >
                        {inquiry.name}
                      </Link>
                      <p className="mt-0.5 text-gray-400">{inquiry.phone}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <p className="text-gray-200 [overflow-wrap:anywhere]">{inquiry.vehicle || "—"}</p>
                  <p className="mt-0.5 text-gray-400 [overflow-wrap:anywhere]">{inquiry.service || "—"}</p>
                </td>
                <td className="px-5 py-4 text-gray-300">{getInquirySource(inquiry)}</td>
                <td className="px-5 py-4"><InquiryStatusBadge status={inquiry.status} /></td>
                <td className="px-5 py-4 text-gray-400 whitespace-nowrap" title={formatDateTime(inquiry.created_at ?? "")}>
                  {formatDate(inquiry.created_at ?? "")}
                </td>
                <td className="px-5 py-4 text-right">
                  <button
                    type="button"
                    aria-label={`Delete inquiry from ${inquiry.name}`}
                    onClick={(e) => { e.stopPropagation(); onDelete(inquiry); }}
                    className="inline-flex items-center justify-center w-11 h-11 rounded-xl text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500">
          Showing {inquiries.length} of {pagination.total}
        </p>
        {pagination.pages > 1 && (
          <div className="flex items-center gap-3">
            <button disabled={pagination.page <= 1} onClick={() => onPageChange(pagination.page - 1)} className={PAGE_BUTTON}>
              Previous
            </button>
            <span className="text-sm text-gray-400">{pagination.page} / {pagination.pages}</span>
            <button disabled={pagination.page >= pagination.pages} onClick={() => onPageChange(pagination.page + 1)} className={PAGE_BUTTON}>
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
