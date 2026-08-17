import type { Metadata } from "next";
import InfoPage from "@/components/sections/InfoPage";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about ordering on KG Store.",
};

const ITEMS = [
  { q: "How do I place an order?", a: "Add the products you want to your cart, then proceed to checkout. Enter your delivery address, choose a payment method and confirm the order." },
  { q: "Which payment methods are supported?", a: "Cash on Delivery, bKash and Nagad. COD is open by default; wallet payments are verified through the payment gateway." },
  { q: "How long does delivery take?", a: "Most orders arrive in 2–4 business days inside Dhaka, and 3–6 business days outside Dhaka." },
  { q: "How do I track my order?", a: "Open the order in My Orders on the track page. Once shipped, you'll get a courier tracking ID with a live track button." },
  { q: "Can I return an item?", a: "Yes — you have a 7-day easy return window from delivery. See our Return Policy for details." },
];

export default function FaqPage() {
  return (
    <InfoPage eyebrow="( Help Center )" title="Frequently Asked Questions">
      <dl className="space-y-6">
        {ITEMS.map((item) => (
          <div key={item.q}>
            <dt className="font-heading text-base font-semibold text-gold-400">
              {item.q}
            </dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-gray-300">
              {item.a}
            </dd>
          </div>
        ))}
      </dl>
    </InfoPage>
  );
}