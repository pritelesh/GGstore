import Link from "next/link";
import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import type { ShowcaseCategory } from "@/lib/showcase";

const EYEBROW = "( FEATURED CATEGORY )";

function PosterTitle({ name }: { name: string }) {
  const parts = name.split(" & ");
  if (parts.length > 1) {
    return (
      <h2 className="font-heading text-4xl font-bold uppercase leading-[0.95] tracking-[-0.02em] text-white drop-shadow-[0_2px_24px_rgba(0,0,0,0.7)] sm:text-5xl lg:text-6xl xl:text-7xl">
        {parts[0]}
        <br />
        {parts[1]}
      </h2>
    );
  }
  return (
    <h2 className="font-heading text-4xl font-bold uppercase leading-[0.95] tracking-[-0.02em] text-white drop-shadow-[0_2px_24px_rgba(0,0,0,0.7)] sm:text-5xl lg:text-6xl xl:text-7xl">
      {name}
    </h2>
  );
}

export default function CategoryShowcase({
  category,
}: {
  category: ShowcaseCategory;
}) {
  return (
    <section className="py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-white/10 bg-navy-950 shadow-neu-out sm:aspect-[16/9] lg:aspect-[21/9]">
          <Image
            src={category.bannerImage}
            alt={`${category.name} — KGSTORE category showcase`}
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/40 to-navy-950/30" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(10,15,31,0.5)_70%,rgba(10,15,31,0.9)_100%)]" />

          <div
            aria-hidden
            className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-3xl sm:h-80 sm:w-80"
            style={{ background: category.accent }}
          />

          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 px-6 text-center sm:gap-5 sm:px-10">
            <span className="inline-flex items-center rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.3em] text-gray-300 backdrop-blur-sm sm:text-xs">
              {EYEBROW}
            </span>
            <PosterTitle name={category.name} />
            <p className="max-w-md text-sm text-gray-300 sm:text-base">
              {category.tagline}
            </p>
          </div>
        </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-6 flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory md:grid md:grid-cols-5 md:overflow-visible md:gap-5 md:pb-0 md:snap-none">
            {category.products.map((product) => (
              <Link
                key={product.id}
                href={`/product/${product.id}`}
                className="group relative w-44 shrink-0 snap-start overflow-hidden rounded-card bg-navy-800 shadow-neu-out transition-all duration-300 hover:-translate-y-1 hover:shadow-neu-in md:w-auto"
              >
                <div className="relative aspect-[3/4]">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(min-width: 768px) 18vw, 45vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/95 via-navy-950/60 to-transparent p-3.5">
                    <p className="line-clamp-1 text-sm font-medium text-white">
                      {product.name}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-gold-400">
                      ৳{product.price.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}