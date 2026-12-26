"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart2,
  Users,
  Car,
  Calendar,
  FileText,
  Package,
  ClipboardList,
  Stethoscope,
  Receipt,
  Truck,
  CreditCard,
  BarChart3,
  PieChart,
  Clock,
  FileDown,
  Inbox,
  LogOut
} from "lucide-react";
import { signOut } from "next-auth/react";
import Logo from "./Logo";
import { INQUIRIES_CHANGED_EVENT } from "@/lib/utils/inquiries";

const menuItems = [
  { name: "Dashboard", icon: BarChart2, href: "/" },
  { name: "Inquiries", icon: Inbox, href: "/inquiries" },
  { name: "Customers", icon: Users, href: "/customers" },
  { name: "Vehicles", icon: Car, href: "/vehicles" },
  { name: "Appointments", icon: Calendar, href: "/appointments" },
  { name: "Invoices", icon: FileText, href: "/invoices" },
  { name: "Quotations", icon: ClipboardList, href: "/quotations" },
  { name: "Diagnostic Reports", icon: Stethoscope, href: "/diagnostic-reports" },
  { name: "Inventory", icon: Package, href: "/inventory" },
  { name: "Expenses", icon: Receipt, href: "/expenses" },
  { name: "Vendors", icon: Truck, href: "/vendors" },
  { name: "Bills", icon: CreditCard, href: "/bills" },
];

const reportItems = [
  { name: "P&L Summary", icon: PieChart, href: "/reports/pnl" },
  { name: "Money & Flags", icon: Clock, href: "/reports/aging" },
  { name: "Accountant Export", icon: FileDown, href: "/reports/export" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [newInquiries, setNewInquiries] = useState(0);

  // Refresh on navigation, after an inquiry is updated or deleted, and once a minute
  useEffect(() => {
    let latest = 0;
    const refresh = async () => {
      const request = ++latest;
      try {
        const { data } = await axios.get("/api/inquiries", { params: { status: "new", limit: 1 } });
        // Ignore a slow response that a newer request has replaced
        if (request === latest) setNewInquiries(data.pagination?.total ?? 0);
      } catch (error) {
        console.error("Failed to fetch new inquiry count", error);
      }
    };
    refresh();
    const timer = setInterval(refresh, 60_000);
    window.addEventListener(INQUIRIES_CHANGED_EVENT, refresh);
    return () => {
      latest = -1;
      clearInterval(timer);
      window.removeEventListener(INQUIRIES_CHANGED_EVENT, refresh);
    };
  }, [pathname]);

  return (
    <aside className="hidden md:flex flex-col w-72 h-screen bg-[#0D0D0D] border-r border-[#1A1A1A] z-20">
      <div className="p-8">
        <Logo />
      </div>

      <nav className="flex-1 min-h-0 overflow-y-auto px-4 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center space-x-3 px-4 py-3.5 rounded-2xl transition-all duration-200 group ${isActive
                ? "bg-[#A855F7] text-white shadow-lg shadow-[#A855F7]/20 shadow-offset-y-2"
                : "text-gray-400 hover:text-white hover:bg-[#A855F7]/10"
                }`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? "text-white" : "group-hover:text-white"}`} />
              <span className="font-bold text-sm tracking-tight">{item.name}</span>
              {item.href === "/inquiries" && newInquiries > 0 && (
                <span
                  aria-label={`${newInquiries} new`}
                  className={`ml-auto flex-shrink-0 inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full text-xs font-bold tabular-nums ${isActive ? "bg-white text-[#7E22CE]" : "bg-[#A855F7] text-white"}`}
                >
                  {newInquiries > 99 ? "99+" : newInquiries}
                </span>
              )}
            </Link>
          );
        })}

        {/* Reports */}
        <div className="pt-5 pb-1 px-4 flex items-center gap-2">
          <BarChart3 className="w-3.5 h-3.5 text-gray-600" />
          <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Reports</span>
        </div>
        {reportItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center space-x-3 px-4 py-3.5 rounded-2xl transition-all duration-200 group ${isActive
                ? "bg-[#A855F7] text-white shadow-lg shadow-[#A855F7]/20 shadow-offset-y-2"
                : "text-gray-400 hover:text-white hover:bg-[#A855F7]/10"
                }`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? "text-white" : "group-hover:text-white"}`} />
              <span className="font-bold text-sm tracking-tight">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-[#111111]">
        <button
          onClick={() => signOut()}
          className="flex items-center space-x-3 px-4 py-3 w-full rounded-2xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all font-bold text-sm"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout Session</span>
        </button>
      </div>
    </aside>
  );
}
