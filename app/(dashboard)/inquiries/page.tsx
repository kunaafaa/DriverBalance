"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Search } from "lucide-react";
import InquiriesTable from "@/components/tables/InquiriesTable";
import type { Inquiry } from "@/lib/types";
import { INQUIRY_STATUSES } from "@/lib/utils/inquiries";

function InquiriesSkeleton() {
  return (
    <div className="bg-[#0D0D0D] rounded-2xl border border-[#1A1A1A] divide-y divide-[#1A1A1A]">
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

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-white">Inquiries</h1>
        <p className="text-gray-500 font-medium">Follow up on inquiries from the website.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 bg-[#0D0D0D] p-4 rounded-2xl border border-[#1A1A1A] shadow-sm">
        <div className="flex-1 relative w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            aria-label="Search inquiries"
            placeholder="Search name, phone, vehicle..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-[#111111] rounded-xl border border-[#1A1A1A] focus:bg-[#0D0D0D] focus:border-purple-900 transition-all outline-none font-medium text-sm"
          />
        </div>
        <select
          aria-label="Filter by status"
          value={filters.status}
          onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value, page: 1 }))}
          className="w-full md:w-48 px-4 py-3 bg-[#111111] text-white rounded-xl border border-[#1A1A1A] focus:border-purple-900 transition-all outline-none font-medium text-sm capitalize"
        >
          <option value="">All statuses</option>
          {INQUIRY_STATUSES.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <InquiriesSkeleton />
      ) : failed ? (
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 text-center">
          <p className="text-red-400 font-bold">Could not load inquiries.</p>
          <button
            onClick={() => setFilters((f) => ({ ...f }))}
            className="mt-4 px-6 py-2 bg-[#A855F7] text-white rounded-xl font-bold hover:bg-[#9333EA] transition-all"
          >
            Try again
          </button>
        </div>
      ) : (
        <InquiriesTable
          inquiries={inquiries}
          pagination={pagination}
          onPageChange={(page) => setFilters((f) => ({ ...f, page }))}
        />
      )}
    </div>
  );
}
