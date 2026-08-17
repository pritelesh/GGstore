import { TableRowSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div>
      <div className="h-7 w-40 rounded bg-navy-800 shadow-neu-in animate-shimmer" />
      <div className="mt-6">
        <TableRowSkeleton rows={6} cols={4} />
      </div>
    </div>
  );
}