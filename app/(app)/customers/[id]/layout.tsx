import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Customer Profile · Valibhoy Community Centre",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
