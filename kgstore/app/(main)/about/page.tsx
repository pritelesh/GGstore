import type { Metadata } from "next";
import InfoPage from "@/components/sections/InfoPage";

export const metadata: Metadata = {
  title: "About Us",
  description: "KG Store is a verified-seller marketplace for Bangladesh.",
};

export default function AboutPage() {
  return (
    <InfoPage eyebrow="( Who We Are )" title="About KG Store">
      <p className="text-sm leading-relaxed text-gray-300">
        KG Store is a modern marketplace built for Bangladesh. We connect
        verified local sellers with customers across the country — bringing
        fashion, electronics, home &amp; living, beauty and sports products to
        your doorstep.
      </p>
      <p className="text-sm leading-relaxed text-gray-300">
        Every seller is verified before going live, and every order is covered
        by our delivery and return promise. Pay with bKash, Nagad or cash on
        delivery, and track your parcel in real time.
      </p>
      <ul className="list-inside list-disc space-y-2 text-sm text-gray-300">
        <li>Verified sellers only</li>
        <li>Nationwide delivery via Pathao, Steadfast &amp; RedX</li>
        <li>Cash on delivery, bKash &amp; Nagad payments</li>
        <li>7-day easy return policy</li>
      </ul>
    </InfoPage>
  );
}