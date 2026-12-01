"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Copy,
  CheckCircle2,
  Upload,
  Package,
  LockKeyhole,
} from "lucide-react";
import { useStore, api } from "./store-context";
import { PageHeading, Eyebrow, WhatsApp } from "./shell";
import { money } from "@/lib/types";
export function Cart() {
  const { cart, products, setQuantity } = useStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const items = cart.map((item) => ({
    ...item,
    p: products.find((p) => p.id === item.id),
  }));
  const subtotal = items.reduce(
    (n, i) => n + Number(i.p?.sale_price || i.p?.price || 0) * i.quantity,
    0,
  );
  if (!mounted) return <div className="loading">Getting your bag ready…</div>;
  return (
    <div className="page-wrap">
      <PageHeading eyebrow="A MOMENT FOR YOURSELF" title="Your shopping bag." />
      {!cart.length ? (
        <div className="empty-state">
          <ShoppingBag size={45} strokeWidth={1} />
          <h2>A little room for something lovely.</h2>
          <p>
            Your bag is empty. Explore the collection or let us help you find a
            starting point.
          </p>
          <div className="flex center">
            <Link className="button dark" href="/shop">
              Explore skincare <ArrowUpRight size={16} />
            </Link>
            <Link className="button outline" href="/consultant">
              Ask your AI consultant
            </Link>
          </div>
        </div>
      ) : (
        <div className="commerce-grid">
          <div>
            {items.map(({ id, quantity, p }) => (
              <div className="cart-item" key={id}>
                {p && (
                  <Link href={"/product/" + p.slug}>
                    <img src={p.image} alt={p.name} />
                  </Link>
                )}
                <div>
                  <h3>{p?.name || "Product no longer available"}</h3>
                  <p>
                    {p
                      ? money(Number(p.sale_price || p.price))
                      : "Remove this item to continue."}
                  </p>
                  {p && p.stock < quantity && (
                    <p className="error">
                      {p.stock
                        ? `Only ${p.stock} available. Reduce the quantity to continue.`
                        : "This product is out of stock. Please remove it to continue."}
                    </p>
                  )}
                  {p && (
                    <div className="quantity">
                      <button
                        aria-label={"Decrease " + p.name}
                        onClick={() => setQuantity(id, quantity - 1)}
                      >
                        <Minus size={13} />
                      </button>
                      <span>{quantity}</span>
                      <button
                        disabled={quantity >= p.stock}
                        aria-label={"Increase " + p.name}
                        onClick={() => setQuantity(id, quantity + 1)}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  )}
                </div>
                <div className="cart-item-total">
                  <strong>
                    {p && money(Number(p.sale_price || p.price) * quantity)}
                  </strong>
                  <button
                    className="icon"
                    aria-label={"Remove " + (p?.name || "unavailable item")}
                    onClick={() => setQuantity(id, 0)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
            <Link className="text-link" href="/shop">
              Continue exploring <ArrowRight size={15} />
            </Link>
          </div>
          <aside className="order-summary">
            <h2>A thoughtful little summary.</h2>
            <div className="summary-line">
              <span>Subtotal</span>
              <strong>{money(subtotal)}</strong>
            </div>
            <div className="summary-line">
              <span>Delivery</span>
              <span>Calculated at checkout</span>
            </div>
            <p>
              Prices and stock are checked again securely when you place your
              order.
            </p>
            <Link className="button dark full" href="/checkout">
              Continue to checkout <ArrowRight size={16} />
            </Link>
            <div className="micro-copy">
              <ShieldCheck size={15} /> Manual OPay transfer · Verified by our
              team
            </div>
            <WhatsApp className="text-link">Need a hand?</WhatsApp>
          </aside>
        </div>
      )}
    </div>
  );
}
export function Checkout() {
  const { cart, products, delivery_zones, settings, clear, connected } =
    useStore();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [zone, setZone] = useState("");
  const [state, setState] = useState("");
  const [intent, setIntent] = useState<{
    idempotency: string;
    token: string;
  } | null>(null);
  useEffect(() => {
    try {
      const old = sessionStorage.getItem("laglow-intent");
      const i = old
        ? JSON.parse(old)
        : {
            idempotency: crypto.randomUUID(),
            token: crypto.randomUUID() + crypto.randomUUID(),
          };
      sessionStorage.setItem("laglow-intent", JSON.stringify(i));
      setIntent(i);
    } catch {}
  }, []);
  const items = cart.map((i) => ({
    ...i,
    p: products.find((p) => p.id === i.id),
  }));
  const subtotal = items.reduce(
    (a, i) => a + Number(i.p?.sale_price || i.p?.price || 0) * i.quantity,
    0,
  );
  const delivery = delivery_zones.find((z) => z.id === zone);
  const canOrder =
    connected &&
    cart.length > 0 &&
    items.every((i) => i.p && i.p.stock >= i.quantity) &&
    settings.payment_confirmed &&
    delivery_zones.length > 0;
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!intent) return;
    setBusy(true);
    try {
      const f = new FormData(e.currentTarget);
      const result = await api("/api/checkout", {
        ...Object.fromEntries(f),
        zone,
        items: cart,
        ...intent,
      });
      sessionStorage.setItem(
        "laglow-order",
        JSON.stringify({ reference: result.reference, token: intent.token }),
      );
      sessionStorage.removeItem("laglow-intent");
      clear();
      router.push("/order-confirmation");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="page-wrap">
      <PageHeading
        eyebrow="ONE STEP CLOSER"
        title="Care, on its way to you."
        description="Review your details and order. Payment is by manual OPay bank transfer after you place your order."
      />
      {!canOrder && (
        <div className="notice warning">
          <strong>Checkout is not available yet.</strong>{" "}
          {!connected
            ? "The store database still needs to be connected."
            : !cart.length
              ? "Add an available product to your bag first."
              : !delivery_zones.length
                ? "Our team needs to configure delivery locations and charges."
                : "A product is unavailable or payment details need confirmation."}{" "}
          <WhatsApp className="text-link">Ask for checkout assistance</WhatsApp>
        </div>
      )}
      <form onSubmit={submit} className="commerce-grid">
        <div className="form-card">
          <h2>Your details</h2>
          <div className="form-grid">
            <label>
              Full name *
              <input required name="name" autoComplete="name" maxLength={100} />
            </label>
            <label>
              Phone number *
              <input
                required
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="0800 000 0000"
              />
            </label>
            <label>
              WhatsApp number (optional)
              <input name="whatsapp" type="tel" />
            </label>
            <label>
              Email (optional)
              <input name="email" type="email" autoComplete="email" />
            </label>
          </div>
          <h2>Where should we send it?</h2>
          <div className="form-grid">
            <label>
              State *
              <select
                name="state"
                required
                value={state}
                onChange={(e) => {
                  setState(e.target.value);
                  setZone("");
                }}
              >
                <option value="">Select a delivery state</option>
                {[...new Set(delivery_zones.map((z) => z.state))].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              City *
              <input
                name="city"
                required
                autoComplete="address-level2"
                maxLength={100}
              />
            </label>
            <label className="span-all">
              Delivery area *
              <select
                required
                value={zone}
                onChange={(e) => setZone(e.target.value)}
              >
                <option value="">Select your delivery area</option>
                {delivery_zones
                  .filter((z) => z.state === state)
                  .map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name} — {money(Number(z.fee))}
                    </option>
                  ))}
              </select>
            </label>
            <label className="span-all">
              Full delivery address *
              <textarea
                name="address"
                required
                autoComplete="street-address"
                maxLength={500}
              />
            </label>
            <label className="span-all">
              Delivery instructions (optional)
              <textarea name="instructions" maxLength={1000} />
            </label>
          </div>
          <label className="check-label">
            <input type="checkbox" required /> I agree to the{" "}
            <Link href="/terms">Terms & Conditions</Link> and have read the{" "}
            <Link href="/privacy">Privacy Policy</Link>.
          </label>
        </div>
        <aside className="order-summary">
          <h2>Your order</h2>
          {items.map((i) => (
            <div className="summary-line" key={i.id}>
              <span>
                {i.p?.name || "Unavailable item"} × {i.quantity}
              </span>
              <strong>
                {money(Number(i.p?.sale_price || i.p?.price || 0) * i.quantity)}
              </strong>
            </div>
          ))}
          <div className="summary-line">
            <span>Subtotal</span>
            <span>{money(subtotal)}</span>
          </div>
          <div className="summary-line">
            <span>Delivery</span>
            <span>
              {delivery ? money(Number(delivery.fee)) : "Select an area"}
            </span>
          </div>
          <div className="summary-line total">
            <strong>Total</strong>
            <strong>{money(subtotal + Number(delivery?.fee || 0))}</strong>
          </div>
          <div className="payment-method">
            <span className="opay-logo">O</span>
            <div>
              <strong>OPay bank transfer</strong>
              <p>
                Place your order, then transfer and submit your receipt for
                manual review.
              </p>
            </div>
          </div>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button
            className="button dark full"
            disabled={busy || !canOrder || !zone || !intent}
          >
            {busy ? "Checking prices & stock…" : "Place order"}
            <ArrowRight size={16} />
          </button>
          <div className="micro-copy">
            <LockKeyhole size={14} /> Final total validated securely by our
            server.
          </div>
        </aside>
      </form>
    </div>
  );
}
export function Confirmation() {
  const { settings, toast } = useStore();
  const [access, setAccess] = useState<{
    reference: string;
    token: string;
  } | null>(null);
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("laglow-order");
      if (saved) {
        const a = JSON.parse(saved);
        setAccess(a);
        api("/api/order", a)
          .then(setOrder)
          .catch((e) => setError(e.message));
      }
    } catch {}
  }, []);
  const copy = async (s: string) => {
    try {
      await navigator.clipboard.writeText(s);
      toast("Copied to clipboard");
    } catch {
      toast("Unable to copy automatically. Select and copy the text.");
    }
  };
  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!access) return;
    setBusy(true);
    setError("");
    try {
      const f = new FormData(e.currentTarget);
      f.set("reference", access.reference);
      f.set("token", access.token);
      const r = await api("/api/receipt", f);
      setMessage(r.message);
      setOrder(await api("/api/order", access));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="page-wrap narrow">
      <PageHeading
        eyebrow="YOUR LAGLOW ORDER"
        title={
          order
            ? "Thank you for choosing a little care."
            : "Your order & payment."
        }
        description="An uploaded receipt is not payment confirmation. Every transfer is reviewed by our team."
      />
      {!access ? (
        <div className="empty-state">
          <Package size={35} />
          <h2>Looking for your order?</h2>
          <p>
            Payment access is kept in the browser session where you placed your
            order. Use order tracking to check its progress, or contact us for
            payment assistance.
          </p>
          <Link href="/track" className="button dark">
            Track my order
          </Link>
        </div>
      ) : !order ? (
        <div className="notice">{error || "Loading your order securely…"}</div>
      ) : (
        <>
          <div className="form-card">
            <div className="confirmation-icon">
              <CheckCircle2 size={32} />
            </div>
            <div className="summary-line">
              <span>Order reference</span>
              <button
                className="copy-value"
                onClick={() => copy(order.reference)}
              >
                {order.reference}
                <Copy size={15} />
              </button>
            </div>
            <div className="summary-line">
              <span>Order status</span>
              <strong>{order.status}</strong>
            </div>
            {order.order_items?.map((i: any, n: number) => (
              <div className="summary-line" key={n}>
                <span>
                  {i.name} × {i.quantity}
                </span>
                <strong>{money(i.unit_price * i.quantity)}</strong>
              </div>
            ))}
            <div className="summary-line">
              <span>Delivery</span>
              <strong>{money(Number(order.delivery_fee))}</strong>
            </div>
            <div className="summary-line total">
              <strong>Exact amount to transfer</strong>
              <strong>{money(Number(order.total))}</strong>
            </div>
            {order.payment_status !== "Paid" &&
            order.status !== "Cancelled" &&
            settings.payment_confirmed ? (
              <div className="payment-account">
                <Eyebrow>MANUAL BANK TRANSFER</Eyebrow>
                <h2>OPay</h2>
                <div className="account-number">
                  {settings.opay_number}
                  <button
                    aria-label="Copy account number"
                    className="icon"
                    onClick={() => copy(settings.opay_number)}
                  >
                    <Copy size={20} />
                  </button>
                </div>
                <strong>{settings.opay_name}</strong>
                <p>{settings.payment_instructions}</p>
                <small>
                  Check the recipient’s account name in your banking app before
                  sending.
                </small>
              </div>
            ) : (
              <div className="notice">
                {order.payment_status === "Paid"
                  ? "Your payment has been verified. Thank you."
                  : order.status === "Cancelled"
                    ? "This order has been cancelled. Do not send payment."
                    : "Payment instructions are currently unavailable. Contact our team before sending funds."}
              </div>
            )}
          </div>
          {order.payment_status !== "Paid" && order.status !== "Cancelled" && (
            <form className="form-card receipt-form" onSubmit={upload}>
              <h2>Already made your transfer?</h2>
              <p>
                Upload your payment receipt and enter the transaction reference.
                Never upload your PIN, password or OTP.
              </p>
              <label>
                Transaction reference *
                <input required name="transaction_reference" maxLength={200} />
              </label>
              <label className="file-drop">
                <Upload size={24} />
                <strong>Upload payment receipt</strong>
                <span>JPG, PNG or WebP · Maximum 3 MB</span>
                <input
                  type="file"
                  name="receipt"
                  required
                  accept="image/png,image/jpeg,image/webp"
                />
              </label>
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
              {message && (
                <div className="notice success" role="status">
                  {message}
                </div>
              )}
              <button className="button dark" disabled={busy}>
                {busy ? "Uploading securely…" : "Submit for verification"}
                <ArrowRight size={16} />
              </button>
            </form>
          )}
          <div className="flex between">
            <Link className="text-link" href="/track">
              Track this order <ArrowRight size={15} />
            </Link>
            <WhatsApp
              className="text-link"
              message={`Hello Laglow Skincare, I need assistance with order ${order.reference}.`}
            >
              Order support
            </WhatsApp>
          </div>
        </>
      )}
    </div>
  );
}
export function Track() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<any>(null);
  return (
    <div className="page-wrap narrow">
      <PageHeading
        eyebrow="EVERY STEP, WITH CARE"
        title="Where is your Laglow order?"
        description="Enter your order reference and the phone number used at checkout. We’ll show your progress without sharing private customer details."
      />
      <form
        className="form-card"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          setOrder(null);
          const f = new FormData(e.currentTarget);
          try {
            setOrder(await api("/api/track", Object.fromEntries(f)));
          } catch (e) {
            setError((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Order reference
          <input
            name="reference"
            required
            placeholder="LG-…"
            autoCapitalize="characters"
            maxLength={40}
          />
        </label>
        <label>
          Checkout phone number
          <input name="phone" type="tel" required placeholder="0800 000 0000" />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="button dark" disabled={busy}>
          {busy ? "Looking up your order…" : "Track my order"}
          <ArrowRight size={17} />
        </button>
      </form>
      {order && (
        <div className="form-card">
          <Eyebrow>{order.reference}</Eyebrow>
          <h2>{order.status}</h2>
          <p>Payment: {order.payment_status}</p>
          <ol className="timeline">
            {order.events.map((e: any, i: number) => (
              <li key={i}>
                <span />
                <div>
                  <strong>{e.status}</strong>
                  <small>
                    {new Date(e.created_at).toLocaleString("en-NG")}
                  </small>
                  {e.note && <p>{e.note}</p>}
                </div>
              </li>
            ))}
          </ol>
          {order.delivery_notes && <p>{order.delivery_notes}</p>}
          <WhatsApp
            message={`Hello Laglow Skincare, I need assistance with order ${order.reference}.`}
          >
            Ask about this order
          </WhatsApp>
        </div>
      )}
    </div>
  );
}
