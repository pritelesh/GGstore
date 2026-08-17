"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiMenu,
  FiSearch,
  FiShoppingCart,
  FiX,
} from "react-icons/fi";
import { useCartStore } from "@/store/cart";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Fashion", href: "/category/fashion" },
  { label: "Electronics", href: "/category/electronics" },
  { label: "Home & Living", href: "/category/home-and-living" },
  { label: "Beauty", href: "/category/beauty" },
  { label: "Sports", href: "/category/sports" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

export default function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const cartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/5 bg-navy-900/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-20 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="shrink-0 font-heading text-xl font-bold tracking-tight text-gold-500 sm:text-2xl"
          >
            KGSTORE
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded px-3 py-2 text-sm font-medium transition-colors ${
                  isActive(pathname, link.href)
                    ? "bg-white/5 text-gold-400 shadow-neu-in"
                    : "text-gray-300 hover:text-gold-400"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/search"
              aria-label="Search"
              className="flex h-9 w-9 items-center justify-center rounded bg-navy-800 text-gray-300 shadow-neu-out transition-all hover:text-gold-400 hover:shadow-neu-in sm:h-10 sm:w-10"
            >
              <FiSearch className="text-lg" />
            </Link>

            <Link
              href="/cart"
              aria-label="Cart"
              className="relative flex h-9 w-9 items-center justify-center rounded bg-navy-800 text-gray-300 shadow-neu-out transition-all hover:text-gold-400 hover:shadow-neu-in sm:h-10 sm:w-10"
            >
              <FiShoppingCart className="text-lg" />
              <span
                className={`absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold shadow-neu-out ${
                  cartCount > 0
                    ? "bg-gold-500 text-navy-950"
                    : "bg-navy-800 text-gray-300"
                }`}
              >
                {cartCount}
              </span>
            </Link>

            <Link
              href="/auth"
              className="rounded bg-gold-500 px-3 py-2 text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in sm:px-4 sm:py-2.5"
            >
              Login<span className="hidden sm:inline"> / Register</span>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded bg-navy-800 text-gray-300 shadow-neu-out transition-all hover:text-gold-400 hover:shadow-neu-in sm:h-10 sm:w-10 lg:hidden"
            >
              <FiMenu className="text-lg" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              key="drawer-backdrop"
              className="fixed inset-0 z-40 bg-navy-950/70 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
            />
            <motion.aside
              key="drawer-panel"
              className="fixed right-0 top-0 z-50 flex h-dvh w-80 max-w-[85vw] flex-col bg-navy-900 p-6 shadow-neu-out lg:hidden"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3, ease: "easeInOut" }}
            >
              <div className="flex items-center justify-between">
                <span className="font-heading text-xl font-bold tracking-tight text-gold-500">
                  KGSTORE
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center rounded bg-navy-800 text-gray-300 shadow-neu-out transition-all hover:text-danger hover:shadow-neu-in"
                >
                  <FiX className="text-lg" />
                </button>
              </div>

              <nav className="mt-8 flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded px-4 py-3 text-base font-medium transition-colors ${
                      isActive(pathname, link.href)
                        ? "bg-white/5 text-gold-400 shadow-neu-in"
                        : "text-gray-300 hover:bg-white/5 hover:text-gold-400"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>

              <div className="mt-auto space-y-3 pt-8">
                <Link
                  href="/auth"
                  onClick={() => setMenuOpen(false)}
                  className="block rounded bg-gold-500 px-4 py-3 text-center text-sm font-semibold text-navy-950 shadow-neu-out transition-all hover:shadow-neu-in"
                >
                  Login / Register
                </Link>
                <Link
                  href="/cart"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-center gap-2 rounded bg-navy-800 px-4 py-3 text-sm font-medium text-gray-300 shadow-neu-out transition-all hover:text-gold-400 hover:shadow-neu-in"
                >
                  <FiShoppingCart className="text-base" />
                  Cart
                  {cartCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-500 px-1 text-[11px] font-bold text-navy-950">
                      {cartCount}
                    </span>
                  )}
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}