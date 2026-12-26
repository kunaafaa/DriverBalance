import type { InquiryStatus } from "@/lib/types";

const STYLES: Record<InquiryStatus, string> = {
  new: "bg-white/10 text-white border-white/20",
  contacted: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  booked: "bg-green-500/10 text-green-400 border-green-500/20",
  closed: "bg-transparent text-gray-400 border-[#262626]",
};

export default function InquiryStatusBadge({ status }: { status: InquiryStatus }) {
  return (
    <span className={`inline-block flex-shrink-0 px-3 py-1 rounded-full border text-xs font-medium capitalize ${STYLES[status]}`}>
      {status}
    </span>
  );
}
