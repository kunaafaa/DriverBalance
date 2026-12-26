import type { InquiryStatus } from "@/lib/types";

const STYLES: Record<InquiryStatus, string> = {
  new: "bg-[#A855F7]/20 text-purple-300 border-[#A855F7]/40",
  contacted: "bg-yellow-500/20 text-yellow-500 border-yellow-500/30",
  booked: "bg-green-500/20 text-green-500 border-green-500/30",
  closed: "bg-[#1A1A1A] text-gray-400 border-[#222222]",
};

export default function InquiryStatusBadge({ status }: { status: InquiryStatus }) {
  return (
    <span
      className={`inline-block flex-shrink-0 px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest ${STYLES[status]}`}
    >
      {status}
    </span>
  );
}
