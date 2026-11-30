import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { DashboardProvider } from "@/lib/context/DashboardContext";

export const instant = false;

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("valibhoy_session");

  if (!sessionCookie?.value) {
    redirect("/login");
  }

  let role: "manager" | "admin" = "manager";
  let systemRole: "admin" | "manager" | "accountant" | "staff" = "manager";
  let userId = "manager";

  try {
    const parsed = JSON.parse(sessionCookie.value);
    const rawRole = String(parsed.role || "manager").toLowerCase();
    systemRole =
      rawRole === "admin" || rawRole === "accountant" || rawRole === "staff"
        ? rawRole
        : "manager";
    role = systemRole === "admin" ? "admin" : "manager";
    userId = parsed.userId || systemRole;
  } catch {
    role = sessionCookie.value === "admin" ? "admin" : "manager";
    systemRole = role;
    userId = role;
  }

  return (
    <DashboardProvider initialRole={role} initialSystemRole={systemRole} initialUserId={userId}>
      <div
        style={{ backgroundColor: "#FAF5EB" }}
        className="min-h-screen flex font-sans text-ink antialiased"
      >
        {/* Responsive Sidebar */}
        <Sidebar />

        {/* Content Area with Topbar */}
        <div className="flex-1 flex flex-col min-w-0">
          <Topbar />
          <main style={{ backgroundColor: "#FAF5EB" }} className="flex-1 pb-20 lg:pb-0 print:pb-0 print:bg-white">
            {children}
          </main>
        </div>

        <MobileBottomNav />
      </div>
    </DashboardProvider>
  );
}
