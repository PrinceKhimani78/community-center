import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { backendFetch, getSessionPayload, isBackendConfigured } from "@/lib/api/backend";

export async function POST() {
  const session = await getSessionPayload();
  if (isBackendConfigured() && session?.token) {
    try {
      await backendFetch("/api/auth/logout", {
        method: "POST",
        token: session.token,
      });
    } catch {
      // Always clear local session cookie even if backend audit log call fails
    }
  }

  const cookieStore = await cookies();
  cookieStore.delete("valibhoy_session");
  return NextResponse.json({ success: true, message: "Logged out successfully" });
}

export async function GET() {
  const cookieStore = await cookies();
  cookieStore.delete("valibhoy_session");
  return NextResponse.redirect(new URL("/login", "http://localhost:3000"));
}
