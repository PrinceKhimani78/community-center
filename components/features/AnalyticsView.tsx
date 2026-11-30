"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  Building2,
  CalendarDays,
  IndianRupee,
  ShieldAlert,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { useDashboard } from "@/lib/context/DashboardContext";
import PageShell from "@/components/common/PageShell";
import { countBookingDays, getTodayISO } from "@/lib/utils/bookings";

type PeriodKey = "30d" | "6m" | "ytd" | "all";

const PERIOD_OPTIONS: Array<{ id: PeriodKey; label: string }> = [
  { id: "30d", label: "Last 30 Days" },
  { id: "6m", label: "Last 6 Months" },
  { id: "ytd", label: "Year to Date" },
  { id: "all", label: "All Time" },
];

function getCutoffISO(period: PeriodKey): string | null {
  if (period === "all") return null;
  const now = new Date();
  if (period === "ytd") {
    return `${now.getFullYear()}-01-01`;
  }
  const d = new Date(now);
  if (period === "30d") {
    d.setDate(d.getDate() - 30);
  } else {
    d.setMonth(d.getMonth() - 6);
  }
  return d.toISOString().slice(0, 10);
}

function OccupancyRing({
  label,
  percent,
  sublabel,
  color,
}: {
  label: string;
  percent: number;
  sublabel: string;
  color: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = 42;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;

  return (
    <div className="flex items-center gap-4 rounded-2xl bg-[#FAF7F2] border border-[#EFE4CC] p-4">
      <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle cx="50" cy="50" r={r} fill="none" stroke="#EFE4CC" strokeWidth="10" />
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
          />
        </svg>
        <span className="absolute text-[16px] font-extrabold text-[#0B2A5B]">{clamped}%</span>
      </div>
      <div className="min-w-0">
        <div className="text-[14px] font-extrabold text-[#0B2A5B]">{label}</div>
        <div className="text-[12px] text-[#5B6474] mt-0.5">{sublabel}</div>
      </div>
    </div>
  );
}

export default function AnalyticsView() {
  const { role, bookings, payments, expenses, refunds, tickets } = useDashboard();
  const [period, setPeriod] = useState<PeriodKey>("all");

  const cutoffISO = useMemo(() => getCutoffISO(period), [period]);

  const filteredBookings = useMemo(
    () =>
      bookings.filter((b) => {
        if (b.status === "Cancelled") return false;
        if (cutoffISO && b.dateISO < cutoffISO) return false;
        return true;
      }),
    [bookings, cutoffISO]
  );

  const bookingIdSet = useMemo(
    () => new Set(filteredBookings.map((b) => b.id)),
    [filteredBookings]
  );

  const filteredPayments = useMemo(() => {
    if (!cutoffISO) return payments;
    return payments.filter((p) => bookingIdSet.has(p.bookingId));
  }, [payments, cutoffISO, bookingIdSet]);

  const totalCollected = useMemo(
    () => filteredPayments.reduce((s, p) => s + p.amount, 0),
    [filteredPayments]
  );

  const totalRentBilled = useMemo(
    () => filteredBookings.reduce((s, b) => s + (b.isFreeUse ? 0 : b.rent), 0),
    [filteredBookings]
  );

  const totalExpenses = useMemo(
    () => expenses.reduce((s, e) => s + e.amount, 0),
    [expenses]
  );

  const netSurplus = totalCollected - totalExpenses;
  const avgBookingValue =
    filteredBookings.length > 0 ? Math.round(totalRentBilled / filteredBookings.length) : 0;

  // Occupancy estimation over the selected period days (minimum 30 days window)
  const windowDays = period === "30d" ? 30 : period === "6m" ? 180 : period === "ytd" ? Math.max(30, Math.ceil((Date.now() - new Date(new Date().getFullYear(), 0, 1).getTime()) / 86400000)) : 180;
  const groundBookedDays = useMemo(
    () =>
      filteredBookings
        .filter((b) => b.hall === "Ground Floor")
        .reduce((s, b) => s + countBookingDays(b.dateISO, b.endDateISO), 0),
    [filteredBookings]
  );
  const bothBookedDays = useMemo(
    () =>
      filteredBookings
        .filter((b) => b.hall === "Ground + First Floor")
        .reduce((s, b) => s + countBookingDays(b.dateISO, b.endDateISO), 0),
    [filteredBookings]
  );
  const groundOccupancyPct = Math.min(100, Math.round(((groundBookedDays + bothBookedDays) / windowDays) * 100));
  const fullHallPct = Math.min(100, Math.round((bothBookedDays / windowDays) * 100));

  // Monthly Revenue vs Expenses (last 6 months based on booking dateISO)
  const monthlySeries = useMemo(() => {
    const today = new Date(getTodayISO());
    const months: Array<{ key: string; label: string; revenue: number; expenses: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
      months.push({ key, label, revenue: 0, expenses: 0 });
    }
    const map = new Map(months.map((m) => [m.key, m]));
    for (const b of bookings) {
      if (b.status === "Cancelled" || !b.dateISO) continue;
      const m = map.get(b.dateISO.slice(0, 7));
      if (m) m.revenue += b.paid || 0;
    }
    // Distribute expenses into the current month if dateLabel lacks ISO
    const currentBucket = months[months.length - 1];
    if (currentBucket) {
      currentBucket.expenses = expenses.reduce((s, e) => s + e.amount, 0);
    }
    return months;
  }, [bookings, expenses]);

  const maxChartVal = useMemo(
    () => Math.max(1000, ...monthlySeries.map((m) => Math.max(m.revenue, m.expenses))),
    [monthlySeries]
  );

  // Event type breakdown
  const eventBreakdown = useMemo(() => {
    const counts = new Map<string, { count: number; rent: number }>();
    for (const b of filteredBookings) {
      const key = b.eventType || "Other";
      const cur = counts.get(key) || { count: 0, rent: 0 };
      cur.count += 1;
      cur.rent += b.isFreeUse ? 0 : b.rent;
      counts.set(key, cur);
    }
    return Array.from(counts.entries())
      .map(([type, v]) => ({ type, ...v }))
      .sort((a, b) => b.count - a.count);
  }, [filteredBookings]);

  const totalDeductions = useMemo(
    () => refunds.reduce((s, r) => s + r.deductionAmount, 0),
    [refunds]
  );
  const totalHeldDeposits = useMemo(
    () => refunds.reduce((s, r) => s + r.heldAmount, 0),
    [refunds]
  );
  const openTicketsCount = useMemo(
    () => tickets.filter((t) => t.status !== "Completed").length,
    [tickets]
  );
  const totalMaintEst = useMemo(
    () => tickets.reduce((s, t) => s + t.estimatedCost, 0),
    [tickets]
  );

  if (role !== "admin") {
    return (
      <PageShell title="Summary & Analytics" subtitle="Monthly hall summary and financial KPIs">
        <div className="bg-white rounded-2xl border border-[#EFE4CC] p-8 max-w-lg text-center space-y-3 mx-auto">
          <ShieldAlert className="w-10 h-10 text-[#C9971C] mx-auto" />
          <h2 className="text-[18px] font-bold text-[#0B2A5B]">Admin Access Only</h2>
          <p className="text-[13.5px] text-[#5B6474]">
            Analytics and financial performance dashboards are restricted to Admin users.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B2A5B] text-white text-[13px] font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell
      title="Summary & Analytics"
      subtitle="Hall occupancy, revenue trends, event breakdown, and operational KPIs."
      rightSlot={
        <div className="flex flex-wrap items-center gap-1.5 bg-white border border-[#EFE4CC] rounded-xl p-1">
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPeriod(opt.id)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-bold cursor-pointer transition-colors ${
                period === opt.id
                  ? "bg-[#0B2A5B] text-white"
                  : "text-[#5B6474] hover:text-[#0B2A5B]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      }
    >
      {/* Top 4 KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="bg-white rounded-2xl border border-[#EFE4CC] p-3.5 sm:p-5 shadow-2xs">
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#5B6474]">
            <span>Total Collections</span>
            <IndianRupee className="w-4 h-4 text-[#15803D]" />
          </div>
          <div className="notranslate text-[26px] font-extrabold text-[#15803D] mt-1">
            ₹{totalCollected.toLocaleString("en-IN")}
          </div>
          <div className="text-[11.5px] text-[#5B6474] mt-1">
            From {filteredBookings.length} active booking(s)
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EFE4CC] p-5 shadow-2xs">
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#5B6474]">
            <span>Total Expenses</span>
            <TrendingUp className="w-4 h-4 text-[#C62828]" />
          </div>
          <div className="notranslate text-[26px] font-extrabold text-[#C62828] mt-1">
            ₹{totalExpenses.toLocaleString("en-IN")}
          </div>
          <div className="text-[11.5px] text-[#5B6474] mt-1">
            {expenses.length} recorded expense(s)
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EFE4CC] p-5 shadow-2xs">
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#5B6474]">
            <span>Net Cash Surplus</span>
            <BarChart3 className="w-4 h-4 text-[#0B2A5B]" />
          </div>
          <div
            className={`notranslate text-[26px] font-extrabold mt-1 ${
              netSurplus >= 0 ? "text-[#0B2A5B]" : "text-[#C62828]"
            }`}
          >
            ₹{netSurplus.toLocaleString("en-IN")}
          </div>
          <div className="text-[11.5px] text-[#5B6474] mt-1">
            Avg rent/booking: ₹{avgBookingValue.toLocaleString("en-IN")}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EFE4CC] p-5 shadow-2xs">
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#5B6474]">
            <span>Booked Hall Days</span>
            <CalendarDays className="w-4 h-4 text-[#C9971C]" />
          </div>
          <div className="text-[26px] font-extrabold text-[#0B2A5B] mt-1">
            {groundBookedDays + bothBookedDays} days
          </div>
          <div className="text-[11.5px] text-[#5B6474] mt-1">
            {groundOccupancyPct}% overall hall utilization
          </div>
        </div>
      </div>

      {/* Revenue vs Expenses Chart + Hall Occupancy Rings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 bg-white rounded-2xl border border-[#EFE4CC] p-5 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-extrabold text-[#0B2A5B]">
                6-Month Collections vs Expenses
              </h2>
              <p className="text-[12px] text-[#5B6474]">
                Monthly booking collections compared against operational expenses
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11.5px] font-bold">
              <span className="inline-flex items-center gap-1.5 text-[#0B2A5B]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#0B2A5B]" />
                Collections
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#8A6200]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#E2B544]" />
                Expenses
              </span>
            </div>
          </div>

          <div className="h-56 flex items-end gap-3 pt-4 border-b border-[#EFE4CC] pb-2">
            {monthlySeries.map((m) => {
              const revH = Math.max(4, Math.round((m.revenue / maxChartVal) * 165));
              const expH = Math.max(4, Math.round((m.expenses / maxChartVal) * 165));
              return (
                <div key={m.key} className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
                  <div className="w-full flex items-end justify-center gap-1.5 h-[170px]">
                    <div
                      title={`Collections: ₹${m.revenue.toLocaleString("en-IN")}`}
                      style={{ height: `${m.revenue > 0 ? revH : 4}px` }}
                      className="w-5 sm:w-7 rounded-t-md bg-[#0B2A5B] transition-all"
                    />
                    <div
                      title={`Expenses: ₹${m.expenses.toLocaleString("en-IN")}`}
                      style={{ height: `${m.expenses > 0 ? expH : 4}px` }}
                      className="w-5 sm:w-7 rounded-t-md bg-[#E2B544] transition-all"
                    />
                  </div>
                  <div className="text-[11px] font-bold text-[#5B6474] truncate">{m.label}</div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white rounded-2xl border border-[#EFE4CC] p-5 space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 text-[#0B2A5B] font-extrabold text-[16px]">
            <Building2 className="w-4 h-4 text-[#C9971C]" />
            <h2>Hall Occupancy Breakdown</h2>
          </div>

          <div className="space-y-3">
            <OccupancyRing
              label="Ground Floor Utilization"
              percent={groundOccupancyPct}
              sublabel={`${groundBookedDays + bothBookedDays} day(s) booked across window`}
              color="#0B2A5B"
            />
            <OccupancyRing
              label="Ground + First Floor (Full Venue)"
              percent={fullHallPct}
              sublabel={`${bothBookedDays} full-venue booking day(s)`}
              color="#C9971C"
            />
          </div>
        </section>
      </div>

      {/* Event Type Breakdown + Deposit/Maintenance Health */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 bg-white rounded-2xl border border-[#EFE4CC] p-5 space-y-4 shadow-2xs">
          <h2 className="text-[16px] font-extrabold text-[#0B2A5B]">Event Type Breakdown</h2>
          {eventBreakdown.length === 0 ? (
            <p className="text-[13px] text-[#5B6474]">No bookings in this period.</p>
          ) : (
            <div className="space-y-3">
              {eventBreakdown.map((ev) => {
                const pct =
                  filteredBookings.length > 0
                    ? Math.round((ev.count / filteredBookings.length) * 100)
                    : 0;
                return (
                  <div key={ev.type} className="space-y-1">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-bold text-[#0B2A5B]">{ev.type}</span>
                      <span className="text-[#5B6474] font-semibold">
                        {ev.count} booking(s) · ₹{ev.rent.toLocaleString("en-IN")} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#FAF5EB] overflow-hidden">
                      <div
                        style={{ width: `${Math.max(4, pct)}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-[#0B2A5B] to-[#E2B544]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white rounded-2xl border border-[#EFE4CC] p-5 space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 text-[#0B2A5B] font-extrabold text-[16px]">
            <Wrench className="w-4 h-4 text-[#C9971C]" />
            <h2>Deposits &amp; Maintenance Health</h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE4CC] p-3.5">
              <div className="text-[11.5px] font-semibold text-[#5B6474]">Held Deposits</div>
              <div className="notranslate text-[18px] font-extrabold text-[#0B2A5B] mt-0.5">
                ₹{totalHeldDeposits.toLocaleString("en-IN")}
              </div>
            </div>
            <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE4CC] p-3.5">
              <div className="text-[11.5px] font-semibold text-[#5B6474]">
                Deductions Recovered
              </div>
              <div className="notranslate text-[18px] font-extrabold text-[#15803D] mt-0.5">
                ₹{totalDeductions.toLocaleString("en-IN")}
              </div>
            </div>
            <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE4CC] p-3.5">
              <div className="text-[11.5px] font-semibold text-[#5B6474]">Open Repair Tickets</div>
              <div className="text-[18px] font-extrabold text-[#8A6200] mt-0.5">
                {openTicketsCount} / {tickets.length}
              </div>
            </div>
            <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE4CC] p-3.5">
              <div className="text-[11.5px] font-semibold text-[#5B6474]">Repair Est. Total</div>
              <div className="notranslate text-[18px] font-extrabold text-[#0B2A5B] mt-0.5">
                ₹{totalMaintEst.toLocaleString("en-IN")}
              </div>
            </div>
          </div>

          <div className="pt-1 flex justify-end">
            <Link
              href="/reports"
              className="tap text-[13px] font-bold text-[#0B2A5B] hover:text-[#C9971C] underline-offset-2 hover:underline"
            >
              Open Detailed Reports &amp; CSV Export →
            </Link>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
