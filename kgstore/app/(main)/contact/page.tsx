import type { Metadata } from "next";
import InfoPage from "@/components/sections/InfoPage";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with the KG Store support team.",
};

export default function ContactPage() {
  return (
    <InfoPage eyebrow="( Get In Touch )" title="Contact Us">
      <p className="text-sm leading-relaxed text-gray-300">
        Questions about an order, a product or becoming a seller? Our support
        team is here to help — usually within a few hours.
      </p>
      <dl className="space-y-4 text-sm">
        <div>
          <dt className="font-medium text-white">Email</dt>
          <dd className="mt-0.5 text-gray-300">support@kgstore.com.bd</dd>
        </div>
        <div>
          <dt className="font-medium text-white">Phone / WhatsApp</dt>
          <dd className="mt-0.5 text-gray-300">+880 1700-000000</dd>
        </div>
        <div>
          <dt className="font-medium text-white">Office</dt>
          <dd className="mt-0.5 text-gray-300">
            Level 4, House 12, Road 5, Dhanmondi, Dhaka 1205, Bangladesh
          </dd>
        </div>
      </dl>
    </InfoPage>
  );
}