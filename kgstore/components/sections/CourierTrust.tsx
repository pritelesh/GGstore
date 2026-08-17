import type { IconType } from "react-icons";
import {
  FiDollarSign,
  FiNavigation,
  FiShield,
  FiTruck,
} from "react-icons/fi";
import { Reveal } from "@/components/ui/Reveal";

interface Feature {
  icon: IconType;
  title: string;
  text: string;
}

const FEATURES: Feature[] = [
  {
    icon: FiTruck,
    title: "Nationwide Delivery",
    text: "Delivered via Pathao, Steadfast & RedX to every corner of Bangladesh.",
  },
  {
    icon: FiDollarSign,
    title: "Cash on Delivery",
    text: "Pay in hand only when your parcel arrives at your door.",
  },
  {
    icon: FiNavigation,
    title: "Real-Time Tracking",
    text: "Track your order status from Order Placed to Delivered.",
  },
  {
    icon: FiShield,
    title: "Verified Sellers",
    text: "Every seller is verified before going live on KGSTORE.",
  },
];

const COURIERS = [
  { name: "Pathao", color: "#ED1C24" },
  { name: "Steadfast", color: "#2ECC71" },
  { name: "RedX", color: "#FF5F3C" },
];

export default function CourierTrust() {
  return (
    <section className="pb-20 sm:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-card bg-navy-900 p-6 shadow-neu-in sm:p-10 lg:p-12">
          <Reveal>
            <div className="text-center">
            <span className="inline-flex items-center rounded-full border border-gold-500/40 bg-white/5 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.3em] text-gray-300">
              ( Delivery &amp; Trust )
            </span>
            <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Fast &amp; Reliable Delivery
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-gray-300 sm:text-base">
              Order with confidence — from verified sellers to your doorstep.
            </p>
          </div>
          </Reveal>

          <Reveal delay={0.1}>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="flex flex-col items-center gap-3.5 rounded-card bg-navy-900 p-6 text-center shadow-neu-out transition-all hover:shadow-neu-in"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-500 text-navy-950 shadow-neu-out">
                    <Icon className="text-2xl" />
                  </span>
                  <h3 className="font-heading text-lg font-semibold text-white">
                    {feature.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-gray-300 sm:text-sm">
                    {feature.text}
                  </p>
                </div>
              );
            })}
          </div>
          </Reveal>

          <div className="mt-8 flex flex-col items-center gap-3 border-t border-white/5 pt-6 sm:flex-row sm:gap-4">
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-gray-300">
              We deliver with
            </span>
            <div className="flex flex-wrap justify-center gap-3">
              {COURIERS.map((courier) => (
                <span
                  key={courier.name}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-navy-800 px-4 py-2 text-sm font-semibold text-gray-300 shadow-neu-out"
                >
                  <span
                    aria-hidden
                    className="h-2 w-2 rounded-full"
                    style={{ background: courier.color }}
                  />
                  {courier.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}