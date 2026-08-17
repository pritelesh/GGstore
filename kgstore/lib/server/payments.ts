import { createHash, createHmac, randomBytes } from "crypto";
import type { OrderDto } from "@/lib/types";

export type PaymentProvider = "bkash" | "nagad";

export interface PaymentIntent {
  provider: PaymentProvider;
  orderId: string;
  gatewayPaymentId: string;
  redirectUrl: string;
  /** true when no real gateway credentials are configured (dev/sandbox mode). */
  simulated: boolean;
}

const BASE_URL = process.env.APP_BASE_URL ?? "";

/* ------------------------------------------------------------------ */
/* bKash — Tokenized Checkout API (sandbox first)                      */
/* ------------------------------------------------------------------ */

const BKASH_BASE =
  process.env.BKASH_BASE_URL ?? "https://tokenized.sandbox.bka.sh/v1.2.0-beta";
const BKASH_APP_KEY = process.env.BKASH_APP_KEY ?? "";
const BKASH_APP_SECRET = process.env.BKASH_APP_SECRET ?? "";

export function bkashConfigured(): boolean {
  return Boolean(BKASH_APP_KEY && BKASH_APP_SECRET);
}

async function bkashHeaders(extra: Record<string, string> = {}) {
  return {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-APP-Key": BKASH_APP_KEY,
    ...extra,
  };
}

async function bkashGrantToken(): Promise<string> {
  const res = await fetch(`${BKASH_BASE}/tokenized/checkout/token/grant`, {
    method: "POST",
    headers: await bkashHeaders(),
    body: JSON.stringify({ app_key: BKASH_APP_KEY, app_secret: BKASH_APP_SECRET }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.id_token) {
    throw new Error(data?.statusMessage ?? "bKash token grant failed");
  }
  return String(data.id_token);
}

export async function bkashCreatePayment(input: {
  order: OrderDto;
  callbackUrl: string;
}): Promise<PaymentIntent> {
  const { order, callbackUrl } = input;
  if (!bkashConfigured()) {
    return {
      provider: "bkash",
      orderId: order.id,
      gatewayPaymentId: `sim-${randomBytes(6).toString("hex")}`,
      redirectUrl: callbackUrl.includes("?")
        ? `${callbackUrl}&simulated=1`
        : `${callbackUrl}?simulated=1`,
      simulated: true,
    };
  }

  const token = await bkashGrantToken();
  const res = await fetch(`${BKASH_BASE}/tokenized/checkout/create`, {
    method: "POST",
    headers: await bkashHeaders({ Authorization: token }),
    body: JSON.stringify({
      mode: "0011",
      payerReference: order.customer.phone || "01700000000",
      callbackURL: callbackUrl,
      amount: order.total.toFixed(2),
      currency: "BDT",
      intent: "sale",
      merchantInvoiceNumber: order.orderNumber,
    }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.paymentID || !data?.bkashURL) {
    throw new Error(data?.statusMessage ?? "bKash create payment failed");
  }
  return {
    provider: "bkash",
    orderId: order.id,
    gatewayPaymentId: String(data.paymentID),
    redirectUrl: String(data.bkashURL),
    simulated: false,
  };
}

export async function bkashExecutePayment(paymentId: string): Promise<boolean> {
  if (!bkashConfigured()) return true;
  const token = await bkashGrantToken();
  const res = await fetch(`${BKASH_BASE}/tokenized/checkout/execute`, {
    method: "POST",
    headers: await bkashHeaders({ Authorization: token }),
    body: JSON.stringify({ paymentID: paymentId }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => null);
  return res.ok && data?.transactionStatus === "Completed";
}

/* ------------------------------------------------------------------ */
/* Nagad — signature-based check-out API (env driven)                  */
/* ------------------------------------------------------------------ */

const NAGAD_ACCOUNT_EMAIL = process.env.NAGAD_ACCOUNT_EMAIL ?? "";
const NAGAD_ACCOUNT_PASSWORD = process.env.NAGAD_ACCOUNT_PASSWORD ?? "";
const NAGAD_MERCHANT_ID = process.env.NAGAD_MERCHANT_ID ?? "";
const NAGAD_MERCHANT_NUMBER = process.env.NAGAD_MERCHANT_NUMBER ?? "";
const NAGAD_BASE =
  process.env.NAGAD_BASE_URL ??
  "http://sandbox.mynagad.com:10080/remote-payment-gateway-1.0/api/v3";
const NAGAD_PRIVATE_KEY = process.env.NAGAD_PRIVATE_KEY ?? "";

/** Accepted by many Nagad sandbox setups; plain digest fallback included. */
function nagadSignature(body: string): string {
  if (NAGAD_PRIVATE_KEY) {
    return createHmac("sha512", NAGAD_PRIVATE_KEY).update(body).digest("base64");
  }
  return createHash("sha512").update(body).digest("base64");
}

export function nagadConfigured(): boolean {
  return Boolean(NAGAD_MERCHANT_ID && NAGAD_MERCHANT_NUMBER && NAGAD_ACCOUNT_EMAIL);
}

export async function nagadCreatePayment(input: {
  order: OrderDto;
  callbackUrl: string;
}): Promise<PaymentIntent> {
  const { order, callbackUrl } = input;
  if (!nagadConfigured()) {
    return {
      provider: "nagad",
      orderId: order.id,
      gatewayPaymentId: `sim-${randomBytes(6).toString("hex")}`,
      redirectUrl: callbackUrl.includes("?")
        ? `${callbackUrl}&simulated=1`
        : `${callbackUrl}?simulated=1`,
      simulated: true,
    };
  }

  const orderId = `${order.orderNumber}T`;
  const sensitiveBody = JSON.stringify([
    {
      merchantId: NAGAD_MERCHANT_ID,
      orderId,
      currencyCode: "050",
      amount: order.total.toFixed(2),
      chk: `${NAGAD_MERCHANT_NUMBER}${order.total.toFixed(2)}050`,
    },
  ]);
  const sensitiveData = Buffer.from(sensitiveBody, "utf8").toString("base64");
  const signature = nagadSignature(sensitiveData);

  const res = await fetch(
    `${NAGAD_BASE}/checkout/initialize/${NAGAD_MERCHANT_ID}/${orderId}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-KM-IP-V2": NAGAD_MERCHANT_ID,
        "X-KM-IP-V3": NAGAD_ACCOUNT_PASSWORD,
        "X-KM-API-Version": "v-0.2.0",
      },
      body: JSON.stringify({
        merchantId: NAGAD_MERCHANT_ID,
        merchantCallbackURL: callbackUrl,
        sensitiveData,
        signature,
      }),
      cache: "no-store",
    }
  );
  const data = await res.json().catch(() => null);
  const url = data?.callBackUrl ?? data?.callbackUrl;
  if (!res.ok || !url) {
    throw new Error(data?.error?.message ?? "Nagad initialize payment failed");
  }
  return {
    provider: "nagad",
    orderId: order.id,
    gatewayPaymentId: orderId,
    redirectUrl: String(url),
    simulated: false,
  };
}

export async function nagadVerifyPayment(paymentRefId: string): Promise<boolean> {
  if (!nagadConfigured()) return true;
  const res = await fetch(`${NAGAD_BASE}/verify/payment/${paymentRefId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "X-KM-IP-V2": NAGAD_MERCHANT_ID,
      "X-KM-IP-V3": NAGAD_ACCOUNT_PASSWORD,
      "X-KM-API-Version": "v-0.2.0",
    },
    cache: "no-store",
  });
  const data = await res.json().catch(() => null);
  return res.ok && data?.paymentExecuteResponse?.statusCode !== "FAILED";
}

/* ------------------------------------------------------------------ */
/* Shared                                                              */
/* ------------------------------------------------------------------ */

export function absoluteUrl(path: string): string {
  if (path.startsWith("http")) return path;
  return `${BASE_URL.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}