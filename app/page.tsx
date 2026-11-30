import { redirect } from "next/navigation";
import { getSessionPayload } from "@/lib/api/backend";

export default async function HomePage() {
  const session = await getSessionPayload();
  if (session) {
    redirect("/dashboard");
  }
  redirect("/login");
}
