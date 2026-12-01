"use client";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Star,
  Leaf,
  MessageCircle,
  MapPin,
  Check,
  Plus,
} from "lucide-react";
import { useStore } from "./store-context";
import { Eyebrow, CareStrip, WhatsApp } from "./shell";
import { ProductCard } from "./products";
import { editorial } from "@/lib/editorial";
export const photoEdits = [
  {
    image: "/images/IMG_7300.webp",
    title: "The face care edit",
    text: "A closer look at our Laglow collection.",
    tag: "A MOMENT FOR YOURSELF",
  },
  {
    image: "/images/IMG_7304.webp",
    title: "Your daily care ritual",
    text: "Explore the details with our team.",
    tag: "EVERYDAY ESSENTIALS",
  },
  {
    image: "/images/IMG_7303.webp",
    title: "Care, thoughtfully chosen",
    text: "Find a starting point for your routine.",
    tag: "THE LAGLOW COLLECTION",
  },
];
export function PhotoEdits() {
  return (
    <div className="photo-grid">
      {photoEdits.map((e, i) => (
        <Link
          href={"/collection-preview/" + i}
          className="photo-card"
          key={e.title}
        >
          <div className={"photo-frame photo-" + i}>
            <img
              src={e.image}
              alt={"Original Laglow business photograph: " + e.title}
              loading="lazy"
            />
            <span className="round-arrow">
              <ArrowUpRight size={20} />
            </span>
          </div>
          <div className="card-caption">
            <span className="tiny-label">{e.tag}</span>
            <h3>{e.title}</h3>
            <p>{e.text}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
export default function Home() {
  const {
    settings,
    products,
    categories,
    collections,
    reviews,
    articles,
    banners,
    connected,
  } = useStore();
  const featured = products.filter((p) => p.featured);
  const journal = connected ? articles : editorial;
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <Eyebrow>A LITTLE CARE. A BEAUTIFUL DIFFERENCE.</Eyebrow>
          <h1>
            {settings.hero_title === "Healthy Skin. Beautiful Confidence." ? (
              <>
                Healthy Skin.
                <br />
                Beautiful
                <br />
                <em>Confidence.</em>
              </>
            ) : (
              settings.hero_title
            )}
          </h1>
          <p>{settings.hero_description}</p>
          <div className="hero-buttons">
            <Link className="button dark" href="/shop">
              Shop skincare <ArrowUpRight size={17} />
            </Link>
            <Link className="hero-consult" href="/consultant">
              <span>
                <Sparkles size={19} />
              </span>{" "}
              Meet your AI Beauty Consultant <ArrowRight size={15} />
            </Link>
          </div>
          <div className="hero-rating">
            <div className="rating-icon">
              <Star size={18} fill="currentColor" />
            </div>
            <div>
              <strong>
                {Number(settings.review_rating).toFixed(1)} on Google
              </strong>
              <small>
                Based on {settings.review_count}{" "}
                {settings.review_count === 1 ? "review" : "reviews"} · A Lagos
                skincare business
              </small>
            </div>
          </div>
        </div>
        <div className="hero-image">
          <img
            src={settings.hero_image}
            alt="Original Laglow photograph of a labelled bottle, face cream and packaged bar with flowers"
            fetchPriority="high"
          />
          <div className="image-kicker">
            <span className="little-line" /> REAL CARE. YOUR OWN GLOW.
          </div>
          <div className="hero-stamp">
            Care for your skin.
            <br />
            <em>Feel like yourself.</em>
            <span>THE LAGLOW PHILOSOPHY</span>
          </div>
          <div className="photo-note">FROM THE LAGLOW PHOTO COLLECTION.</div>
        </div>
        <div className="hero-number">
          01 <span>/ THE EVERYDAY GLOW</span>
        </div>
      </section>
      <CareStrip />
      <section className="section collection-section">
        <div className="section-top">
          <div>
            <Eyebrow>YOUR ROUTINE, YOUR WAY</Eyebrow>
            <h2>
              A little care for <em>every day.</em>
            </h2>
          </div>
          <Link className="text-link" href="/shop">
            Explore the collection <ArrowUpRight size={17} />
          </Link>
        </div>
        {categories.length > 0 ? (
          <div className="category-grid">
            {categories.map((c) => (
              <Link
                href={"/shop?category=" + c.id}
                className="category-card"
                key={c.id}
              >
                {c.image && <img src={c.image} alt={c.name} loading="lazy" />}
                <h3>
                  {c.name}
                  <ArrowUpRight size={20} />
                </h3>
              </Link>
            ))}
          </div>
        ) : (
          <PhotoEdits />
        )}
        {!products.length && (
          <div className="catalogue-note">
            <span className="status-dot" />
            <span>
              A first look at Laglow. Our verified online catalogue is being
              prepared.
            </span>
            <WhatsApp className="text-link" icon={false}>
              Ask about a product <ArrowRight size={14} />
            </WhatsApp>
          </div>
        )}
      </section>
      {featured.length > 0 && (
        <section className="section">
          <div className="section-top">
            <div>
              <Eyebrow>CHOSEN WITH CARE</Eyebrow>
              <h2>
                Meet your new <em>essentials.</em>
              </h2>
            </div>
            <Link href="/shop" className="text-link">
              Shop all <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="product-grid">
            {featured.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
      <section className="consult-feature">
        <div className="consult-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="art-star">
            <Sparkles strokeWidth={0.8} />
          </div>
          <div className="mini-note note-one">
            <span className="mini-circle">
              <Leaf size={17} />
            </span>{" "}
            Your skin. Your preferences.
          </div>
          <div className="mini-note note-two">
            <span className="mini-circle">
              <Sparkles size={17} />
            </span>{" "}
            A thoughtful place to start.
          </div>
          <span className="art-word">
            a little guidance,
            <br />
            <em>a little glow.</em>
          </span>
        </div>
        <div className="consult-feature-copy">
          <span className="pill">
            <Sparkles size={13} /> MEET YOUR AI BEAUTY CONSULTANT
          </span>
          <h2>
            Not sure what
            <br />
            your skin <em>needs?</em>
          </h2>
          <p>
            Let’s take the guesswork out of getting started. Get personalised
            skincare guidance and explore products that may suit your
            preferences.
          </p>
          <Link href="/consultant" className="button dark">
            Let’s talk about your skin <ArrowUpRight size={17} />
          </Link>
          <div className="micro-copy">
            <Check size={13} /> A conversation, not a complicated questionnaire.
          </div>
          <small>General skincare guidance. Not medical advice.</small>
        </div>
      </section>
      <section className="section why-section">
        <div className="why-heading">
          <Eyebrow>BEAUTY BEGINS WITH TRUST</Eyebrow>
          <h2>
            Thoughtful care.
            <br />
            <em>Real connection.</em>
          </h2>
          <p>
            Skincare is personal. We believe choosing it should feel that way,
            too.
          </p>
          <Link href="/about" className="text-link">
            Get to know Laglow <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="why-grid">
          <div>
            <Leaf />
            <h3>Information, not guesswork.</h3>
            <p>
              We share verified product details so you can make informed
              choices.
            </p>
          </div>
          <div>
            <MessageCircle />
            <h3>A real team to talk to.</h3>
            <p>Need a little help? Connect directly with Laglow on WhatsApp.</p>
          </div>
          <div>
            <MapPin />
            <h3>Rooted in Lagos.</h3>
            <p>
              Find us at VIP Pavilion, Diamond Estate, Idimu. We’re happy to
              hear from you.
            </p>
          </div>
          <div>
            <Check />
            <h3>Payment with clarity.</h3>
            <p>
              OPay bank transfer, with payment submissions personally reviewed
              by our team.
            </p>
          </div>
        </div>
      </section>
      {collections.length > 0 && (
        <section className="section">
          <Eyebrow>CURATED BY LAGLOW</Eyebrow>
          <h2>
            Discover our <em>collections.</em>
          </h2>
          <div className="photo-grid">
            {collections.map((c) => (
              <Link
                key={c.id}
                className="photo-card"
                href={"/collections/" + c.slug}
              >
                {c.image && (
                  <div className="photo-frame">
                    <img src={c.image} alt={c.name} />
                  </div>
                )}
                <h3>{c.name}</h3>
                <p>{c.description}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
      {banners.map((b) => (
        <section className="section banner-block" key={b.id}>
          {b.image && <img src={b.image} alt="" loading="lazy" />}
          <div>
            <h2>{b.title}</h2>
            <p>{b.body}</p>
            <Link className="button dark" href={b.href || "/shop"}>
              Explore <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      ))}
      {reviews.length > 0 && (
        <section className="section reviews-section">
          <Eyebrow>SHARED BY OUR CUSTOMERS</Eyebrow>
          <h2>
            In their <em>own words.</em>
          </h2>
          <div className="review-grid">
            {reviews.map((r) => (
              <blockquote key={r.id}>
                <div aria-label={`${r.rating} out of 5 stars`}>
                  {"★".repeat(r.rating)}
                </div>
                <p>“{r.body}”</p>
                <cite>{r.name}</cite>
              </blockquote>
            ))}
          </div>
        </section>
      )}
      <section className="section journal-section">
        <div className="section-top">
          <div>
            <Eyebrow>THE BEAUTY JOURNAL</Eyebrow>
            <h2>
              A little knowledge. <em>A little glow.</em>
            </h2>
          </div>
          <Link href="/journal" className="text-link">
            Read the journal <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="journal-grid">
          {journal.slice(0, 3).map((a, i) => (
            <Link
              href={"/journal/" + a.slug}
              className="journal-card"
              key={a.id}
            >
              <div className={"journal-image journal-image-" + i}>
                <img
                  src={a.image || "/images/IMG_7300.webp"}
                  alt="Laglow skincare collection"
                  loading="lazy"
                />
              </div>
              <span className="tiny-label">
                {"tag" in a ? a.tag : "SKINCARE NOTES"} · 3 MIN READ
              </span>
              <h3>
                {a.title}
                <ArrowUpRight size={18} />
              </h3>
              <p>{a.excerpt}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="final-cta">
        <Eyebrow>LET’S FIND YOUR EVERYDAY GLOW</Eyebrow>
        <h2>
          Your skincare journey
          <br />
          starts <em>here.</em>
        </h2>
        <p>A considered routine. A little guidance. A moment for you.</p>
        <div className="flex center">
          <Link className="button dark" href="/shop">
            Explore products <ArrowUpRight size={17} />
          </Link>
          <Link className="button outline" href="/consultant">
            <Sparkles size={16} /> Speak to your AI consultant
          </Link>
        </div>
      </section>
    </>
  );
}
