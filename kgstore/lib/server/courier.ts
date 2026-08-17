import { randomBytes } from "crypto";
import type { OrderDto } from "@/lib/types";
import type { CourierProvider } from "@/lib/orders";
import { courierTrackUrl } from "@/lib/orders";

export interface CourierShipment {
  provider: CourierProvider;
  trackingId: string;
  trackingUrl: string;
  /** true when the courier API could not be reached (sandbox fallback). */
  simulated: boolean;
}

/* ------------------------------------------------------------------ */
/* Steadfast — order creation                                          */
/* ------------------------------------------------------------------ */

const STEADFAST_BASE =
  process.env.STEADFAST_BASE_URL ?? "https://portal.steadfast.com.bd/api/v1";
const STEADFAST_API_KEY = process.env.STEADFAST_API_KEY ?? "";
const STEADFAST_SECRET_KEY = process.env.STEADFAST_SECRET_KEY ?? "";

async function steadfastShipment(order: OrderDto): Promise<CourierShipment> {
  if (!STEADFAST_API_KEY || !STEADFAST_SECRET_KEY) {
    return simulatedShipment("Steadfast", order);
  }
  const res = await fetch(`${STEADFAST_BASE}/create_order`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Api-Key": STEADFAST_API_KEY,
      "Secret-Key": STEADFAST_SECRET_KEY,
    },
    body: JSON.stringify({
      invoice: order.orderNumber,
      recipient_name: order.customer.name,
      recipient_phone: order.customer.phone,
      recipient_address: order.customer.address,
      cod_amount: order.payment.method === "cod" ? order.total : 0,
      note: "KG Store order",
    }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => null);
  const trackingId = data?.consignment_id ?? data?.data?.consignment_id;
  if (!res.ok || !trackingId) {
    throw new Error(data?.errors?.[0]?.error ?? "Steadfast create order failed");
  }
  return {
    provider: "Steadfast",
    trackingId: String(trackingId),
    trackingUrl: courierTrackUrl({ name: "Steadfast", trackingId: String(trackingId) }) ?? "",
    simulated: false,
  };
}

/* ------------------------------------------------------------------ */
/* Pathao — bearer-token order creation                                */
/* ------------------------------------------------------------------ */

const PATHAO_BASE = process.env.PATHAO_BASE_URL ?? "https://api-hermes.pathao.com";
const PATHAO_CLIENT_ID = process.env.PATHAO_CLIENT_ID ?? "";
const PATHAO_CLIENT_SECRET = process.env.PATHAO_CLIENT_SECRET ?? "";
const PATHAO_USERNAME = process.env.PATHAO_USERNAME ?? "";
const PATHAO_PASSWORD = process.env.PATHAO_PASSWORD ?? "";

async function pathaoToken(): Promise<string> {
  const res = await fetch(`${PATHAO_BASE}/aladdin/api/v1/issue-token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: PATHAO_CLIENT_ID,
      client_secret: PATHAO_CLIENT_SECRET,
      username: PATHAO_USERNAME,
      password: PATHAO_PASSWORD,
      grant_type: "password",
    }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.access_token) {
    throw new Error(data?.detail ?? "Pathao token failed");
  }
  return String(data.access_token);
}

async function pathaoShipment(order: OrderDto): Promise<CourierShipment> {
  if (!PATHAO_CLIENT_ID || !PATHAO_CLIENT_SECRET) {
    return simulatedShipment("Pathao", order);
  }
  const token = await pathaoToken();
  const storeId = Number(process.env.PATHAO_STORE_ID ?? 0);
  const res = await fetch(`${PATHAO_BASE}/aladdin/api/v1/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      store_id: storeId,
      merchant_order_id: order.orderNumber,
      recipient_name: order.customer.name,
      recipient_phone: order.customer.phone,
      recipient_address: order.customer.address,
      recipient_city: order.customer.city,
      recipient_zone: order.customer.area,
      item_quantity: order.items.reduce((n, i) => n + i.quantity, 0),
      amount_to_collect: order.payment.method === "cod" ? order.total : 0,
      item_description: "KG Store order",
    }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => null);
  const trackingId = data?.data?.consignment_id;
  if (!res.ok || !trackingId) {
    throw new Error(data?.message ?? data?.detail ?? "Pathao create order failed");
  }
  return {
    provider: "Pathao",
    trackingId: String(trackingId),
    trackingUrl: courierTrackUrl({ name: "Pathao", trackingId: String(trackingId) }) ?? "",
    simulated: false,
  };
}

/* ------------------------------------------------------------------ */
/* RedX — API-key order creation                                       */
/* ------------------------------------------------------------------ */

const REDX_BASE =
  process.env.REDX_BASE_URL ?? "https://sandbox.redx.com.bd/api/v1.0.0-beta.1";
const REDX_API_KEY = process.env.REDX_API_KEY ?? "";
const REDX_API_SECRET = process.env.REDX_API_SECRET ?? "";

async function redxShipment(order: OrderDto): Promise<CourierShipment> {
  if (!REDX_API_KEY || !REDX_API_SECRET) {
    return simulatedShipment("RedX", order);
  }
  const res = await fetch(`${REDX_BASE}/parcel`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "API-Key": REDX_API_KEY,
      "API-Secret": REDX_API_SECRET,
    },
    body: JSON.stringify({
      customer_name: order.customer.name,
      customer_phone: order.customer.phone,
      customer_address: order.customer.address,
      merchant_invoice_id: order.orderNumber,
      cash_collection_amount: order.payment.method === "cod" ? order.total : 0,
      max_weight: "1",
      parcel_details_json: order.items
        .map((i) => `${i.name} x${i.quantity}`)
        .join(","),
    }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => null);
  const trackingId = data?.data?.tracking_id ?? data?.data?.parcel_id;
  if (!res.ok || !trackingId) {
    throw new Error(data?.errors?.join?.(", ") ?? "RedX create order failed");
  }
  return {
    provider: "RedX",
    trackingId: String(trackingId),
    trackingUrl: courierTrackUrl({ name: "RedX", trackingId: String(trackingId) }) ?? "",
    simulated: false,
  };
}

/* ------------------------------------------------------------------ */
/* Fallback + dispatch                                                 */
/* ------------------------------------------------------------------ */

function simulatedShipment(
  provider: CourierProvider,
  order: OrderDto
): CourierShipment {
  const trackingId = `${provider === "Steadfast" ? "SF" : provider === "Pathao" ? "PA" : "RX"}${order.orderNumber.replace("KG-", "")}${randomBytes(2).toString("hex").toUpperCase()}`;
  return {
    provider,
    trackingId,
    trackingUrl: courierTrackUrl({ name: provider, trackingId }) ?? "",
    simulated: true,
  };
}

/** Creates a shipment on the chosen courier for an order (sandbox-first). */
export async function createCourierShipment(
  provider: CourierProvider,
  order: OrderDto
): Promise<CourierShipment> {
  const normalized = provider?.trim().toLowerCase();
  if (normalized === "pathao") return pathaoShipment(order);
  if (normalized === "redx") return redxShipment(order);
  if (normalized === "steadfast") return steadfastShipment(order);
  return simulatedShipment("Steadfast", order);
}