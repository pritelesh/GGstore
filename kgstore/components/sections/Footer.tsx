import Link from "next/link";

const CATEGORY_LINKS = [
  { label: "Fashion", href: "/category/fashion" },
  { label: "Electronics", href: "/category/electronics" },
  { label: "Home & Living", href: "/category/home-and-living" },
  { label: "Beauty", href: "/category/beauty" },
  { label: "Sports", href: "/category/sports" },
];

const COMPANY_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Become a Seller", href: "/auth?tab=seller" },
];

const SERVICE_LINKS = [
  { label: "Track Order", href: "/account/orders" },
  { label: "Return Policy", href: "/return-policy" },
  { label: "FAQ", href: "/faq" },
];

const PAYMENT_METHODS = ["bKash", "Nagad", "COD"];

interface ColumnLink {
  label: string;
  href: string;
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: ColumnLink[];
}) {
  return (
    <div className="rounded-card bg-navy-900 p-6 shadow-neu-in">
      <h3 className="mb-4 font-heading text-sm font-semibold uppercase tracking-wider text-gold-400">
        {title}
      </h3>
      <ul className="space-y-3">
        {links.map((link) => (
          <li key={`${link.href}-${link.label}`}>
            <Link
              href={link.href}
              className="text-sm text-gray-300 transition-colors hover:text-gold-400"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-navy-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <div className="rounded-card bg-navy-900 p-6 shadow-neu-in">
            <span className="font-heading text-2xl font-bold tracking-tight text-gold-500">
              KGSTORE
            </span>
            <p className="mt-3 text-sm leading-relaxed text-gray-300">
              Your one-stop marketplace for fashion, electronics, home & living,
              beauty and sports — all in one place.
            </p>
          </div>

          <FooterColumn title="Categories" links={CATEGORY_LINKS} />
          <FooterColumn title="Company" links={COMPANY_LINKS} />
          <FooterColumn title="Customer Service" links={SERVICE_LINKS} />
        </div>

        <div className="mt-8 flex flex-col gap-4 rounded-card bg-navy-900 px-6 py-4 shadow-neu-in sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-300">
            © {new Date().getFullYear()} KGSTORE. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            {PAYMENT_METHODS.map((method) => (
              <span
                key={method}
                className="rounded-md border border-gold-500/30 bg-navy-800 px-2.5 py-1 text-xs font-semibold text-gray-300"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}