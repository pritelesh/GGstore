import type { Metadata } from "next";
import TrackView from "@/components/sections/TrackView";

export const metadata: Metadata = {
  title: "Order Tracking",
  description: "Track the delivery status of your order.",
};

export default function TrackPage({
  params,
}: {
  params: { orderId: string };
}) {
  return <TrackView orderId={params.orderId} />;
}