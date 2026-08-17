import type { Metadata } from "next";
import { Suspense } from "react";
import SearchView from "@/components/sections/SearchView";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Search",
  description: "Search products across KG Store's verified seller catalog.",
};

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="space-y-2">
            <Skeleton className="mx-auto h-8 w-48" />
            <Skeleton className="mx-auto h-4 w-72" />
          </div>
          <Skeleton className="mx-auto mt-8 h-14 max-w-xl" />
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-card bg-navy-800 shadow-neu-out">
                <Skeleton className="aspect-[3/4] rounded-none" />
                <div className="space-y-2.5 p-3.5">
                  <Skeleton className="h-3.5 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      }
    >
      <SearchView />
    </Suspense>
  );
}