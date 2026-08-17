import Link from "next/link";
import { FiCheckCircle } from "react-icons/fi";

export default function SellerPendingPage() {
  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12 sm:px-6">
      <div className="w-full max-w-md rounded-card bg-navy-900 p-8 text-center shadow-neu-in">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success shadow-neu-out">
          <FiCheckCircle className="text-3xl" />
        </span>
        <h1 className="mt-5 font-heading text-2xl font-bold tracking-tight text-white">
          Application under review
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-gray-300">
          Thanks for applying to become a KGSTORE seller. Our team is
          verifying your details — you&apos;ll be notified once your store is
          approved.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <Link
            href="/"
            className="rounded-xl bg-gold-500 px-4 py-3 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
          >
            Back to Home
          </Link>
          <Link
            href="/auth?tab=seller"
            className="rounded-xl bg-navy-800 px-4 py-3 text-sm font-medium text-gray-300 shadow-neu-out transition-all hover:text-gold-400 hover:shadow-neu-in"
          >
            View Application
          </Link>
        </div>
      </div>
    </main>
  );
}