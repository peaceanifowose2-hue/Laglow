"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Settings,
  Image as ImageIcon,
  BookOpen,
  MessageCircle,
  ChevronRight,
  LogOut,
  Plus,
  Search,
  ArrowUpRight,
  ShieldCheck,
  X,
  Upload,
  Save,
  Trash2,
  AlertCircle,
  Menu,
  CheckCircle2,
} from "lucide-react";
import { api } from "./store-context";
import { Brand } from "./shell";
import { resources, type Field } from "@/lib/resources";
import { imageReviews, money, statuses, type Row } from "@/lib/types";
const navigation = [
  ["overview", "Overview"],
  ["orders", "Orders & payments"],
  ["products", "Products"],
  ["categories", "Categories"],
  ["product_images", "Product galleries"],
  ["image_reviews", "Image review"],
  ["delivery_zones", "Delivery"],
  ["collections", "Collections"],
  ["banners", "Homepage banners"],
  ["articles", "Beauty Journal"],
  ["reviews", "Customer reviews"],
  ["faqs", "FAQs"],
  ["ai_knowledge", "AI knowledge"],
  ["business_settings", "Business settings"],
  ["contact_messages", "Contact inbox"],
  ["newsletter_subscribers", "Newsletter"],
];
export function AdminLogin({ configured }: { configured: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  return (
    <div id="main" className="admin-login">
      <div className="admin-login-brand">
        <Brand />
        <Link href="/" className="text-link">
          Back to storefront <ArrowUpRight size={15} />
        </Link>
      </div>
      <div className="admin-login-grid">
        <div>
          <span className="consult-avatar">
            <ShieldCheck size={28} />
          </span>
          <div className="eyebrow">THE LAGLOW STUDIO</div>
          <h1>
            A little care,
            <br />
            <em>behind the scenes.</em>
          </h1>
          <p>
            Your private space to look after products, orders, payments and the
            people who choose Laglow.
          </p>
          {!configured && (
            <div className="notice warning">
              <strong>Cloud setup is pending.</strong>
              <p>
                No existing Nice Fashion Empire resources have been modified.
                Connect a dedicated Supabase project and apply the included
                migration to activate secure administration.
              </p>
              <ul>
                <li>Supabase URL, anon key and service-role key</li>
                <li>A Supabase Auth user added to the admins table</li>
                <li>Gemini API key for AI consultations</li>
                <li>Vercel project and deployment configuration</li>
              </ul>
            </div>
          )}
        </div>
        <form
          className="form-card"
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            setBusy(true);
            const f = new FormData(e.currentTarget);
            try {
              await api("/api/auth", Object.fromEntries(f));
              router.refresh();
            } catch (e) {
              setError((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <span className="tiny-label">AUTHORISED ADMINISTRATORS ONLY</span>
          <h2>Welcome back.</h2>
          <p>Sign in securely with your administrator account.</p>
          <label>
            Email address
            <input name="email" type="email" required autoComplete="username" />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
            />
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button className="button dark full" disabled={busy || !configured}>
            {busy ? "Signing in…" : "Sign in to your dashboard"}
            <ArrowUpRight size={17} />
          </button>
          <small>
            No public admin registration. Access must be granted by the project
            owner.
          </small>
        </form>
      </div>
    </div>
  );
}
export function Admin() {
  const router = useRouter();
  const [tab, setTab] = useState("overview");
  const [rows, setRows] = useState<Row[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState<Row | Record<string, any> | null>(
    null,
  );
  const [order, setOrder] = useState<Row | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [mobile, setMobile] = useState(false);
  const [choices, setChoices] = useState<{
    products: Row[];
    categories: Row[];
  }>({ products: [], categories: [] });
  async function load() {
    setLoading(true);
    setError("");
    try {
      const r = await api("/api/admin/" + tab, undefined, "GET");
      if (tab === "overview") setStats(r);
      else setRows(r);
      if (["products", "product_images"].includes(tab)) {
        const [products, categories] = await Promise.all([
          api("/api/admin/products", undefined, "GET"),
          api("/api/admin/categories", undefined, "GET"),
        ]);
        setChoices({ products, categories });
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
    setSearch("");
    setStatus("");
  }, [tab]);
  const filtered = rows.filter(
    (r) =>
      (!search ||
        JSON.stringify(r).toLowerCase().includes(search.toLowerCase())) &&
      (!status || r.status === status),
  );
  const definition = resources[tab];
  async function save(values: Record<string, any>) {
    try {
      await api("/api/admin/" + tab, { id: editing?.id, values });
      setEditing(null);
      setMessage("Your changes have been saved.");
      await load();
      router.refresh();
    } catch (e) {
      throw e;
    }
  }
  async function remove(row: Row) {
    if (
      !confirm(
        `Delete “${row.name || row.title || row.label || row.id}”? This cannot be undone. Unpublish products instead if you want to keep their records.`,
      )
    )
      return;
    try {
      await api("/api/admin/" + tab, { id: row.id }, "DELETE");
      setMessage("Record deleted.");
      load();
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <div className="admin-layout">
      <aside className={"admin-nav " + (mobile ? "open" : "")}>
        <Brand />
        <span className="tiny-label">THE LAGLOW STUDIO</span>
        <nav>
          {navigation.map(([key, title]) => (
            <button
              key={key}
              className={tab === key ? "selected" : ""}
              onClick={() => {
                setTab(key);
                setMobile(false);
              }}
            >
              {key === "overview" ? (
                <LayoutDashboard size={16} />
              ) : key === "orders" ? (
                <ShoppingBag size={16} />
              ) : key === "products" ? (
                <Package size={16} />
              ) : key === "business_settings" ? (
                <Settings size={16} />
              ) : (
                <ChevronRight size={15} />
              )}{" "}
              {title}
            </button>
          ))}
        </nav>
        <Link className="text-link" href="/">
          View storefront <ArrowUpRight size={14} />
        </Link>
        <button
          className="text-link"
          onClick={async () => {
            await api("/api/auth", undefined, "DELETE");
            router.refresh();
          }}
        >
          <LogOut size={15} /> Sign out
        </button>
      </aside>
      <div id="main" className="admin-main">
        <header className="admin-header">
          <button
            className="icon mobile-menu"
            aria-label="Toggle admin navigation"
            onClick={() => setMobile(!mobile)}
          >
            <Menu />
          </button>
          <div>
            <small>YOUR BUSINESS, THOUGHTFULLY MANAGED</small>
            <h1>{navigation.find(([k]) => k === tab)?.[1]}</h1>
          </div>
          <span className="pill">
            <ShieldCheck size={13} /> Secure admin session
          </span>
        </header>
        {error && (
          <div className="notice warning" role="alert">
            <AlertCircle size={18} />
            {error}
            <button className="text-link" onClick={load}>
              Retry
            </button>
          </div>
        )}
        {message && (
          <div className="notice success" role="status">
            {message}
            <button
              className="icon"
              aria-label="Dismiss"
              onClick={() => setMessage("")}
            >
              <X size={16} />
            </button>
          </div>
        )}
        {loading ? (
          <div className="loading">Loading your studio…</div>
        ) : tab === "overview" ? (
          <>
            <div className="admin-welcome">
              <div>
                <span className="tiny-label">WELCOME TO YOUR STUDIO</span>
                <h2>
                  Good care starts <em>here.</em>
                </h2>
                <p>
                  Keep your catalogue accurate and every payment personally
                  verified.
                </p>
              </div>
              <button className="button dark" onClick={() => setTab("orders")}>
                Review orders <ArrowUpRight size={16} />
              </button>
            </div>
            <div className="stats-grid">
              {[
                ["Total orders", stats?.orders],
                ["Pending orders", stats?.pending],
                ["Awaiting verification", stats?.payments],
                ["Verified paid orders", stats?.paid],
                ["Products", stats?.products],
                ["Verified payment revenue", money(stats?.revenue || 0)],
              ].map(([n, v]) => (
                <div key={n}>
                  <span>{n}</span>
                  <strong>{v ?? 0}</strong>
                </div>
              ))}
            </div>
            <div className="form-card">
              <h2>Low-stock watch.</h2>
              {stats?.low?.length ? (
                stats.low.map((p: Row) => (
                  <div className="summary-line" key={p.id}>
                    <span>{p.name}</span>
                    <strong>{p.stock} remaining</strong>
                  </div>
                ))
              ) : (
                <p>No low-stock products to show.</p>
              )}
            </div>
            <div className="notice">
              <ShieldCheck />
              <p>
                Only manually verified payments count toward revenue.
                Screenshots never confirm a payment automatically.
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="admin-toolbar">
              <div className="search-box">
                <Search size={17} />
                <input
                  aria-label="Search records"
                  value={search}
                  placeholder="Search records…"
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              {tab === "orders" && (
                <select
                  aria-label="Filter order status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="">All order statuses</option>
                  {statuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              )}
              {definition && !definition.readonly && (
                <button
                  className="button dark"
                  onClick={() =>
                    setEditing(tab === "business_settings" ? rows[0] || {} : {})
                  }
                >
                  {tab === "business_settings" ? (
                    <Settings size={16} />
                  ) : (
                    <Plus size={16} />
                  )}{" "}
                  {tab === "business_settings" ? "Edit settings" : "Add new"}
                </button>
              )}
              <button className="text-link" onClick={load}>
                Refresh
              </button>
            </div>
            {tab === "image_reviews" && (
              <div className="notice">
                <p>
                  Approval here does not publish a product or approve claims.
                  Verify product identity, permission, ingredients, directions
                  and price separately.
                </p>
              </div>
            )}
            {tab === "business_settings" ? (
              <div className="settings-summary form-card">
                <h2>Your business, at a glance.</h2>
                {rows[0] &&
                  [
                    "name",
                    "phone",
                    "whatsapp",
                    "address",
                    "hours",
                    "opay_name",
                    "opay_number",
                    "payment_instructions",
                    "delivery_info",
                  ].map((k) => (
                    <div className="summary-line" key={k}>
                      <span>
                        {
                          resources.business_settings.fields.find(
                            (f) => f.key === k,
                          )?.label
                        }
                      </span>
                      <strong>{String(rows[0][k])}</strong>
                    </div>
                  ))}
              </div>
            ) : tab === "image_reviews" ? (
              <div className="image-review-grid">
                {filtered.map((r) => (
                  <div className="review-image-card" key={r.id}>
                    <img src={r.url} alt={r.label} />
                    <div>
                      <span className="pill">
                        {r.approved ? "Reviewed" : "Awaiting review"}
                      </span>
                      <h3>{r.label}</h3>
                      <p>{r.notes}</p>
                      <div className="flex">
                        <button
                          className="text-link"
                          onClick={() => setEditing(r)}
                        >
                          Review / edit <ArrowUpRight size={15} />
                        </button>
                        <button
                          className="icon"
                          aria-label="Delete image record"
                          onClick={() => remove(r)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>{tab === "orders" ? "Order reference" : "Record"}</th>
                      <th>{tab === "orders" ? "Customer" : "Details"}</th>
                      <th>{tab === "orders" ? "Total" : "Status"}</th>
                      <th>
                        {tab === "orders"
                          ? "Order / payment status"
                          : "Created"}
                      </th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((r) => (
                      <tr key={r.id}>
                        <td>
                          {(r.image || r.url) && (
                            <img
                              className="table-image"
                              src={r.image || r.url}
                              alt=""
                            />
                          )}
                          <strong>
                            {r.reference ||
                              r.name ||
                              r.title ||
                              r.question ||
                              r.label ||
                              r.email ||
                              r.id}
                          </strong>
                        </td>
                        <td>
                          {tab === "orders"
                            ? r.customers?.name
                            : r.price
                              ? money(Number(r.sale_price || r.price))
                              : r.excerpt ||
                                r.answer?.slice(0, 80) ||
                                r.message?.slice(0, 100) ||
                                r.notes?.slice(0, 80) ||
                                r.state ||
                                "—"}
                        </td>
                        <td>
                          {tab === "orders"
                            ? money(Number(r.total))
                            : "published" in r
                              ? r.published
                                ? "Published"
                                : "Draft"
                              : "approved" in r
                                ? r.approved
                                  ? "Approved"
                                  : "Unapproved"
                                : "active" in r
                                  ? r.active
                                    ? "Active"
                                    : "Inactive"
                                  : "—"}
                        </td>
                        <td>
                          {tab === "orders" ? (
                            <>
                              <span className="pill">{r.status}</span>
                              <small>{r.payment_status}</small>
                            </>
                          ) : r.created_at ? (
                            new Date(r.created_at).toLocaleDateString("en-NG")
                          ) : (
                            "—"
                          )}
                        </td>
                        <td>
                          <div className="flex">
                            {tab === "orders" ? (
                              <button
                                className="text-link"
                                onClick={() => setOrder(r)}
                              >
                                Review <ArrowUpRight size={15} />
                              </button>
                            ) : !definition?.readonly ? (
                              <>
                                <button
                                  className="text-link"
                                  onClick={() => setEditing(r)}
                                >
                                  Edit
                                </button>
                                <button
                                  className="icon"
                                  aria-label="Delete record"
                                  onClick={() => remove(r)}
                                >
                                  <Trash2 size={15} />
                                </button>
                              </>
                            ) : (
                              <span className="tiny-label">PRIVATE</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!filtered.length && (
                  <div className="empty-state">
                    <Package size={30} />
                    <h2>No records here yet.</h2>
                    <p>
                      {search
                        ? "Try another search."
                        : "Add your first record using the button above."}
                    </p>
                  </div>
                )}
                <small className="table-note">
                  Showing up to{" "}
                  {tab === "orders" ? "500 orders" : "1,000 records"}.
                  Export/archive operational data as your store grows.
                </small>
              </div>
            )}
          </>
        )}
        {editing && definition && (
          <Editor
            title={definition.title}
            fields={definition.fields}
            value={editing}
            choices={choices}
            onClose={() => setEditing(null)}
            onSave={save}
          />
        )}{" "}
        {order && (
          <OrderEditor
            order={order}
            onClose={() => setOrder(null)}
            onSaved={() => {
              setOrder(null);
              setMessage("Order updated.");
              load();
              router.refresh();
            }}
          />
        )}
      </div>
    </div>
  );
}
function Editor({
  title,
  fields,
  value,
  choices,
  onClose,
  onSave,
}: {
  title: string;
  fields: Field[];
  value: Record<string, any>;
  choices: { products: Row[]; categories: Row[] };
  onClose: () => void;
  onSave: (v: Record<string, any>) => Promise<void>;
}) {
  const initial: Record<string, any> = {};
  fields.forEach(
    (f) =>
      (initial[f.key] =
        value[f.key] ??
        (f.type === "boolean"
          ? false
          : f.type === "array"
            ? []
            : f.type === "number"
              ? f.key === "stock" || f.key === "position" || f.key === "fee"
                ? 0
                : null
              : f.type === "uuid"
                ? null
                : "")),
  );
  const [v, setV] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState("");
  const update = (key: string, n: any) => setV((old) => ({ ...old, [key]: n }));
  async function upload(f: File, key: string) {
    setUploading(key);
    setError("");
    try {
      const form = new FormData();
      form.set("file", f);
      if (title === "Image review") form.set("private", "true");
      const r = await api("/api/admin/upload", form);
      update(key, r.url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploading("");
    }
  }
  return (
    <div className="overlay admin-modal-overlay">
      <section
        className="admin-modal"
        role="dialog"
        aria-modal="true"
        aria-label={"Edit " + title}
      >
        <div className="modal-head">
          <div>
            <span className="tiny-label">LAGLOW STUDIO</span>
            <h2>
              {value.id ? "Edit" : "Add"} {title.toLowerCase()}
            </h2>
          </div>
          <button className="icon" aria-label="Close editor" onClick={onClose}>
            <X />
          </button>
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            try {
              await onSave(v);
            } catch (e) {
              setError((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <div className="editor-fields">
            {fields.map((f) =>
              f.type === "boolean" ? (
                <label className="check-label" key={f.key}>
                  <input
                    type="checkbox"
                    checked={v[f.key]}
                    onChange={(e) => update(f.key, e.target.checked)}
                  />
                  {f.label}
                </label>
              ) : f.type === "image" ? (
                <div className="image-field" key={f.key}>
                  <label>
                    {f.label}
                    <input
                      value={v[f.key]}
                      placeholder="/images/… or uploaded image URL"
                      onChange={(e) => update(f.key, e.target.value)}
                    />
                  </label>
                  {v[f.key] && <img src={v[f.key]} alt="Image preview" />}
                  <label className="upload-control">
                    <Upload size={15} />
                    {uploading === f.key
                      ? "Uploading…"
                      : "Upload / replace photograph (max. 3 MB)"}
                    <input
                      type="file"
                      disabled={!!uploading}
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        if (e.target.files?.[0])
                          upload(e.target.files[0], f.key);
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => update(f.key, "")}
                  >
                    Remove image from this record
                  </button>
                </div>
              ) : f.type === "uuid" ? (
                <label key={f.key}>
                  {f.label}
                  <select
                    required={f.required}
                    value={v[f.key] || ""}
                    onChange={(e) => update(f.key, e.target.value || null)}
                  >
                    <option value="">Select…</option>
                    {(f.key === "category_id"
                      ? choices.categories
                      : choices.products
                    ).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <label key={f.key}>
                  {f.label}
                  {f.required ? " *" : ""}
                  {f.type === "textarea" ? (
                    <textarea
                      rows={5}
                      required={f.required}
                      value={v[f.key]}
                      onChange={(e) => update(f.key, e.target.value)}
                    />
                  ) : (
                    <input
                      required={f.required}
                      type={f.type === "number" ? "number" : "text"}
                      min={f.type === "number" ? 0 : undefined}
                      step={
                        ["stock", "position", "rating"].includes(f.key)
                          ? 1
                          : "any"
                      }
                      value={
                        f.type === "array"
                          ? v[f.key].join(", ")
                          : (v[f.key] ?? "")
                      }
                      onChange={(e) =>
                        update(
                          f.key,
                          f.type === "number"
                            ? e.target.value === ""
                              ? null
                              : Number(e.target.value)
                            : f.type === "array"
                              ? e.target.value
                                  .split(",")
                                  .map((s) => s.trim())
                                  .filter(Boolean)
                              : e.target.value,
                        )
                      }
                    />
                  )}
                </label>
              ),
            )}
          </div>
          {title === "Products" && (
            <div className="notice">
              Publishing is blocked until product details, ingredients,
              directions, photo and price are verified. Do not infer benefits or
              instructions from packaging photos.
            </div>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="modal-actions">
            <button type="button" className="button outline" onClick={onClose}>
              Cancel
            </button>
            <button className="button dark" disabled={busy || !!uploading}>
              <Save size={16} />
              {busy ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
function OrderEditor({
  order: o,
  onClose,
  onSaved,
}: {
  order: Row;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [status, setStatus] = useState(o.status);
  const [notes, setNotes] = useState(o.internal_notes || "");
  const [delivery, setDelivery] = useState(o.delivery_notes || "");
  const [decision, setDecision] = useState("Verified");
  const [reviewNote, setReviewNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState("");
  async function verify(submission: string) {
    if (
      !confirm(
        `Set this payment submission to “${decision}”? Confirm you have checked the actual bank transaction, not just the screenshot.`,
      )
    )
      return;
    setBusy(true);
    setError("");
    try {
      await api("/api/admin/verify", {
        submission,
        status: decision,
        notes: reviewNote,
      });
      onSaved();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="overlay admin-modal-overlay">
      <section
        className="admin-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Review order"
      >
        <div className="modal-head">
          <div>
            <span className="tiny-label">PRIVATE ORDER RECORD</span>
            <h2>{o.reference}</h2>
          </div>
          <button className="icon" aria-label="Close order" onClick={onClose}>
            <X />
          </button>
        </div>
        <h3>Customer & delivery</h3>
        <p>
          {o.customers?.name} · {o.customers?.phone}
        </p>
        <p>
          {o.customers?.email}{" "}
          {o.customers?.whatsapp && " · WhatsApp: " + o.customers.whatsapp}
        </p>
        <p>
          {o.address?.address}, {o.address?.city}, {o.address?.state}
        </p>
        <p>{o.address?.instructions}</p>
        {o.order_items?.map((i: Row) => (
          <div className="summary-line" key={i.id}>
            <span>
              {i.name} × {i.quantity}
            </span>
            <strong>{money(i.quantity * i.unit_price)}</strong>
          </div>
        ))}
        <div className="summary-line">
          <span>Delivery</span>
          <strong>{money(Number(o.delivery_fee))}</strong>
        </div>
        <div className="summary-line total">
          <strong>Total</strong>
          <strong>{money(Number(o.total))}</strong>
        </div>
        <h3>Payment submissions</h3>
        <div className="notice warning">
          Verify the transfer in your actual OPay transaction history before
          marking it paid. A screenshot alone is not confirmation.
        </div>
        {!o.payment_submissions?.length && (
          <p>No receipt has been submitted.</p>
        )}
        {o.payment_submissions?.map((s: Row) => (
          <div className="payment-review" key={s.id}>
            <div className="summary-line">
              <span>{s.transaction_reference}</span>
              <strong>{s.status}</strong>
            </div>
            <button
              className="text-link"
              onClick={async () => {
                try {
                  const r = await api(
                    "/api/admin/receipt?path=" +
                      encodeURIComponent(s.receipt_path),
                    undefined,
                    "GET",
                  );
                  setReceipt(r.signedUrl);
                } catch (e) {
                  setError((e as Error).message);
                }
              }}
            >
              View private receipt (60-second link) <ArrowUpRight size={14} />
            </button>
            {o.payment_status !== "Paid" && o.status !== "Cancelled" && (
              <>
                <label>
                  Verification decision
                  <select
                    value={decision}
                    onChange={(e) => setDecision(e.target.value)}
                  >
                    <option value="Verified">Verify payment</option>
                    <option value="Rejected">Reject payment</option>
                    <option value="Information Requested">
                      Request additional information
                    </option>
                  </select>
                </label>
                <label>
                  Internal review notes
                  <textarea
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                  />
                </label>
                <button
                  className="button dark"
                  disabled={busy}
                  onClick={() => verify(s.id)}
                >
                  Record verification decision
                </button>
              </>
            )}
            {s.payment_verifications?.map((v: Row) => (
              <div className="verification-log" key={v.id}>
                <strong>{v.status}</strong> ·{" "}
                {new Date(v.created_at).toLocaleString()}
                <small>Administrator: {v.admin_id}</small>
                <p>{v.notes}</p>
              </div>
            ))}
          </div>
        ))}
        {receipt && (
          <div className="receipt-preview">
            <img src={receipt} alt="Private payment receipt" />
            <button className="text-link" onClick={() => setReceipt("")}>
              Hide receipt
            </button>
          </div>
        )}
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            try {
              await api("/api/admin/orders", {
                id: o.id,
                status,
                internal_notes: notes,
                delivery_notes: delivery,
              });
              onSaved();
            } catch (e) {
              setError((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <h3>Order progress</h3>
          <label>
            Order status
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Internal notes (private)
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
          <label>
            Delivery notes (visible in tracking)
            <textarea
              value={delivery}
              onChange={(e) => setDelivery(e.target.value)}
            />
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="modal-actions">
            <button type="button" className="button outline" onClick={onClose}>
              Close
            </button>
            <button className="button dark" disabled={busy}>
              Save order progress <Save size={15} />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
