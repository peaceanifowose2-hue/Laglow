"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  ShoppingBag,
  Menu,
  X,
  Sparkles,
  MessageCircle,
  MapPin,
  Phone,
  ChevronDown,
  Leaf,
  Heart,
  ShieldCheck,
} from "lucide-react";
import { useStore, api } from "./store-context";
function socialLinks(text: string) {
  return text.split("\n").flatMap((s) => {
    try {
      const u = new URL(s.trim());
      return u.protocol === "https:" ? [u] : [];
    } catch {
      return [];
    }
  });
}
export const paths = [
  ["Home", "/"],
  ["Shop", "/shop"],
  ["Categories", "/categories"],
  ["Our Story", "/about"],
  ["Beauty Journal", "/journal"],
  ["Contact", "/contact"],
];
export function WhatsApp({
  children = "Let’s chat",
  message,
  className = "button outline",
  icon = true,
}: {
  children?: ReactNode;
  message?: string;
  className?: string;
  icon?: boolean;
}) {
  const { settings } = useStore();
  return (
    <a
      className={className}
      href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message || settings.handoff_message)}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      {icon && <MessageCircle size={17} />} {children}
    </a>
  );
}
export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Laglow Skincare home">
      la<span>glow</span>
      <small>S K I N C A R E</small>
    </Link>
  );
}
function Newsletter() {
  const { toast } = useStore();
  const [busy, setBusy] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        setBusy(true);
        try {
          const f = new FormData(form);
          const r = await api("/api/newsletter", {
            email: f.get("email"),
            consent: true,
          });
          toast(r.message);
          form.reset();
        } catch (e) {
          toast((e as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <label htmlFor="newsletter">A little glow in your inbox.</label>
      <div className="newsletter">
        <input
          id="newsletter"
          name="email"
          type="email"
          required
          placeholder="Your email address"
          aria-label="Email address"
        />
        <button aria-label="Join newsletter" disabled={busy}>
          <ArrowRight size={20} />
        </button>
      </div>
      <small>
        By subscribing, you agree to receive emails. Read our{" "}
        <Link href="/privacy">privacy notice</Link>. Unsubscribe by contacting
        us.
      </small>
    </form>
  );
}
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { settings, cart, products } = useStore();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");
  if (path.startsWith("/admin")) return children;
  return (
    <>
      <div className="announcement">
        <span>{settings.announcement}</span>
        <Link href="/consultant">
          Find your glow with a little guidance <ArrowUpRight size={13} />
        </Link>
      </div>
      <header className="header">
        <div className="nav-wrap">
          <button
            className="icon mobile-menu"
            aria-label="Open navigation"
            onClick={() => setMenu(true)}
          >
            <Menu size={23} />
          </button>
          <Brand />
          <nav aria-label="Main navigation">
            {paths.map(([name, url]) => (
              <Link
                key={url}
                className={path === url ? "active" : ""}
                href={url}
              >
                {name}
                {name === "Shop" && <ChevronDown size={12} />}
              </Link>
            ))}
          </nav>
          <div className="nav-actions">
            <Link href="/consultant" className="consult-link">
              <Sparkles size={16} /> AI Beauty Consultant
            </Link>
            <span className="nav-divider" />
            <button
              className="icon"
              aria-label="Search products"
              onClick={() => setSearch(true)}
            >
              <Search size={21} />
            </button>
            <Link
              className="icon bag"
              aria-label={`Shopping bag, ${cart.reduce((a, b) => a + b.quantity, 0)} items`}
              href="/cart"
            >
              <ShoppingBag size={21} />
              <b>{cart.reduce((a, b) => a + b.quantity, 0)}</b>
            </Link>
          </div>
        </div>
      </header>
      {menu && (
        <div className="overlay" onClick={() => setMenu(false)}>
          <aside className="mobile-panel" onClick={(e) => e.stopPropagation()}>
            <div className="flex between">
              <Brand />
              <button
                aria-label="Close navigation"
                className="icon"
                onClick={() => setMenu(false)}
              >
                <X />
              </button>
            </div>
            {[
              ...paths,
              ["AI Beauty Consultant", "/consultant"],
              ["Track my order", "/track"],
            ].map(([n, u]) => (
              <Link key={u} href={u} onClick={() => setMenu(false)}>
                {n}
                <ArrowUpRight size={18} />
              </Link>
            ))}
          </aside>
        </div>
      )}
      {search && (
        <div
          className="overlay search-overlay"
          onClick={() => setSearch(false)}
        >
          <section
            className="search-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Search products"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex between">
              <h2>Find your everyday essentials.</h2>
              <button
                className="icon"
                aria-label="Close search"
                onClick={() => setSearch(false)}
              >
                <X />
              </button>
            </div>
            <form
              className="search-box"
              onSubmit={(e) => {
                e.preventDefault();
                setSearch(false);
                router.push("/shop?q=" + encodeURIComponent(q));
              }}
            >
              <Search size={20} />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search skincare…"
                aria-label="Search skincare"
              />
              <button className="text-link">
                Search <ArrowRight size={16} />
              </button>
            </form>
            {products
              .filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))
              .slice(0, 4)
              .map((p) => (
                <Link
                  className="search-result"
                  key={p.id}
                  href={"/product/" + p.slug}
                  onClick={() => setSearch(false)}
                >
                  {p.name}
                  <ArrowUpRight size={16} />
                </Link>
              ))}
            {!products.length && (
              <p className="muted">
                Our online catalogue is being prepared. Ask our team about
                current products.
              </p>
            )}
          </section>
        </div>
      )}
      <main id="main">{children}</main>
      <footer>
        <div className="footer-grid">
          <div>
            <Brand />
            <p>{settings.description}</p>
            <WhatsApp className="text-link">
              Talk to us <ArrowUpRight size={14} />
            </WhatsApp>
            <div className="social-links">
              {socialLinks(settings.social_links).map((u) => (
                <a
                  key={u.href}
                  href={u.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {u.hostname.replace("www.", "")} <ArrowUpRight size={12} />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4>Explore Laglow</h4>
            {[
              ["Shop skincare", "/shop"],
              ["Our story", "/about"],
              ["AI Beauty Consultant", "/consultant"],
              ["Beauty Journal", "/journal"],
              ["Track my order", "/track"],
            ].map(([n, u]) => (
              <Link key={u} href={u}>
                {n}
              </Link>
            ))}
          </div>
          <div>
            <h4>We’re here for you</h4>
            <a href={"tel:" + settings.phone.replace(/\s/g, "")}>
              <Phone size={14} />
              {settings.phone}
            </a>
            <p className="address">
              <MapPin size={17} />
              {settings.address}
            </p>
            <small>{settings.hours}</small>
          </div>
          <Newsletter />
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {settings.name}. All rights reserved.
          </span>
          <span>Made with care, in Lagos.</span>
          <div>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms & Conditions</Link>
            <Link href="/admin">Admin</Link>
          </div>
        </div>
      </footer>
      <WhatsApp className="floating-whatsapp">WhatsApp us</WhatsApp>
    </>
  );
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="eyebrow">
      <span /> {children}
    </div>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="page-heading">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  );
}
export function CareStrip() {
  return (
    <div className="care-strip">
      <span>
        <Leaf /> Thoughtful skincare choices
      </span>
      <span>
        <Heart /> Personal guidance, real people
      </span>
      <span>
        <ShieldCheck /> Secure, manually verified payments
      </span>
      <span>
        <MapPin /> Proudly based in Lagos
      </span>
    </div>
  );
}
