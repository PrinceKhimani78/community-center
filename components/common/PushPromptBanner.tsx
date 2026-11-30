"use client";

import React, { useEffect, useState } from "react";
import { BellRing, X } from "lucide-react";
import { ensurePushSubscribedSilently, subscribeToPushNotifications } from "@/lib/utils/push";

const DISMISS_KEY = "valibhoy_push_prompt_dismissed";

export default function PushPromptBanner() {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("Notification" in window) ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }
    if (Notification.permission === "granted") {
      void ensurePushSubscribedSilently();
      return;
    }
    if (Notification.permission !== "default") return;
    try {
      if (window.localStorage.getItem(DISMISS_KEY) === "1") return;
    } catch {
      // Ignore storage access errors
    }
    setVisible(true);
  }, []);

  const handleDismiss = () => {
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage access errors
    }
    setVisible(false);
  };

  const handleAllow = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await subscribeToPushNotifications();
      if (res.ok) {
        setStatusMsg(res.message);
        setTimeout(() => setVisible(false), 1800);
      } else {
        setStatusMsg(res.message);
        if (res.permission === "denied") {
          handleDismiss();
        }
      }
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Could not enable notifications.");
    } finally {
      setBusy(false);
    }
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Enable push notifications"
      className="no-print mb-4 rounded-2xl border border-[#E2B544] bg-white px-4 py-3.5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-up"
    >
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-[#0B2A5B] text-[#E2B544] flex items-center justify-center shrink-0">
          <BellRing className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="text-[14px] font-bold text-[#0B2A5B]">
            Allow Push Notifications?
          </div>
          <p className="text-[12.5px] text-[#475569] leading-snug">
            {statusMsg ||
              "Get instant alerts on this device for new bookings, staff logins, approvals, and repairs."}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
        <button
          type="button"
          onClick={handleDismiss}
          className="px-3.5 py-2 min-h-[44px] rounded-xl border border-[#EFE4CC] text-[12.5px] font-bold text-[#475569] hover:bg-[#FAF5EB] cursor-pointer"
        >
          Not Now
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleAllow()}
          className="interactive-btn px-4 py-2 min-h-[44px] rounded-xl bg-[#0B2A5B] text-white text-[12.5px] font-bold hover:bg-[#071D44] disabled:opacity-60 cursor-pointer"
        >
          {busy ? "Enabling..." : "Allow Notifications"}
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss notification prompt"
          className="p-2 min-w-[40px] min-h-[40px] rounded-lg text-[#475569] hover:bg-[#FAF5EB] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
