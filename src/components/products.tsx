"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  ArrowRight,
  Plus,
  Minus,
  Search,
  SlidersHorizontal,
  ShoppingBag,
  Check,
  Leaf,
} from "lucide-react";
import { useStore } from "./store-context";
import { type Product, money } from "@/lib/types";
import { PageHeading, WhatsApp, Eyebrow } from "./shell";
import { PhotoEdits, photoEdits } from "./home";
export function ProductCard({ product: p }: { product: Product }) {
  const { add } = useStore();
  return (
    <article className="product-card">
      <Link href={"/product/" + p.slug} className="product-photo">
        <img src={p.image} alt={p.name} loading="lazy" />
        {p.sale_price && (
          <span className="product-badge">
            {Math.round((1 - p.sale_price / p.price!) * 100)}% OFF
          </span>
        )}
        {!p.stock && <span className="product-badge">OUT OF STOCK</span>}
      </Link>
      <div className="product-title">
        <Link href={"/product/" + p.slug}>
          <h3>{p.name}</h3>
        </Link>
        <span>{money(Number(p.sale_price || p.price))}</span>
      </div>
      {p.sale_price && <del>{money(Number(p.price))}</del>}
      <div className="product-actions">
        <Link className="text-link" href={"/product/" + p.slug}>
          View product <ArrowUpRight size={15} />
        </Link>
        <button
          aria-label={"Add " + p.name + " to bag"}
          className="add-bag"
          disabled={!p.stock}
          onClick={() => add(p)}
        >
          <Plus size={17} />
          <span>Add to bag</span>
        </button>
      </div>
    </article>
  );
}
export function Shop() {
  const { products, categories } = useStore();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const [category, setCategory] = useState(params.get("category") || "");
  const [sort, setSort] = useState("newest");
  const [availability, setAvailability] = useState("");
  const [max, setMax] = useState("");
  const [featured, setFeatured] = useState(false);
  useEffect(() => {
    setQ(params.get("q") || "");
    setCategory(params.get("category") || "");
  }, [params]);
  const filtered = products
    .filter(
      (p) =>
        (!q ||
          (p.name + " " + p.description)
            .toLowerCase()
            .includes(q.toLowerCase())) &&
        (!category || p.category_id === category) &&
        (!availability || p.stock > 0) &&
        (!max || Number(p.sale_price || p.price) <= Number(max)) &&
        (!featured || p.featured),
    )
    .sort((a, b) =>
      sort === "low"
        ? Number(a.sale_price || a.price) - Number(b.sale_price || b.price)
        : sort === "high"
          ? Number(b.sale_price || b.price) - Number(a.sale_price || a.price)
          : Date.parse(b.created_at) - Date.parse(a.created_at),
    );
  return (
    <div className="page-wrap">
      <PageHeading
        eyebrow="THE LAGLOW COLLECTION"
        title="Your everyday care, thoughtfully chosen."
        description="Explore skincare at your own pace. Get to know the details, then find what feels right for you."
      />
      <div className="shop-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            aria-label="Search products"
            placeholder="Search skincare"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select
          aria-label="Filter category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort products"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="newest">Newest first</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>
      <div className="shop-layout">
        <aside className="shop-filters">
          <h4>
            <SlidersHorizontal size={16} /> Refine your routine
          </h4>
          <label>
            Maximum price (NGN)
            <input
              type="number"
              min="0"
              placeholder="Any budget"
              value={max}
              onChange={(e) => setMax(e.target.value)}
            />
          </label>
          <label className="check-label">
            <input
              type="checkbox"
              checked={!!availability}
              onChange={(e) => setAvailability(e.target.checked ? "in" : "")}
            />{" "}
            In stock only
          </label>
          <label className="check-label">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />{" "}
            Featured products
          </label>
          <button
            className="text-link"
            onClick={() => {
              setQ("");
              setCategory("");
              setMax("");
              setFeatured(false);
              setAvailability("");
            }}
          >
            Reset filters
          </button>
          <div className="filter-help">
            <Leaf size={25} />
            <h3>A little guidance?</h3>
            <p>Talk through your preferences with our AI Beauty Consultant.</p>
            <Link className="text-link" href="/consultant">
              Start a conversation <ArrowRight size={14} />
            </Link>
          </div>
        </aside>
        <div>
          <div className="results-count">
            {filtered.length} {filtered.length === 1 ? "product" : "products"}
          </div>
          {filtered.length ? (
            <div className="product-grid shop-products">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <ShoppingBag size={34} strokeWidth={1} />
              <h2>
                {products.length
                  ? "No products match just yet."
                  : "Good things are being prepared."}
              </h2>
              <p>
                {products.length
                  ? "Try another search or remove a filter."
                  : "We’re checking product details before opening our online catalogue. We won’t guess prices, ingredients or stock. In the meantime, our team can help you explore what’s available."}
              </p>
              <WhatsApp>Ask our team about products</WhatsApp>
            </div>
          )}
        </div>
      </div>
      {!products.length && (
        <section className="shop-preview">
          <Eyebrow>A FIRST LOOK, NOT A LIVE CATALOGUE</Eyebrow>
          <h2>
            Inside the <em>Laglow collection.</em>
          </h2>
          <PhotoEdits />
        </section>
      )}
      <RecentlyViewed />
    </div>
  );
}
export function Categories() {
  const { categories } = useStore();
  return (
    <div className="page-wrap">
      <PageHeading
        eyebrow="FIND YOUR STARTING POINT"
        title="Care, by category."
        description="Browse the categories in our verified product catalogue."
      />
      {categories.length ? (
        <div className="category-grid">
          {categories.map((c) => (
            <Link
              className="category-card"
              href={"/shop?category=" + c.id}
              key={c.id}
            >
              {c.image && <img src={c.image} alt={c.name} />}
              <h3>
                {c.name}
                <ArrowUpRight size={18} />
              </h3>
              <p>{c.description}</p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Leaf size={34} />
          <h2>Our categories are coming together.</h2>
          <p>Only owner-approved categories and products will appear here.</p>
          <Link className="button dark" href="/shop">
            Explore Laglow <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </div>
  );
}
export function ProductDetail({ slug }: { slug: string }) {
  const { products, add, categories } = useStore();
  const p = products.find((p) => p.slug === slug);
  const [qty, setQty] = useState(1);
  const [image, setImage] = useState("");
  const router = useRouter();
  useEffect(() => {
    if (p) {
      setImage(p.image);
      try {
        const ids = JSON.parse(localStorage.getItem("laglow-recent") || "[]");
        localStorage.setItem(
          "laglow-recent",
          JSON.stringify(
            [p.id, ...ids.filter((id: string) => id !== p.id)].slice(0, 6),
          ),
        );
      } catch {}
    }
  }, [p]);
  if (!p)
    return (
      <div className="page-wrap empty-state">
        <h1>Product not available.</h1>
        <p>This product may be unpublished or not yet verified.</p>
        <Link className="button dark" href="/shop">
          Back to shop
        </Link>
      </div>
    );
  const gallery = [
    { url: p.image, alt: p.name },
    ...(p.product_images || []).sort((a, b) => a.position - b.position),
  ];
  return (
    <div className="page-wrap">
      <div className="breadcrumbs">
        <Link href="/shop">Shop</Link> /{" "}
        {categories.find((c) => c.id === p.category_id)?.name || "Skincare"} /{" "}
        {p.name}
      </div>
      <div className="product-detail">
        <div>
          <div className="detail-photo">
            <img src={image || p.image} alt={p.name} />
          </div>
          <div className="gallery-thumbs">
            {gallery.map((img, i) => (
              <button
                key={i}
                className={image === img.url ? "selected" : ""}
                onClick={() => setImage(img.url)}
                aria-label={"View photograph " + (i + 1)}
              >
                <img src={img.url} alt={img.alt} />
              </button>
            ))}
          </div>
        </div>
        <div className="product-info">
          <Eyebrow>THE LAGLOW COLLECTION</Eyebrow>
          <h1>{p.name}</h1>
          <div className="detail-price">
            {money(Number(p.sale_price || p.price))}
            {p.sale_price && <del>{money(Number(p.price))}</del>}
          </div>
          <p>{p.description}</p>
          <span className="stock">
            <span className="status-dot" />
            {p.stock > 0 ? `${p.stock} available` : "Currently out of stock"}
          </span>
          <div className="buy-row">
            <div className="quantity">
              <button
                aria-label="Decrease quantity"
                onClick={() => setQty(Math.max(1, qty - 1))}
              >
                <Minus size={14} />
              </button>
              <span>{qty}</span>
              <button
                aria-label="Increase quantity"
                disabled={qty >= p.stock}
                onClick={() => setQty(Math.min(p.stock, qty + 1))}
              >
                <Plus size={14} />
              </button>
            </div>
            <button
              className="button dark"
              disabled={!p.stock}
              onClick={() => add(p, qty)}
            >
              Add to bag <ShoppingBag size={17} />
            </button>
          </div>
          <button
            className="button outline full"
            disabled={!p.stock}
            onClick={() => {
              add(p, qty);
              router.push("/checkout");
            }}
          >
            Buy now <ArrowUpRight size={16} />
          </button>
          <WhatsApp
            className="text-link"
            message={`Hello Laglow Skincare, I’d like to ask about ${p.name}.`}
          >
            Ask about this product
          </WhatsApp>
          <div className="product-accordions">
            {[
              ["Intended use", p.intended_use],
              ["Ingredients", p.ingredients],
              ["Directions for use", p.directions],
              ["Suitable skin types", p.skin_types.join(", ")],
              ["Warnings", p.warnings],
            ].map(([n, v]) => (
              <details key={n}>
                <summary>
                  {n}
                  <Plus size={15} />
                </summary>
                <p>
                  {v || "Not supplied. Please contact our team before use."}
                </p>
              </details>
            ))}
          </div>
          <small>
            Follow the product label. General information does not replace
            qualified medical advice.
          </small>
        </div>
      </div>
      {products.some(
        (x) => x.id !== p.id && x.category_id === p.category_id,
      ) && (
        <section className="section no-padding">
          <h2>
            A little more to <em>explore.</em>
          </h2>
          <div className="product-grid">
            {products
              .filter((x) => x.id !== p.id && x.category_id === p.category_id)
              .slice(0, 4)
              .map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
          </div>
        </section>
      )}
      <RecentlyViewed exclude={p.id} />
    </div>
  );
}
export function CollectionPreview({ index }: { index: string }) {
  const e = photoEdits[Number(index)];
  if (!e)
    return (
      <div className="empty-state">
        <h1>Collection not found</h1>
        <Link href="/shop">Return to shop</Link>
      </div>
    );
  return (
    <div className="page-wrap">
      <div className="preview-detail">
        <img
          src={e.image}
          alt="Original Laglow product collection photograph"
        />
        <div>
          <Eyebrow>A LOOK INSIDE LAGLOW</Eyebrow>
          <h1>{e.title}</h1>
          <p>
            This is an original business photograph, not a purchasable product
            listing. Product identities, ingredients, directions, prices and
            availability will be published after owner review.
          </p>
          <p>
            Packaging text is not independent evidence of product benefits or
            certification.
          </p>
          <WhatsApp
            message={`Hello Laglow Skincare, I would like to know more about the photograph in “${e.title}”. Please confirm the products, ingredients, directions and prices.`}
          >
            Ask about this collection
          </WhatsApp>
          <Link className="text-link" href="/shop">
            Back to the collection <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
export function Collection({ slug }: { slug: string }) {
  const { collections, products } = useStore();
  const c = collections.find((c) => c.slug === slug);
  return (
    <div className="page-wrap">
      <PageHeading
        eyebrow="CURATED BY LAGLOW"
        title={c?.name || "Collection unavailable"}
        description={c?.description}
      />
      <div className="product-grid">
        {c &&
          products
            .filter((p) => c.product_ids?.includes(p.id))
            .map((p) => <ProductCard product={p} key={p.id} />)}
      </div>
      <Link href="/shop" className="text-link">
        Explore all skincare <ArrowRight size={16} />
      </Link>
    </div>
  );
}

export function RecentlyViewed({ exclude }: { exclude?: string }) {
  const { products } = useStore();
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    try {
      setIds(JSON.parse(localStorage.getItem("laglow-recent") || "[]"));
    } catch {}
  }, [exclude]);
  const viewed = ids
    .map((id) => products.find((p) => p.id === id && p.id !== exclude))
    .filter((p): p is Product => !!p)
    .slice(0, 4);
  if (!viewed.length) return null;
  return (
    <section className="section no-padding">
      <Eyebrow>A FAMILIAR LITTLE GLOW</Eyebrow>
      <h2 style={{ margin: "15px 0 28px" }}>
        Back for another <em>look?</em>
      </h2>
      <div className="product-grid">
        {viewed.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
