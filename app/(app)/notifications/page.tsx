"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckSquare,
  Bell,
  BellRing,
  Wallet,
  CalendarDays,
  Wrench,
  CheckCheck,
  ArrowRight,
  MapPin,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { useDashboard } from "@/lib/context/DashboardContext";
import PageShell from "@/components/common/PageShell";
import TabBar, { TabItem } from "@/components/common/TabBar";
import ActionList from "@/components/dashboard/ActionList";

type NotifTab = "todo" | "All" | "Attendance" | "Money" | "Bookings" | "Repairs";

export default function NotificationsPage() {
  const {
    role,
    notifications,
    actionCount,
    unreadAlertCount,
    markAllNotificationsRead,
    toggleNotificationRead,
  } = useDashboard();
  const isAdmin = role === "admin";
  const [selectedTab, setSelectedTab] = useState<NotifTab | null>(null);
  const activeTab: NotifTab = isAdmin ? (selectedTab ?? "All") : "todo";
  const [pushState, setPushState] = useState<"idle" | "enabled" | "unsupported" | "denied">("idle");
  const [pushBusy, setPushBusy] = useState(false);
  const [pushMsg, setPushMsg] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window) || !("serviceWorker" in navigator)) {
      setPushState("unsupported");
      return;
    }
    if (Notification.permission === "denied") {
      setPushState("denied");
      return;
    }
    if (Notification.permission === "granted") {
      navigator.serviceWorker.getRegistration("/sw.js").then((reg) => {
        if (reg) {
          reg.pushManager.getSubscription().then((sub) => {
            if (sub) setPushState("enabled");
          });
        }
      });
    }
  }, []);

  const handleEnablePush = async () => {
    setPushBusy(true);
    setPushMsg(null);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        setPushState("denied");
        setPushMsg("Notification permission was not granted.");
        return;
      }
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const keyRes = await fetch("/api/push/vapid-public-key", { cache: "no-store" });
      const keyData = await keyRes.json().catch(() => null);
      if (!keyRes.ok || !keyData?.publicKey) {
        throw new Error("Could not fetch push key from server.");
      }

      const padding = "=".repeat((4 - (keyData.publicKey.length % 4)) % 4);
      const base64 = (keyData.publicKey + padding).replace(/-/g, "+").replace(/_/g, "/");
      const rawData = window.atob(base64);
      const appServerKey = new Uint8Array(rawData.length);
      for (let i = 0; i < rawData.length; ++i) {
        appServerKey[i] = rawData.charCodeAt(i);
      }

      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: appServerKey,
      });

      const subRes = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: sub.toJSON() }),
      });
      if (!subRes.ok) {
        throw new Error("Could not register push subscription.");
      }
      setPushState("enabled");
      setPushMsg("Push notifications enabled on this device!");
    } catch (err) {
      setPushMsg(err instanceof Error ? err.message : "Failed to enable push notifications.");
    } finally {
      setPushBusy(false);
    }
  };

  const filtered = notifications.filter(
    (n) => activeTab === "All" || n.category === activeTab
  );

  const tabs: TabItem<NotifTab>[] = isAdmin
    ? [
        { id: "All", label: "All Alerts", icon: Bell, count: notifications.length },
        {
          id: "Attendance",
          label: "Geo-fence & Attendance",
          icon: MapPin,
          count: notifications.filter((n) => n.category === "Attendance").length,
        },
        {
          id: "Money",
          label: "Money",
          icon: Wallet,
          count: notifications.filter((n) => n.category === "Money").length,
        },
        {
          id: "Bookings",
          label: "Bookings",
          icon: CalendarDays,
          count: notifications.filter((n) => n.category === "Bookings").length,
        },
        {
          id: "Repairs",
          label: "Repairs",
          icon: Wrench,
          count: notifications.filter((n) => n.category === "Repairs").length,
        },
        { id: "todo", label: "To-Do List", icon: CheckSquare, count: actionCount },
      ]
    : [{ id: "todo", label: "To-Do List", icon: CheckSquare, count: actionCount }];

  return (
    <PageShell
      title={isAdmin ? "Admin Alerts & To-Do" : "To-Do List"}
      subtitle={
        isAdmin
          ? `${unreadAlertCount} unread alert(s) · ${actionCount} task(s) pending`
          : `${actionCount} task(s) pending · System & geo-fence alerts go directly to Admin`
      }
      rightSlot={
        isAdmin && activeTab !== "todo" && unreadAlertCount > 0 ? (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            style={{ minHeight: "42px" }}
            className="interactive-btn px-4 py-2 rounded-xl bg-white border border-[#E2B544] text-[#0B2A5B] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCheck className="w-4 h-4 text-[#15803D]" />
            <span>Mark All Read</span>
          </button>
        ) : undefined
      }
    >
      {/* Real-Time Phone & Browser Push Notifications Card */}
      <div className="mb-3 rounded-2xl bg-white border border-[#EFE4CC] p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#FAF5EB] border border-[#EFE4CC] text-[#0B2A5B] flex items-center justify-center shrink-0">
            <BellRing className="w-4 h-4 text-[#C9971C]" />
          </div>
          <div className="min-w-0">
            <div className="text-[13.5px] font-bold text-[#0B2A5B]">
              Phone &amp; Browser Push Notifications
            </div>
            <div className="text-[12px] text-[#475569]">
              {pushState === "enabled"
                ? "Active — you will receive instant alerts for logins, bookings, payments & repairs."
                : pushState === "denied"
                  ? "Blocked in browser settings. Allow notifications in site settings to enable."
                  : pushState === "unsupported"
                    ? "Live in-app toast alerts are active. (On iPhone, add this app to Home Screen first for push alerts.)"
                    : "Get instant alerts on this phone or computer whenever someone logs in, books, or submits a request."}
            </div>
            {pushMsg && <div className="text-[12px] font-semibold text-[#15803D] mt-1">{pushMsg}</div>}
          </div>
        </div>
        {pushState === "idle" && (
          <button
            type="button"
            disabled={pushBusy}
            onClick={handleEnablePush}
            style={{ minHeight: "40px" }}
            className="interactive-btn px-4 py-2 rounded-xl bg-[#0B2A5B] text-white text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {pushBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BellRing className="w-3.5 h-3.5 text-[#E2B544]" />}
            <span>{pushBusy ? "Enabling..." : "Enable Push Alerts"}</span>
          </button>
        )}
      </div>

      {!isAdmin && (
        <div className="mb-4 px-4 py-3 rounded-2xl bg-[#FAF7F2] border border-[#EFE4CC] text-[13px] text-[#0B2A5B] flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#C9971C] shrink-0" />
          <span>
            All alerts (Geo-fence violations, attendance check-ins, payment alerts, bookings &amp; repairs) are delivered to <strong>Admin</strong>.
          </span>
        </div>
      )}

      <TabBar
        tabs={tabs}
        activeTab={activeTab}
        onChange={setSelectedTab}
        ariaLabel="Notification tabs"
      />

      <div key={activeTab} className="animate-tab-enter space-y-3">
        {activeTab === "todo" ? (
          <ActionList />
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#EFE4CC] p-8 text-center text-[13.5px] text-[#5B6474]">
            No alerts in this category yet.
          </div>
        ) : (
          filtered.map((n, idx) => (
            <div
              key={n.id}
              style={{
                backgroundColor: n.unread ? "#FFFFFF" : "#FAF7F2",
                border: n.unread
                  ? "1.5px solid rgba(226, 181, 68, 0.55)"
                  : "1px solid #EFE4CC",
                borderRadius: "16px",
                padding: "16px 20px",
                animationDelay: `${idx * 35}ms`,
              }}
              className="interactive-row animate-fade-up flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <span
                  className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                    n.unread ? "bg-[#C9971C] animate-pulse" : "bg-slate-300"
                  }`}
                />
                <div>
                  <h3 className="font-bold text-[#0B2A5B] text-[15px]">{n.title}</h3>
                  <p className="text-[13.5px] text-[#5B6474] mt-0.5">{n.detail}</p>
                  <span className="text-[11.5px] text-[#78716C] mt-1 inline-block">
                    {n.category} · {n.timeLabel}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleNotificationRead(n.id)}
                  className="px-3 py-1.5 rounded-lg text-[12px] font-semibold bg-[#FAF5EB] border border-[#EFE4CC] text-[#0B2A5B] cursor-pointer hover:border-[#E2B544]"
                >
                  {n.unread ? "Mark Read" : "Unread"}
                </button>
                <Link
                  href={n.href}
                  style={{ minHeight: "40px" }}
                  className="interactive-btn px-3.5 py-2 rounded-xl bg-[#0B2A5B] text-white text-[13px] font-semibold inline-flex items-center gap-1"
                >
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </PageShell>
  );
}
