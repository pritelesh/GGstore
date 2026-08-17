"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
}

const PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "Premium Cotton Overshirt",
    price: 2450,
    image: "/products/p1.jpg",
    category: "Fashion",
  },
  {
    id: "p2",
    name: "Wireless Noise-Cancel Earbuds",
    price: 3290,
    image: "/products/p2.jpg",
    category: "Electronics",
  },
  {
    id: "p3",
    name: "Ceramic Planter Set",
    price: 980,
    image: "/products/p3.jpg",
    category: "Home & Living",
  },
  {
    id: "p4",
    name: "Vitamin-C Glow Serum",
    price: 1490,
    image: "/products/p4.jpg",
    category: "Beauty",
  },
  {
    id: "p5",
    name: "Men's Running Sneakers",
    price: 3980,
    image: "/products/p5.jpg",
    category: "Sports",
  },
  {
    id: "p6",
    name: "Smart Fitness Tracker",
    price: 2150,
    image: "/products/p6.jpg",
    category: "Electronics",
  },
];

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 36 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 100, damping: 16 },
  },
};

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

function FeaturedCard({
  product,
  index,
  active,
  setActive,
  isDesktop,
  count,
}: {
  product: Product;
  index: number;
  active: number | null;
  setActive: (index: number | null) => void;
  isDesktop: boolean;
  count: number;
}) {
  const center = (count - 1) / 2;
  const baseRotate = isDesktop ? (index - center) * 7 : 0;

  let rotate = baseRotate;
  let x = 0;
  let y = 0;
  let scale = 1;
  let z = 12;

  if (active === index) {
    rotate = 0;
    scale = 1.07;
    y = -14;
    z = 40;
  } else if (active !== null && isDesktop) {
    const dir = index < active ? -1 : 1;
    const dist = Math.abs(index - active);
    x = dir * dist * 28;
    rotate = baseRotate + dir * dist * 4;
    z = Math.max(8, 20 - dist * 5);
  }

  return (
    <motion.div
      variants={cardVariants}
      className="shrink-0 snap-start pb-1 lg:snap-none lg:-ml-10 lg:first:ml-0"
    >
      <motion.div
        onHoverStart={() => setActive(index)}
        onHoverEnd={() => setActive(null)}
        animate={{ rotate, x, y, scale, zIndex: z }}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
        className="relative aspect-[3/4] w-40 cursor-pointer will-change-transform sm:w-44"
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        <Link
          href={`/product/${product.id}`}
          className="block h-full w-full overflow-hidden rounded-card border border-white/10 bg-navy-800 shadow-neu-out"
        >
          <div className="absolute inset-0">
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 14vw, 40vw"
              className="object-cover transition-transform duration-500"
            />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-navy-950/90 via-navy-950/40 to-transparent" />
          <div className="absolute inset-x-2 bottom-2 rounded-xl border border-white/10 bg-navy-950/70 px-3 py-2 backdrop-blur-sm">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-gold-400">
              {product.category}
            </span>
            <p className="mt-0.5 line-clamp-1 text-xs font-medium text-white">
              {product.name}
            </p>
            <p className="mt-0.5 text-sm font-bold text-gold-400">
              ৳{product.price.toLocaleString("en-IN")}
            </p>
          </div>
        </Link>
      </motion.div>
    </motion.div>
  );
}

export default function FeaturedProducts() {
  const isDesktop = useIsDesktop();
  const [active, setActive] = useState<number | null>(null);

  return (
    <section className="py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Trending This Week
            </h2>
            <span className="mt-3 block h-1.5 w-28 rounded-full bg-gradient-to-r from-gold-400 to-gold-500 shadow-[0_0_20px_rgba(212,175,55,0.4)]" />
          </div>
          <Link
            href="/category/all"
            className="group inline-flex shrink-0 items-center gap-2 rounded bg-navy-800 px-4 py-2.5 text-sm font-medium text-gray-300 shadow-neu-out transition-all hover:text-gold-400 hover:shadow-neu-in"
          >
            View All
            <FiArrowRight className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="mt-10 flex gap-3 overflow-x-auto pb-4 snap-x snap-mandatory lg:mt-16 lg:justify-center lg:overflow-visible lg:pb-0 lg:snap-none"
        >
          {PRODUCTS.map((product, index) => (
            <FeaturedCard
              key={product.id}
              product={product}
              index={index}
              active={active}
              setActive={setActive}
              isDesktop={isDesktop}
              count={PRODUCTS.length}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}