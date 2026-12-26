"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Car, Inbox, Phone, Wrench } from "lucide-react";
import type { Inquiry } from "@/lib/types";
import { formatDateTime } from "@/lib/utils/formatting";
import { getInquirySource } from "@/lib/utils/inquiries";
import InquiryStatusBadge from "@/components/inquiries/InquiryStatusBadge";

interface InquiriesTableProps {
  inquiries: Inquiry[];
  pagination: { page: number; pages: number; total: number };
  onPageChange: (page: number) => void;
}

const COLUMNS = ["Date", "Name", "Phone", "Vehicle", "Service", "Status", "Source"];

export default function InquiriesTable({ inquiries, pagination, onPageChange }: InquiriesTableProps) {
  const router = useRouter();

  return (
    <div className="bg-[#0D0D0D] rounded-2xl shadow-sm border border-[#1A1A1A] overflow-hidden">
      {inquiries.length === 0 ? (
        <div className="py-20 px-4 text-center">
          <Inbox className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="text-gray-300 font-bold">No inquiries found</h3>
          <p className="text-gray-500 text-sm">Website inquiries matching your filters will appear here.</p>
        </div>
      ) : (
        <>
          {/* Cards: phones and tablets */}
          <div className="xl:hidden divide-y divide-[#1A1A1A]">
            {inquiries.map((inquiry) => (
              <Link
                key={inquiry.id}
                href={`/inquiries/${inquiry.id}`}
                className="block p-4 hover:bg-[#A855F7]/10 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="font-bold text-white min-w-0 break-words">{inquiry.name}</p>
                  <InquiryStatusBadge status={inquiry.status} />
                </div>
                <div className="mt-3 space-y-2 text-sm text-gray-300">
                  <p className="flex items-start">
                    <Phone className="w-4 h-4 mr-2 mt-0.5 text-[#A855F7] flex-shrink-0" />
                    <span className="min-w-0 break-words">{inquiry.phone}</span>
                  </p>
                  <p className="flex items-start">
                    <Car className="w-4 h-4 mr-2 mt-0.5 text-[#A855F7] flex-shrink-0" />
                    <span className="min-w-0 break-words">{inquiry.vehicle || "No vehicle given"}</span>
                  </p>
                  <p className="flex items-start">
                    <Wrench className="w-4 h-4 mr-2 mt-0.5 text-[#A855F7] flex-shrink-0" />
                    <span className="min-w-0 break-words">{inquiry.service || "No service given"}</span>
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 text-xs text-gray-400">
                  <span className="flex-shrink-0">{formatDateTime(inquiry.created_at ?? "")}</span>
                  <span className="truncate">Source: {getInquirySource(inquiry)}</span>
                </div>
              </Link>
            ))}
          </div>

          {/* Table: desktop */}
          <div className="hidden xl:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#111111] border-b border-[#1A1A1A]">
                  {COLUMNS.map((column) => (
                    <th key={column} className="px-4 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1A]">
                {inquiries.map((inquiry) => (
                  <tr
                    key={inquiry.id}
                    onClick={() => router.push(`/inquiries/${inquiry.id}`)}
                    className="hover:bg-[#A855F7]/10 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-4 text-sm text-gray-400 whitespace-nowrap">
                      {formatDateTime(inquiry.created_at ?? "")}
                    </td>
                    <td className="px-4 py-4">
                      <Link
                        href={`/inquiries/${inquiry.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-bold text-white hover:text-purple-300 break-words"
                      >
                        {inquiry.name}
                      </Link>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-300 whitespace-nowrap">{inquiry.phone}</td>
                    <td className="px-4 py-4 text-sm text-gray-300">{inquiry.vehicle || "—"}</td>
                    <td className="px-4 py-4 text-sm text-gray-300">{inquiry.service || "—"}</td>
                    <td className="px-4 py-4"><InquiryStatusBadge status={inquiry.status} /></td>
                    <td className="px-4 py-4 text-sm text-gray-400">{getInquirySource(inquiry)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Pagination */}
      <div className="px-4 sm:px-6 py-4 bg-[#111111] border-t border-[#1A1A1A] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-sm text-gray-500 font-medium">
          Showing <span className="text-white">{inquiries.length}</span> of{" "}
          <span className="text-white">{pagination.total}</span> inquiries
        </div>
        <div className="flex items-center space-x-2">
          <button
            disabled={pagination.page <= 1}
            onClick={() => onPageChange(pagination.page - 1)}
            className="px-4 py-2 text-sm font-bold text-gray-400 bg-[#0D0D0D] border border-[#222222] rounded-xl hover:bg-[#111111] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Previous
          </button>
          <div className="px-4 py-2 text-sm font-bold bg-[#A855F7] text-white rounded-xl">{pagination.page}</div>
          <button
            disabled={pagination.page >= pagination.pages}
            onClick={() => onPageChange(pagination.page + 1)}
            className="px-4 py-2 text-sm font-bold text-gray-400 bg-[#0D0D0D] border border-[#222222] rounded-xl hover:bg-[#111111] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
