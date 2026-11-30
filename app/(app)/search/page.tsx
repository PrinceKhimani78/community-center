"use client";

import React from "react";
import PageShell from "@/components/common/PageShell";
import GlobalSearchPanel from "@/components/features/GlobalSearchView";

export default function GlobalSearchPage() {
  return (
    <PageShell
      title="Global Search"
      subtitle="Quickly find bookings, customers, payments, maintenance tickets, and deposit refunds."
    >
      <div className="bg-white rounded-2xl border border-[#EFE4CC] p-5 shadow-2xs">
        <GlobalSearchPanel autoFocus />
      </div>
    </PageShell>
  );
}
