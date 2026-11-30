import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#FAF5EB] flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl border border-[#EFE4CC] shadow-sm p-8 max-w-md w-full text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#FAF5EB] border border-[#EFE4CC] text-[#0B2A5B] flex items-center justify-center mx-auto">
          <Compass className="w-6 h-6 text-[#C9971C]" />
        </div>
        <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#C9971C]">
          404 · Page Not Found
        </div>
        <h1 className="text-[22px] font-extrabold text-[#0B2A5B]">
          This page could not be found
        </h1>
        <p className="text-[13.5px] text-[#475569]">
          The link may be outdated or the record does not exist.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B2A5B] text-white text-[13.5px] font-bold hover:bg-[#071D44] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
      </div>
    </div>
  );
}
