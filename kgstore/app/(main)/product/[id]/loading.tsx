import { ProductCardSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-5 w-40 rounded bg-navy-800 shadow-neu-in animate-shimmer" />
      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductCardSkeleton />
        <div className="space-y-4">
          <div className="h-8 w-3/4 rounded bg-navy-800 shadow-neu-in animate-shimmer" />
          <div className="h-4 w-1/2 rounded bg-navy-800 shadow-neu-in animate-shimmer" />
          <div className="h-8 w-1/3 rounded bg-navy-800 shadow-neu-in animate-shimmer" />
          <div className="h-12 w-full rounded bg-navy-800 shadow-neu-in animate-shimmer" />
          <div className="h-12 w-full rounded bg-navy-800 shadow-neu-in animate-shimmer" />
        </div>
      </div>
    </div>
  );
}