"use client";

import { useEffect, useState } from "react";
import { FiCheckCircle, FiClock, FiDollarSign, FiFilter } from "react-icons/fi";
import { useAdminStore, hydrateAdminStore } from "@/store/admin";
import { formatBDT } from "@/lib/orders";
import { AdminWithdrawalBadge } from "./AdminBadges";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function AdminWithdrawalsView() {
  const withdrawals = useAdminStore((s) => s.withdrawals);
  const markWithdrawalPaid = useAdminStore((s) => s.markWithdrawalPaid);
  const [busyId, setBusyId] = useState<string | null>(null);

  const pending = withdrawals.filter((w) => w.status === "Pending");
  const completed = withdrawals.filter((w) => w.status === "Completed");
  const pendingTotal = pending.reduce((sum, w) => sum + w.amount, 0);

  useEffect(() => {
    void hydrateAdminStore();
  }, []);

  const sorted = [...withdrawals].sort(
    (a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime()
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
            Marketplace · Payouts
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Withdrawals
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Approve and pay out vendor withdrawal requests.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-card border border-white/10 bg-navy-800 p-5 shadow-neu-out">
          <span className="flex h-10 w-10 items-center justify-center rounded bg-navy-700 text-amber-400 shadow-neu-in">
            <FiClock className="text-lg" />
          </span>
          <p className="mt-3 font-heading text-2xl font-bold text-white">
            {pending.length}
          </p>
          <p className="mt-1 text-xs text-gray-400">Pending requests</p>
        </div>
        <div className="rounded-card border border-white/10 bg-navy-800 p-5 shadow-neu-out">
          <span className="flex h-10 w-10 items-center justify-center rounded bg-navy-700 text-gold-400 shadow-neu-in">
            <FiDollarSign className="text-lg" />
          </span>
          <p className="mt-3 font-heading text-2xl font-bold text-gold-400">
            {formatBDT(pendingTotal)}
          </p>
          <p className="mt-1 text-xs text-gray-400">Pending payout amount</p>
        </div>
        <div className="rounded-card border border-white/10 bg-navy-800 p-5 shadow-neu-out">
          <span className="flex h-10 w-10 items-center justify-center rounded bg-navy-700 text-success shadow-neu-in">
            <FiCheckCircle className="text-lg" />
          </span>
          <p className="mt-3 font-heading text-2xl font-bold text-white">
            {completed.length}
          </p>
          <p className="mt-1 text-xs text-gray-400">Completed payouts</p>
        </div>
      </div>

      <div className="mt-8 overflow-hidden rounded-card border border-white/10 bg-navy-800 shadow-neu-out">
        {sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <FiFilter className="text-3xl text-gray-600" />
            <p className="mt-3 text-sm font-medium text-white">No withdrawals</p>
            <p className="mt-1 text-xs text-gray-500">
              Vendor payout requests will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-3.5 font-medium">Request ID</th>
                  <th className="px-5 py-3.5 font-medium">Vendor</th>
                  <th className="px-5 py-3.5 font-medium">Amount</th>
                  <th className="px-5 py-3.5 font-medium">Method</th>
                  <th className="px-5 py-3.5 font-medium">Account</th>
                  <th className="px-5 py-3.5 font-medium">Requested</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sorted.map((w) => (
                  <tr key={w.id} className="transition-colors hover:bg-white/[0.03]">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-gold-400">
                      {w.id}
                    </td>
                    <td className="px-5 py-4 font-medium text-white">{w.vendor}</td>
                    <td className="px-5 py-4 font-semibold text-white">
                      {formatBDT(w.amount)}
                    </td>
                    <td className="px-5 py-4 text-gray-300">{w.method}</td>
                    <td className="px-5 py-4 font-mono text-xs text-gray-400">
                      {w.account ?? "—"}
                    </td>
                    <td className="px-5 py-4 text-gray-400">
                      {formatDate(w.requestedAt)}
                    </td>
                    <td className="px-5 py-4">
                      <AdminWithdrawalBadge status={w.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      {w.status === "Pending" ? (
                        <button
                          type="button"
                          disabled={busyId === w.id}
                          onClick={async () => {
                            setBusyId(w.id);
                            await markWithdrawalPaid(w.id);
                            setBusyId(null);
                          }}
                          className="inline-flex items-center gap-1.5 rounded bg-success px-3.5 py-2 text-xs font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <FiCheckCircle className="text-sm" />
                          {busyId === w.id ? "Paying…" : "Mark as Paid"}
                        </button>
                      ) : (
                        <span className="text-xs text-gray-600">Paid out</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}