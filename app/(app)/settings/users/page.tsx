"use client";

import React from "react";
import AdminHub from "@/components/features/AdminHub";

export default function SettingsUsersPage() {
  return (
    <AdminHub
      initialTab="users"
      title="Users & Roles"
      subtitle="View Admin, Manager, Accountant & Staff accounts and manage permissions."
    />
  );
}
