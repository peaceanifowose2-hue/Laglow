import type { Metadata } from "next";
import { getStore } from "@/lib/data";
import { StoreProvider } from "@/components/store-context";
import { Shell } from "@/components/shell";
import "./fonts.css";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title: {
    default: "Laglow Skincare | Healthy Skin. Beautiful Confidence.",
    template: "%s | Laglow Skincare",
  },
  description:
    "Discover Laglow Skincare in Idimu, Lagos. Explore skincare products, verified product information and thoughtful guidance for your everyday routine.",
  openGraph: {
    type: "website",
    locale: "en_NG",
    siteName: "Laglow Skincare",
    images: [
      { url: "/images/IMG_7303.webp", alt: "Laglow Skincare collection" },
    ],
  },
  twitter: { card: "summary_large_image" },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const data = await getStore();
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <StoreProvider data={data}>
          <Shell>{children}</Shell>
        </StoreProvider>
      </body>
    </html>
  );
}
