import { NextResponse } from "next/server";
import { ensureStore, listWithdrawals } from "@/lib/server/store";
import { getSession } from "@/lib/server/auth";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? undefined;

  await ensureStore();
  const withdrawals =
    status === "Pending" || status === "Completed"
      ? listWithdrawals({ status })
      : listWithdrawals();

  return NextResponse.json({ ok: true, withdrawals });
}