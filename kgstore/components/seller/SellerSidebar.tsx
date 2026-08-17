"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiDollarSign, FiLayout, FiPackage, FiPlusCircle, FiSettings, FiShoppingBag, FiUpload } from "react-icons/fi";

const NAV_LINKS = [
  { href: "/seller/dashboard", label: "Dashboard", icon: <FiLayout className="text-base" /> },
  { href: "/seller/products", label: "Products", icon: <FiPackage className="text-base" /> },
  { href: "/seller/products/new", label: "Add Product", icon: <FiPlusCircle className="text-base" /> },
  { href: "/seller/products/bulk-upload", label: "Bulk Upload", icon: <FiUpload className="text-base" /> },
  { href: "/seller/orders", label: "Orders", icon: <FiShoppingBag className="text-base" /> },
  { href: "/seller/withdrawal", label: "Withdrawal", icon: <FiDollarSign className="text-base" /> },
  { href: "/seller/settings", label: "Store Settings", icon: <FiSettings className="text-base" /> },
];

function isActive(pathname: string, href: string) {
  if (href === "/seller/dashboard") return pathname === href;
  if (href === "/seller/products") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function SellerSidebar() {
  const pathname = usePathname();

  return (
    <>
      <nav className="flex gap-2 overflow-x-auto pb-2 lg:hidden">
        {NAV_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`flex shrink-0 items-center gap-2 rounded px-3.5 py-2 text-sm font-medium transition-colors ${
              isActive(pathname, link.href)
                ? "bg-gold-500/15 text-gold-400 shadow-neu-in"
                : "bg-navy-800 text-gray-300 shadow-neu-out hover:text-gold-400"
            }`}
          >
            {link.icon}
            {link.label}
          </Link>
        ))}
      </nav>

      <aside className="hidden lg:block">
        <div className="sticky top-28 rounded-card border border-white/10 bg-navy-800 p-4 shadow-neu-out">
          <div className="border-b border-white/10 px-3 pb-4">
            <p className="font-heading text-sm font-bold text-white">
              Seller Studio
            </p>
            <p className="mt-0.5 text-[11px] text-gray-500">
              Manage your storefront
            </p>
          </div>
          <div className="mt-3 flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 rounded px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive(pathname, link.href)
                    ? "bg-gold-500/15 text-gold-400 shadow-neu-in"
                    : "text-gray-300 hover:bg-white/5 hover:text-gold-400"
                }`}
              >
                {link.icon}
                {link.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 border-t border-white/10 px-3 pt-4">
            <Link
              href="/seller/pending"
              className="text-[11px] font-medium text-gray-500 transition-colors hover:text-gold-400"
            >
              Application status →
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}