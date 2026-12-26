"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Search } from "lucide-react";
import DeleteInquiryDialog from "@/components/inquiries/DeleteInquiryDialog";
import InquiriesTable from "@/components/tables/InquiriesTable";
import type { Inquiry } from "@/lib/types";
import { INQUIRY_STATUSES } from "@/lib/utils/inquiries";

function InquiriesSkeleton() {
  return (
    <div className="bg-[#0A0A0A] rounded-[18px] border border-[#1A1A1A] divide-y divide-[#1A1A1A]">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="p-4 sm:px-6 space-y-3">
          <div className="h-4 w-40 bg-[#1A1A1A] rounded animate-pulse" />
          <div className="h-3 w-56 bg-[#1A1A1A] rounded animate-pulse" />
        </div>
      ))}
    </div>
  );
}

export default function InquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Inquiry | null>(null);
  const [filters, setFilters] = useState({ search: "", status: "", page: 1 });

  // Apply the search once typing pauses
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((f) => (f.search === search ? f : { ...f, search, page: 1 }));
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    // Aborting on change stops a slow earlier response replacing newer results
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await axios.get("/api/inquiries", {
          params: { ...filters, limit: 20 },
          signal: controller.signal,
        });
        setInquiries(data.data);
        setPagination(data.pagination);
        setFailed(false);
      } catch (error) {
        if (axios.isCancel(error)) return;
        console.error("Failed to fetch inquiries", error);
        setFailed(true);
      }
      setLoading(false);
    };
    load();
    return () => controller.abort();
  }, [filters]);

  const handleDeleted = () => {
    setDeleteTarget(null);
    // Step back a page if that was the last row on this one
    setFilters((f) => ({ ...f, page: inquiries.length === 1 && f.page > 1 ? f.page - 1 : f.page }));
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white">Inquiries</h1>
        <p className="mt-1 text-gray-500">Follow up on inquiries from the website.</p>
      </div>

      <div className="flex flex-col xl:flex-row xl:items-center gap-4">
        <div className="relative w-full xl:max-w-sm">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            aria-label="Search inquiries"
            placeholder="Search name, phone, vehicle..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-11 pl-11 pr-4 bg-[#0A0A0A] text-white placeholder:text-gray-500 rounded-xl border border-[#1A1A1A] focus:border-[#444444] transition-colors outline-none text-sm"
          />
        </div>
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
          {(["", ...INQUIRY_STATUSES] as const).map((status) => (
            <button
              key={status}
              type="button"
              aria-pressed={filters.status === status}
              onClick={() => setFilters((f) => ({ ...f, status, page: 1 }))}
              className={`min-h-11 px-4 rounded-full border text-sm font-medium capitalize transition-colors ${
                filters.status === status
                  ? "bg-white/10 border-white/25 text-white"
                  : "border-[#1A1A1A] text-gray-400 hover:text-white hover:border-[#333333]"
              }`}
            >
              {status || "All"}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <InquiriesSkeleton />
      ) : failed ? (
        <div className="rounded-[18px] bg-[#0A0A0A] border border-[#1A1A1A] p-8 text-center">
          <p className="text-gray-300">Could not load inquiries.</p>
          <button
            onClick={() => setFilters((f) => ({ ...f }))}
            className="mt-4 min-h-11 px-6 bg-[#A855F7] text-white rounded-xl font-medium hover:bg-[#9333EA] transition-colors"
          >
            Try again
          </button>
        </div>
      ) : (
        <InquiriesTable
          inquiries={inquiries}
          pagination={pagination}
          onPageChange={(page) => setFilters((f) => ({ ...f, page }))}
          onDelete={setDeleteTarget}
        />
      )}

      {deleteTarget && (
        <DeleteInquiryDialog
          inquiry={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
}
