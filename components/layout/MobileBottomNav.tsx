"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  LayoutGrid,
  Wrench,
} from "lucide-react";

const BOTTOM_ITEMS = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "Bookings", href: "/bookings", icon: CalendarDays },
  { label: "Calendar", href: "/calendar", icon: Calendar },
  { label: "Finance", href: "/payments", icon: CreditCard },
  { label: "Repairs", href: "/maintenance", icon: Wrench },
  { label: "More", href: "/more", icon: LayoutGrid },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#EFE4CC] shadow-[0_-4px_16px_rgba(11,42,91,0.08)] no-print"
    >
      <ul className="grid grid-cols-6 h-[60px]">
        {BOTTOM_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" &&
              item.href !== "/more" &&
              pathname.startsWith(item.href));

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`h-full flex flex-col items-center justify-center gap-0.5 text-[9.5px] min-[360px]:text-[10.5px] font-bold transition-colors ${
                  isActive
                    ? "text-[#0B2A5B] bg-[#FEF5DD]/60"
                    : "text-[#5B6474] hover:text-[#0B2A5B]"
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] ${
                    isActive ? "text-[#8A6200]" : "text-[#475569]"
                  }`}
                />
                <span className="truncate max-w-full px-0.5">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
