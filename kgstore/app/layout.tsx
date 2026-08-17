import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import Header from "@/components/sections/Header";
import Footer from "@/components/sections/Footer";
import PageTransition from "@/components/ui/PageTransition";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_BASE_URL ?? "http://localhost:3000"),
  title: {
    default: "KG Store",
    template: "%s | KG Store",
  },
  description:
    "KG Store — a modern marketplace for fashion, electronics, home & living, beauty and more.",
  keywords: [
    "online shopping",
    "Bangladesh",
    "marketplace",
    "fashion",
    "electronics",
    "home & living",
    "cash on delivery",
  ],
  openGraph: {
    type: "website",
    siteName: "KG Store",
    title: "KG Store",
    description:
      "Verified sellers, real products, doorstep delivery across Bangladesh.",
    images: [{ url: "/hero.jpg", width: 1200, height: 630, alt: "KG Store" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "KG Store",
    description: "Verified sellers, real products, doorstep delivery.",
    images: ["/hero.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable}`}
    >
      <body className="bg-navy-950 font-body text-white antialiased">
        <div className="flex min-h-screen flex-col">
          <Header />
          <main className="flex-1">
            <PageTransition>{children}</PageTransition>
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}