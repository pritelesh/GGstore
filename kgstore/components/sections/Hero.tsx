"use client";

import { useRef, useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  FiActivity,
  FiCpu,
  FiHome,
  FiShoppingBag,
  FiSmile,
} from "react-icons/fi";

interface Category {
  slug: string;
  label: string;
  gradient: string;
  tint: string;
  icon: ReactNode;
}

const CATEGORIES: Category[] = [
  {
    slug: "fashion",
    label: "Fashion",
    gradient: "from-[#D4AF37]/75 via-[#D4AF37]/25 to-transparent",
    tint: "bg-[#D4AF37]/25",
    icon: <FiShoppingBag />,
  },
  {
    slug: "electronics",
    label: "Electronics",
    gradient: "from-[#3E6DF0]/75 via-[#3E6DF0]/25 to-transparent",
    tint: "bg-[#3E6DF0]/25",
    icon: <FiCpu />,
  },
  {
    slug: "home-living",
    label: "Home & Living",
    gradient: "from-[#2ECC71]/75 via-[#2ECC71]/25 to-transparent",
    tint: "bg-[#2ECC71]/25",
    icon: <FiHome />,
  },
  {
    slug: "beauty",
    label: "Beauty",
    gradient: "from-[#E84393]/75 via-[#E84393]/25 to-transparent",
    tint: "bg-[#E84393]/25",
    icon: <FiSmile />,
  },
  {
    slug: "sports",
    label: "Sports",
    gradient: "from-[#F39C12]/75 via-[#F39C12]/25 to-transparent",
    tint: "bg-[#F39C12]/25",
    icon: <FiActivity />,
  },
];

const cardHeight =
  "h-[320px] sm:h-[400px] lg:h-[460px] xl:h-[480px]";

const deckVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.09, delayChildren: 0.15 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 48, rotateX: -10 },
  show: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: { type: "spring" as const, stiffness: 90, damping: 14 },
  },
};

function CategoryCard({ category }: { category: Category }) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const [hovered, setHovered] = useState(false);

  const moveX = useMotionValue(0);
  const moveY = useMotionValue(0);
  const parX = useMotionValue(0);
  const parY = useMotionValue(0);

  const rotateY = useSpring(moveX, { stiffness: 260, damping: 22 });
  const rotateX = useSpring(moveY, { stiffness: 260, damping: 22 });
  const imageX = useSpring(useTransform(parX, (v) => v * 3), {
    stiffness: 140,
    damping: 20,
  });
  const imageY = useSpring(useTransform(parY, (v) => v * 3), {
    stiffness: 140,
    damping: 20,
  });

  function handleMove(e: MouseEvent<HTMLAnchorElement>) {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    moveX.set((px - 0.5) * 24);
    moveY.set((0.5 - py) * 20);
    parX.set(px - 0.5);
    parY.set(py - 0.5);
  }

  function handleLeave() {
    setHovered(false);
    moveX.set(0);
    moveY.set(0);
    parX.set(0);
    parY.set(0);
  }

  return (
    <motion.div variants={cardVariants} className={`w-32 shrink-0 snap-center lg:w-auto ${cardHeight}`}>
      <motion.div
        style={{ perspective: 900, transformStyle: "preserve-3d", rotateX, rotateY }}
        className="h-full w-full"
      >
        <Link
          ref={cardRef}
          href={`/category/${category.slug}`}
          onMouseEnter={() => setHovered(true)}
          onMouseMove={handleMove}
          onMouseLeave={handleLeave}
          className="group relative block h-full w-full overflow-hidden rounded-card bg-navy-800 shadow-neu-out will-change-transform transition-shadow duration-300 hover:shadow-neu-in"
        >
          <motion.div
            style={{ x: imageX, y: imageY }}
            className="absolute -inset-[6%]"
          >
            <Image
              src={`/categories/${category.slug}.jpg`}
              alt={category.label}
              fill
              sizes="(min-width: 1024px) 18vw, 40vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </motion.div>

          <div
            className={`absolute inset-0 bg-gradient-to-t ${category.gradient}`}
          />
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-navy-950/80 via-navy-950/20 to-transparent" />

          <motion.span
            className={`absolute bottom-3 left-3 flex h-9 w-9 items-center justify-center rounded-full ${category.tint} text-white shadow-neu-out backdrop-blur-sm`}
            animate={
              hovered
                ? { scale: [1, 1.18, 0.92, 1.08, 1] }
                : { scale: 1 }
            }
            transition={
              hovered
                ? { duration: 0.45, ease: "easeOut" }
                : { duration: 0.2 }
            }
          >
            {category.icon}
          </motion.span>

          <span className="absolute bottom-3 right-3 text-xs font-semibold text-white drop-shadow-lg">
            {category.label}
          </span>
        </Link>
      </motion.div>
    </motion.div>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-12 lg:px-8 lg:pt-16">
        <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr] lg:items-stretch lg:gap-8">
          <motion.div
            className="relative flex"
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div
              className={`relative w-full overflow-hidden rounded-card border border-white/10 shadow-neu-out ${cardHeight}`}
            >
              <Image
                src="/hero.jpg"
                alt="KGSTORE — curated marketplace for Bangladesh"
                fill
                priority
                sizes="(min-width: 1024px) 52vw, 92vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-navy-950/20" />

              <div className="absolute bottom-4 left-4 flex items-center gap-3 rounded-card border border-white/10 bg-navy-950/70 px-4 py-3 shadow-neu-out backdrop-blur-md sm:bottom-6 sm:left-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-500 text-lg text-navy-950 shadow-neu-out">
                  <FiShoppingBag />
                </span>
                <div className="leading-tight">
                  <span className="block font-heading text-base font-bold tracking-wide text-gold-400">
                    KGSTORE
                  </span>
                  <span className="block text-xs text-gray-300">
                    Curated marketplace for Bangladesh
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={deckVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="flex gap-3 overflow-x-auto pb-2 snap-x snap-proximity lg:grid lg:grid-cols-5 lg:gap-3 lg:overflow-visible lg:pb-0"
          >
            {CATEGORIES.map((category) => (
              <CategoryCard key={category.slug} category={category} />
            ))}
          </motion.div>
        </div>
      </div>

      <motion.h2
        className="pointer-events-none -mt-10 select-none text-center font-heading text-[clamp(3.25rem,12vw,9rem)] font-bold leading-none tracking-[-0.05em] text-transparent sm:-mt-16 lg:-mt-24"
        style={{
          backgroundImage:
            "linear-gradient(180deg, var(--kg-gold-400), var(--kg-gold-500))",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
        }}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.35, ease: "easeOut" }}
      >
        KGSTORE
      </motion.h2>

      <p className="relative z-10 mx-auto -mt-4 max-w-xl px-4 text-center text-sm text-gray-300 sm:-mt-6 sm:text-base">
        Verified sellers, real products, doorstep delivery across Bangladesh.
      </p>
    </section>
  );
}