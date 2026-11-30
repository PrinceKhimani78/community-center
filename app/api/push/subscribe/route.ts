import { proxyBackendJson } from "@/lib/api/backend";

export async function POST(request: Request) {
  const body = await request.json();
  return proxyBackendJson("/api/push/subscribe", { method: "POST", body });
}
