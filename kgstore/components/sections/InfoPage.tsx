import Link from "next/link";
import type { ReactNode } from "react";

export default function InfoPage({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center rounded-full border border-gold-500/40 bg-white/5 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.3em] text-gray-300">
          {eyebrow}
        </span>
        <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {title}
        </h1>
      </div>
      <div className="mt-8 space-y-6 rounded-card border border-white/10 bg-navy-800 p-6 shadow-neu-out sm:p-8">
        {children}
      </div>
      <div className="mt-6 text-center">
        <Link
          href="/"
          className="text-sm font-medium text-gold-400 transition-colors hover:text-gold-500"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}