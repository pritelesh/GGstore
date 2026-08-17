import SellerSidebar from "@/components/seller/SellerSidebar";

export default function SellerDashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="lg:grid lg:grid-cols-[236px_1fr] lg:items-start lg:gap-8">
        <SellerSidebar />
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}