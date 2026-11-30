"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CreditCard,
  RotateCcw,
  Search,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { useDashboard } from "@/lib/context/DashboardContext";
import StatusBadge from "@/components/common/StatusBadge";
import { formatBookingCode } from "@/lib/utils/bookings";

export interface GlobalSearchPanelProps {
  onNavigate?: () => void;
  autoFocus?: boolean;
  compact?: boolean;
}

type SearchCategory = "All" | "Bookings" | "Customers" | "Payments" | "Maintenance" | "Refunds";

export default function GlobalSearchPanel({
  onNavigate,
  autoFocus = false,
  compact = false,
}: GlobalSearchPanelProps) {
  const { bookings, applicants, payments, tickets, refunds } = useDashboard();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<SearchCategory>("All");

  const q = query.trim().toLowerCase();

  const matchedBookings = useMemo(() => {
    const list = !q
      ? bookings.slice(0, 5)
      : bookings.filter(
          (b) =>
            b.receiptNo.toLowerCase().includes(q) ||
            formatBookingCode(b.receiptNo).toLowerCase().includes(q) ||
            b.eventTitle.toLowerCase().includes(q) ||
            b.applicantName.toLowerCase().includes(q) ||
            b.phone.toLowerCase().includes(q) ||
            b.hall.toLowerCase().includes(q) ||
            b.dateLabel.toLowerCase().includes(q)
        );
    return list.slice(0, compact ? 5 : 15);
  }, [bookings, q, compact]);

  const matchedCustomers = useMemo(() => {
    const list = !q
      ? applicants.slice(0, 4)
      : applicants.filter(
          (a) =>
            a.name.toLowerCase().includes(q) ||
            a.phone.toLowerCase().includes(q) ||
            a.address.toLowerCase().includes(q) ||
            (a.customerCode || "").toLowerCase().includes(q)
        );
    return list.slice(0, compact ? 4 : 15);
  }, [applicants, q, compact]);

  const matchedPayments = useMemo(() => {
    const list = !q
      ? payments.slice(0, 4)
      : payments.filter(
          (p) =>
            p.receiptNo.toLowerCase().includes(q) ||
            p.bookingReceiptNo.toLowerCase().includes(q) ||
            p.applicantName.toLowerCase().includes(q) ||
            p.reference.toLowerCase().includes(q) ||
            p.mode.toLowerCase().includes(q)
        );
    return list.slice(0, compact ? 4 : 15);
  }, [payments, q, compact]);

  const matchedTickets = useMemo(() => {
    const list = !q
      ? tickets.slice(0, 4)
      : tickets.filter(
          (t) =>
            t.ticketNo.toLowerCase().includes(q) ||
            t.title.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q) ||
            t.location.toLowerCase().includes(q)
        );
    return list.slice(0, compact ? 4 : 15);
  }, [tickets, q, compact]);

  const matchedRefunds = useMemo(() => {
    const list = !q
      ? refunds.slice(0, 4)
      : refunds.filter(
          (r) =>
            r.bookingReceiptNo.toLowerCase().includes(q) ||
            r.applicantName.toLowerCase().includes(q) ||
            r.eventTitle.toLowerCase().includes(q)
        );
    return list.slice(0, compact ? 4 : 15);
  }, [refunds, q, compact]);

  const show = (cat: SearchCategory) => category === "All" || category === cat;

  const totalResults =
    (show("Bookings") ? matchedBookings.length : 0) +
    (show("Customers") ? matchedCustomers.length : 0) +
    (show("Payments") ? matchedPayments.length : 0) +
    (show("Maintenance") ? matchedTickets.length : 0) +
    (show("Refunds") ? matchedRefunds.length : 0);

  return (
    <div className="space-y-4">
      {/* Search Input */}
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-[#5B6474] absolute left-3.5 pointer-events-none" />
        <input
          type="text"
          autoFocus={autoFocus}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search bookings (#1056), customers, phones, receipts, repair tickets..."
          style={{ minHeight: "46px" }}
          className="w-full rounded-xl border border-[#E5D9BF] bg-[#FAF7F2] pl-10 pr-10 text-[14px] font-medium text-[#0B2A5B] focus:outline-none focus:ring-2 focus:ring-[#E2B544]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-3 p-1 rounded-full text-[#5B6474] hover:text-[#0B2A5B] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {(["All", "Bookings", "Customers", "Payments", "Maintenance", "Refunds"] as const).map(
          (cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-[12px] font-bold border cursor-pointer transition-colors ${
                category === cat
                  ? "bg-[#0B2A5B] text-white border-[#0B2A5B]"
                  : "bg-white text-[#14213D] border-[#EFE4CC] hover:border-[#E2B544]"
              }`}
            >
              {cat}
            </button>
          )
        )}
      </div>

      {totalResults === 0 ? (
        <div className="rounded-2xl bg-[#FAF7F2] border border-[#EFE4CC] p-8 text-center text-[13.5px] text-[#5B6474]">
          No matching records found for &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="space-y-4">
          {show("Bookings") && matchedBookings.length > 0 && (
            <section className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-wider text-[#5B6474]">
                <CalendarDays className="w-3.5 h-3.5 text-[#C9971C]" />
                <span>Bookings ({matchedBookings.length})</span>
              </div>
              <div className="divide-y divide-[#F1ECE1] rounded-xl border border-[#EFE4CC] bg-white overflow-hidden">
                {matchedBookings.map((b) => (
                  <Link
                    key={b.id}
                    href={`/bookings/${b.receiptNo}`}
                    onClick={onNavigate}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#FAF7F2] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[#0B2A5B] text-[13.5px] truncate">
                        <span className="notranslate">{formatBookingCode(b.receiptNo)}</span> ·{" "}
                        {b.eventTitle}
                      </div>
                      <div className="text-[12px] text-[#5B6474] truncate">
                        {b.applicantName} · {b.hall} · {b.dateLabel}
                      </div>
                    </div>
                    <StatusBadge status={b.status} />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {show("Customers") && matchedCustomers.length > 0 && (
            <section className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-wider text-[#5B6474]">
                <Users className="w-3.5 h-3.5 text-[#C9971C]" />
                <span>Customers ({matchedCustomers.length})</span>
              </div>
              <div className="divide-y divide-[#F1ECE1] rounded-xl border border-[#EFE4CC] bg-white overflow-hidden">
                {matchedCustomers.map((a) => (
                  <Link
                    key={a.id}
                    href={`/customers/${a.id}`}
                    onClick={onNavigate}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#FAF7F2] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[#0B2A5B] text-[13.5px] truncate">
                        {a.name}
                      </div>
                      <div className="text-[12px] text-[#5B6474] truncate">
                        {a.phone} · {a.address}
                      </div>
                    </div>
                    {a.customerCode && (
                      <span className="notranslate text-[11.5px] font-bold text-[#5B6474]">
                        {a.customerCode}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {show("Payments") && matchedPayments.length > 0 && (
            <section className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-wider text-[#5B6474]">
                <CreditCard className="w-3.5 h-3.5 text-[#C9971C]" />
                <span>Payments ({matchedPayments.length})</span>
              </div>
              <div className="divide-y divide-[#F1ECE1] rounded-xl border border-[#EFE4CC] bg-white overflow-hidden">
                {matchedPayments.map((p) => (
                  <Link
                    key={p.id}
                    href={`/bookings/${p.bookingReceiptNo}`}
                    onClick={onNavigate}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#FAF7F2] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[#0B2A5B] text-[13.5px] truncate">
                        <span className="notranslate">{p.receiptNo}</span> · {p.applicantName}
                      </div>
                      <div className="text-[12px] text-[#5B6474] truncate">
                        {p.type} · {p.mode} · {p.dateLabel}
                      </div>
                    </div>
                    <span className="notranslate font-extrabold text-[#15803D] text-[13.5px] shrink-0">
                      ₹{p.amount.toLocaleString("en-IN")}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {show("Maintenance") && matchedTickets.length > 0 && (
            <section className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-wider text-[#5B6474]">
                <Wrench className="w-3.5 h-3.5 text-[#C9971C]" />
                <span>Maintenance Tickets ({matchedTickets.length})</span>
              </div>
              <div className="divide-y divide-[#F1ECE1] rounded-xl border border-[#EFE4CC] bg-white overflow-hidden">
                {matchedTickets.map((t) => (
                  <Link
                    key={t.id}
                    href="/maintenance"
                    onClick={onNavigate}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#FAF7F2] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[#0B2A5B] text-[13.5px] truncate">
                        <span className="notranslate">{t.ticketNo}</span> · {t.title}
                      </div>
                      <div className="text-[12px] text-[#5B6474] truncate">
                        {t.category} · {t.location} · ₹{t.estimatedCost.toLocaleString("en-IN")}
                      </div>
                    </div>
                    <StatusBadge status={t.status} />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {show("Refunds") && matchedRefunds.length > 0 && (
            <section className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-wider text-[#5B6474]">
                <RotateCcw className="w-3.5 h-3.5 text-[#C9971C]" />
                <span>Deposit Refunds ({matchedRefunds.length})</span>
              </div>
              <div className="divide-y divide-[#F1ECE1] rounded-xl border border-[#EFE4CC] bg-white overflow-hidden">
                {matchedRefunds.map((r) => (
                  <Link
                    key={r.id}
                    href={`/deposits/${r.bookingReceiptNo}`}
                    onClick={onNavigate}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#FAF7F2] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[#0B2A5B] text-[13.5px] truncate">
                        <span className="notranslate">{formatBookingCode(r.bookingReceiptNo)}</span> ·{" "}
                        {r.applicantName}
                      </div>
                      <div className="text-[12px] text-[#5B6474] truncate">
                        {r.eventTitle} · Net ₹
                        {Math.max(0, r.heldAmount - r.deductionAmount).toLocaleString("en-IN")}
                      </div>
                    </div>
                    <StatusBadge status={r.status} />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
