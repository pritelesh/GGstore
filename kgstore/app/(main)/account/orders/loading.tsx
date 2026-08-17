import { TableRowSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto h-8 w-48 rounded bg-navy-800 shadow-neu-in animate-shimmer" />
      <div className="mt-8">
        <TableRowSkeleton rows={4} cols={3} />
      </div>
    </div>
  );
}