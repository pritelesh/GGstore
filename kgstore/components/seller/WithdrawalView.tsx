"use client";

import { useEffect, useState } from "react";
import { FiCreditCard, FiDollarSign, FiDownload } from "react-icons/fi";
import { useSellerStore } from "@/store/seller";
import { formatBDT } from "@/lib/orders";
import { WithdrawalBadge } from "./SellerBadges";

const WITHDRAWAL_METHODS = [
  { value: "bKash", placeholder: "01XXXXXXXXX" },
  { value: "Nagad", placeholder: "01XXXXXXXXX" },
  { value: "Bank Transfer", placeholder: "Account no + branch" },
];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function WithdrawalView() {
  const { stats, withdrawals, addWithdrawal } = useSellerStore();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("bKash");
  const [account, setAccount] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void useSellerStore.getState().hydrate();
  }, []);

  const handleSubmit = async () => {
    const next: Record<string, string> = {};
    const value = Number(amount);
    if (!amount || !Number.isFinite(value) || value < 500)
      next.amount = "Minimum withdrawal is ৳500.";
    else if (value > stats.balance)
      next.amount = "Amount exceeds your available balance.";
    if (!account.trim()) next.account = "Enter your receiver account number.";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    setSuccess(null);
    const ok = await addWithdrawal(value, method, account.trim());
    setBusy(false);
    if (ok) {
      setSuccess(`${formatBDT(value)} withdrawal requested via ${method}.`);
      setAmount("");
      setAccount("");
    } else {
      setErrors({ amount: "Withdrawal failed. Check your balance and try again." });
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
            Payouts
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Withdrawal
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Withdraw your earnings to your preferred wallet or bank.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-card border border-white/10 bg-navy-800 p-6 shadow-neu-out">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded bg-navy-700 shadow-neu-in text-gold-400">
              <FiDollarSign className="text-xl" />
            </span>
            <div>
              <p className="text-xs text-gray-400">Available Balance</p>
              <p className="font-heading text-2xl font-bold text-gold-400">
                {formatBDT(stats.balance)}
              </p>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-gray-500">
            Withdrawals are processed within 1–2 business days. Minimum
            withdrawal is ৳500.
          </p>
        </div>

        <div className="rounded-card border border-white/10 bg-navy-800 p-6 shadow-neu-out">
          <h2 className="flex items-center gap-2 font-heading font-bold text-white">
            <FiCreditCard className="text-gold-400" />
            Request Withdrawal
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-gray-400">
                Amount (৳)
              </span>
              <input
                type="number"
                min="500"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className={`w-full rounded bg-navy-900 px-4 py-3 text-sm text-white placeholder-gray-500 shadow-neu-in outline-none transition-colors focus:ring-2 focus:ring-gold-500/50 ${
                  errors.amount ? "ring-2 ring-danger/70" : ""
                }`}
              />
              {errors.amount && (
                <span className="mt-1 block text-xs text-danger">{errors.amount}</span>
              )}
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-gray-400">
                Method
              </span>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full rounded bg-navy-900 px-4 py-3 text-sm text-white shadow-neu-in outline-none focus:ring-2 focus:ring-gold-500/50"
              >
                {WITHDRAWAL_METHODS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.value}
                  </option>
                ))}
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-gray-400">
                Receiving account
              </span>
              <input
                type="text"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                placeholder={
                  WITHDRAWAL_METHODS.find((m) => m.value === method)?.placeholder
                }
                className={`w-full rounded bg-navy-900 px-4 py-3 text-sm text-white placeholder-gray-500 shadow-neu-in outline-none transition-colors focus:ring-2 focus:ring-gold-500/50 ${
                  errors.account ? "ring-2 ring-danger/70" : ""
                }`}
              />
              {errors.account && (
                <span className="mt-1 block text-xs text-danger">{errors.account}</span>
              )}
            </label>
          </div>
          {success && (
            <p className="mt-3 rounded bg-success/10 px-3 py-2 text-xs font-medium text-success">
              {success}
            </p>
          )}
          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={busy}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FiDollarSign className="text-base" />
            {busy ? "Submitting…" : "Request Withdrawal"}
          </button>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="font-heading text-lg font-bold text-white">
          Withdrawal History
        </h2>
        <div className="mt-4 overflow-hidden rounded-card border border-white/10 bg-navy-800 shadow-neu-out">
          {withdrawals.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <FiDownload className="text-3xl text-gray-600" />
              <p className="mt-3 text-sm font-medium text-white">
                No withdrawals yet
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Your withdrawal requests will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
                    <th className="px-5 py-3.5 font-medium">Request ID</th>
                    <th className="px-5 py-3.5 font-medium">Requested</th>
                    <th className="px-5 py-3.5 font-medium">Amount</th>
                    <th className="px-5 py-3.5 font-medium">Method</th>
                    <th className="px-5 py-3.5 font-medium">Account</th>
                    <th className="px-5 py-3.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {withdrawals.map((w) => (
                    <tr key={w.id} className="transition-colors hover:bg-white/[0.03]">
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-gold-400">
                        {w.id}
                      </td>
                      <td className="px-5 py-4 text-gray-400">
                        {formatDate(w.requestedAt)}
                      </td>
                      <td className="px-5 py-4 font-semibold text-white">
                        {formatBDT(w.amount)}
                      </td>
                      <td className="px-5 py-4 text-gray-300">{w.method}</td>
                      <td className="px-5 py-4 font-mono text-xs text-gray-400">
                        {w.account ?? "—"}
                      </td>
                      <td className="px-5 py-4">
                        <WithdrawalBadge status={w.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}