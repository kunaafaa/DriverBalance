import { getInitials } from "@/lib/utils/inquiries";

export default function InquiryAvatar({ name, large = false }: { name: string; large?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex flex-shrink-0 items-center justify-center rounded-full bg-[#161616] border border-[#262626] text-gray-300 font-medium ${
        large ? "w-14 h-14 text-lg" : "w-10 h-10 text-sm"
      }`}
    >
      {getInitials(name)}
    </span>
  );
}
