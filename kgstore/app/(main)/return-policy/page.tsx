import type { Metadata } from "next";
import InfoPage from "@/components/sections/InfoPage";

export const metadata: Metadata = {
  title: "Return Policy",
  description: "KG Store's 7-day easy return policy explained.",
};

export default function ReturnPolicyPage() {
  return (
    <InfoPage eyebrow="( Returns )" title="Return Policy">
      <p className="text-sm leading-relaxed text-gray-300">
        We offer a 7-day easy return window from the day your order is
        delivered. If something isn&apos;t right, let us know and we&apos;ll
        sort it out.
      </p>
      <ul className="list-inside list-disc space-y-2 text-sm text-gray-300">
        <li>Damaged, defective or incorrect items can be returned or replaced free of charge.</li>
        <li>Items must be unused and in their original packaging.</li>
        <li>Custom/clearance items are not eligible for return.</li>
        <li>Refunds are issued to your original payment method within 5–7 business days.</li>
      </ul>
      <p className="text-sm leading-relaxed text-gray-300">
        To start a return, message the seller through your order details or
        email{" "}
        <span className="text-gold-400">support@kgstore.com.bd</span>.
      </p>
    </InfoPage>
  );
}