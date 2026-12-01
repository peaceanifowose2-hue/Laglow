import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Home from "@/components/home";
import {
  Shop,
  Categories,
  ProductDetail,
  CollectionPreview,
  Collection,
} from "@/components/products";
import { Cart, Checkout, Confirmation, Track } from "@/components/commerce";
import { Consultant, Quiz } from "@/components/consultant";
import { About, Journal, Contact, Legal } from "@/components/content";
import { getStore } from "@/lib/data";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug?: string[] }> };
const titles: Record<string, string> = {
  shop: "Shop Skincare",
  categories: "Product Categories",
  about: "Our Story",
  journal: "The Beauty Journal",
  contact: "Contact Us",
  cart: "Your Shopping Bag",
  checkout: "Secure Checkout",
  "order-confirmation": "Order & Payment",
  track: "Track My Order",
  privacy: "Privacy Policy",
  terms: "Terms & Conditions",
  consultant: "AI Beauty Consultant",
  quiz: "Skincare Discovery Quiz",
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug = [] } = await params;
  let title = titles[slug[0]];
  if (slug[0] === "journal" && slug[1]) {
    const { articles } = await getStore();
    const a = articles.find((a) => a.slug === slug[1]);
    return { title: a?.title || "Article not found", description: a?.excerpt };
  }
  if (slug[0] === "product") {
    const store = await getStore();
    const p = store.products.find((p) => p.slug === slug[1]);
    return {
      title: p?.name || "Product unavailable",
      description: p?.description?.slice(0, 160),
      openGraph: p ? { images: [{ url: p.image, alt: p.name }] } : undefined,
    };
  }
  return {
    title: title || {
      absolute: "Laglow Skincare | Healthy Skin. Beautiful Confidence.",
    },
    alternates: { canonical: "/" + slug.join("/") },
    robots: [
      "cart",
      "checkout",
      "order-confirmation",
      "track",
      "collection-preview",
    ].includes(slug[0])
      ? { index: false, follow: false }
      : undefined,
  };
}
export default async function Page({ params }: Props) {
  const { slug = [] } = await params;
  const [route, detail] = slug;
  if (!route) return <Home />;
  if (slug.length > 2) notFound();
  if (route === "product" && detail) {
    const { products } = await getStore();
    const p = products.find((p) => p.slug === detail);
    if (!p) notFound();
    const json = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: p.name,
      description: p.description,
      image: p.image,
      offers: {
        "@type": "Offer",
        priceCurrency: "NGN",
        price: p.sale_price || p.price,
        availability: p.stock
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      },
    };
    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(json).replace(/</g, "\\u003c"),
          }}
        />
        <ProductDetail slug={detail} />
      </>
    );
  }
  if (route === "collection-preview" && detail && /^[0-2]$/.test(detail))
    return <CollectionPreview index={detail} />;
  if (route === "collections" && detail) {
    const { collections } = await getStore();
    if (!collections.some((c) => c.slug === detail)) notFound();
    return <Collection slug={detail} />;
  }
  if (route === "journal") {
    if (detail) {
      const { articles, connected } = await getStore();
      if (connected && !articles.some((a) => a.slug === detail)) notFound();
    }
    return <Journal slug={detail} />;
  }
  if (detail) notFound();
  switch (route) {
    case "shop":
      return <Shop />;
    case "categories":
      return <Categories />;
    case "about":
      return <About />;
    case "contact":
      return <Contact />;
    case "cart":
      return <Cart />;
    case "checkout":
      return <Checkout />;
    case "order-confirmation":
      return <Confirmation />;
    case "track":
      return <Track />;
    case "privacy":
      return <Legal type="privacy" />;
    case "terms":
      return <Legal type="terms" />;
    case "consultant":
      return <Consultant />;
    case "quiz":
      return <Quiz />;
    default:
      notFound();
  }
}
