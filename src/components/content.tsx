"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Phone,
  Clock,
  MessageCircle,
  Sparkles,
  Leaf,
} from "lucide-react";
import { useStore, api } from "./store-context";
import { PageHeading, Eyebrow, WhatsApp, CareStrip } from "./shell";
import { editorial } from "@/lib/editorial";
export function About() {
  const { settings } = useStore();
  return (
    <>
      <div className="page-wrap">
        <PageHeading
          eyebrow="OUR STORY, YOUR EVERYDAY CARE"
          title="A little care. A little more you."
          description="Laglow Skincare is a skincare business rooted in Idimu, Lagos. We’re here to help you explore your skincare preferences and make informed choices."
        />
        <div className="story-grid">
          <div className="story-photo">
            <img
              src="/images/IMG_7300.webp"
              alt="Genuine Laglow product collection, photographed with flowers"
            />
          </div>
          <div>
            <Eyebrow>WELCOME TO LAGLOW</Eyebrow>
            <h2>
              Healthy skin.
              <br />
              Beautiful <em>confidence.</em>
            </h2>
            <p>
              Finding your way through skincare can feel overwhelming. Our
              approach starts with a conversation: what matters to you, what you
              want to know, and the information you need before choosing a
              product.
            </p>
            <p>
              We help customers explore skincare for concerns including pimples,
              dark spots and uneven skin tone. We don’t diagnose skin
              conditions, promise results or replace qualified medical advice.
            </p>
            <p>
              Our business profile describes us as “Best Organic Skin Care”.
              This is a business positioning statement, not evidence of organic
              certification or independent product verification.
            </p>
            <WhatsApp>Let’s get to know your preferences</WhatsApp>
          </div>
        </div>
        <div className="visit-card">
          <MapPin size={27} />
          <div>
            <h2>Find us in Lagos.</h2>
            <p>{settings.address}</p>
            <p>{settings.hours}</p>
          </div>
          <Link className="button dark" href="/contact">
            Plan your visit <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
      <CareStrip />
    </>
  );
}
export function Journal({ slug }: { slug?: string }) {
  const { articles, connected } = useStore();
  const items = connected ? articles : editorial;
  const a = items.find((x) => x.slug === slug);
  if (slug)
    return (
      <article className="page-wrap article-wrap">
        {a ? (
          <>
            <Link className="text-link" href="/journal">
              ← The Beauty Journal
            </Link>
            <PageHeading
              eyebrow="SKINCARE NOTES · GENERAL EDUCATION"
              title={a.title}
              description={a.excerpt}
            />
            {a.image && (
              <img
                className="article-image"
                src={a.image}
                alt="Original Laglow collection photograph"
              />
            )}
            <div className="prose">
              {a.body.split("\n\n").map((p: string, i: number) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <div className="notice">
              <Sparkles size={20} />
              <p>
                Want to talk through your preferences? Our AI Beauty Consultant
                is a place to begin, not a substitute for a healthcare
                professional.
              </p>
              <Link className="text-link" href="/consultant">
                Start a conversation <ArrowRight size={15} />
              </Link>
            </div>
          </>
        ) : (
          <PageHeading
            eyebrow="THE BEAUTY JOURNAL"
            title="Article not found."
          />
        )}
      </article>
    );
  return (
    <div className="page-wrap">
      <PageHeading
        eyebrow="THE BEAUTY JOURNAL"
        title="A little knowledge. A little glow."
        description="Thoughtful notes on reading labels, building everyday routines and making informed skincare choices. General education, without the big promises."
      />
      <div className="journal-grid">
        {items.map((a) => (
          <Link className="journal-card" href={"/journal/" + a.slug} key={a.id}>
            <div className="journal-image">
              <img
                src={a.image || "/images/IMG_7300.webp"}
                alt="Laglow collection photograph"
                loading="lazy"
              />
            </div>
            <span className="tiny-label">SKINCARE NOTES</span>
            <h3>
              {a.title}
              <ArrowUpRight size={18} />
            </h3>
            <p>{a.excerpt}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
export function Contact() {
  const { settings } = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  return (
    <div className="page-wrap">
      <PageHeading
        eyebrow="A REAL TEAM, A REAL CONVERSATION"
        title="We’re here for a little guidance."
        description="Have a question about products, payments or your order? Let’s talk."
      />
      <div className="contact-grid">
        <div>
          <div className="contact-method">
            <MessageCircle />
            <div>
              <h3>Let’s chat on WhatsApp.</h3>
              <p>For product details and personal assistance.</p>
              <WhatsApp className="text-link">
                Message Laglow <ArrowUpRight size={15} />
              </WhatsApp>
            </div>
          </div>
          <div className="contact-method">
            <Phone />
            <div>
              <h3>Give us a call.</h3>
              <a href={"tel:" + settings.phone.replace(/\s/g, "")}>
                {settings.phone}
              </a>
            </div>
          </div>
          <div className="contact-method">
            <MapPin />
            <div>
              <h3>Visit us in Idimu.</h3>
              <p>{settings.address}</p>
              <a
                className="text-link"
                target="_blank"
                rel="noopener noreferrer"
                href={
                  "https://www.google.com/maps/search/?api=1&query=" +
                  encodeURIComponent(settings.address)
                }
              >
                Open in Google Maps <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
          <div className="contact-method">
            <Clock />
            <div>
              <h3>A note on opening hours.</h3>
              <p>{settings.hours}</p>
            </div>
          </div>
          <div className="visit-note">
            <Leaf />
            <p>
              For persistent, severe or worsening skin symptoms, please seek
              advice from a qualified healthcare professional.
            </p>
          </div>
        </div>
        <form
          className="form-card"
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            setSuccess("");
            setBusy(true);
            const form = e.currentTarget;
            const f = new FormData(form);
            try {
              const r = await api("/api/contact", {
                ...Object.fromEntries(f),
                consent: true,
              });
              setSuccess(r.message);
              form.reset();
            } catch (e) {
              setError((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <h2>A note for our team.</h2>
          <p>
            We’ll save your message in our private inbox. For urgent assistance,
            use WhatsApp or call.
          </p>
          <label>
            Your name *<input name="name" required maxLength={100} />
          </label>
          <label>
            Email address *<input name="email" type="email" required />
          </label>
          <label>
            Your message *
            <textarea
              name="message"
              required
              minLength={10}
              maxLength={4000}
              rows={5}
            />
          </label>
          <label className="check-label">
            <input type="checkbox" required /> I agree to Laglow using these
            details to respond, as described in the{" "}
            <Link href="/privacy">Privacy Policy</Link>.
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {success && (
            <p className="notice success" role="status">
              {success}
            </p>
          )}
          <button className="button dark" disabled={busy}>
            {busy ? "Sending…" : "Send your message"}
            <ArrowUpRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
export function Legal({ type }: { type: "privacy" | "terms" }) {
  const { settings } = useStore();
  return (
    <div className="page-wrap legal-wrap">
      <PageHeading
        eyebrow="CLEAR INFORMATION, ALWAYS"
        title={
          type === "privacy" ? "Your privacy matters." : "Terms & Conditions."
        }
        description="Last updated 1 December 2026. Please contact Laglow if you need clarification before placing an order."
      />
      <div className="prose">
        {type === "privacy" ? (
          <>
            <h2>Who we are</h2>
            <p>
              {settings.name}, {settings.address} Telephone: {settings.phone}.
              Contact us by phone or WhatsApp to make a privacy request.
            </p>
            <h2>Information we use</h2>
            <p>
              To process orders, we collect your name, checkout phone number,
              delivery address and instructions, and optional email and WhatsApp
              number. We record ordered items, payment references and receipt
              images. Please do not upload bank passwords, PINs, OTPs, or
              unrelated personal information.
            </p>
            <h2>Why we use it</h2>
            <p>
              We use order information to fulfil purchases, verify bank
              transfers, provide support, prevent abuse and meet applicable
              legal obligations. Contact form details are used to respond to
              your enquiry. Newsletter signup is optional and based on your
              consent.
            </p>
            <h2>AI Beauty Consultant</h2>
            <p>
              When enabled, conversation messages are sent to Google Gemini to
              generate guidance. Do not share medical histories, skin
              photographs, payment credentials or sensitive personal
              information. We store an anonymous session count, not full chat
              transcripts. Conversation messages remain in the current page
              memory and are cleared when you leave or reset the conversation.
              Google processes requests under its applicable service terms;
              processing may occur outside Nigeria.
            </p>
            <h2>Storage and service providers</h2>
            <p>
              Supabase provides database, authentication and file storage.
              Vercel hosts the deployed website when configured. Payment
              receipts are private and accessible only through authorised
              operations. WhatsApp and Google Maps are external services with
              their own privacy practices.
            </p>
            <h2>Browser storage and cookies</h2>
            <p>
              We use essential browser storage for your shopping bag, recent
              product views, checkout request protection and temporary access to
              your order payment page. Admin authentication uses secure session
              cookies. No advertising or analytics trackers are included by
              default. Clearing your browser data may remove your cart or
              payment-page access, but does not delete a placed order.
            </p>
            <h2>Your choices and retention</h2>
            <p>
              You may request access, correction, deletion, restriction, or
              withdrawal of optional consent by contacting us. Some transaction
              records may need to be retained for legal, accounting or dispute
              purposes. We retain information only as needed for these purposes
              and review deletion requests individually. You may raise a
              complaint with the Nigeria Data Protection Commission. Contact us
              for information about retention or cross-border processing.
            </p>
            <h2>Newsletter</h2>
            <p>
              To stop newsletter communications or request deletion of your
              subscription, contact Laglow using the phone or WhatsApp details
              on this site.
            </p>
          </>
        ) : (
          <>
            <h2>About these terms</h2>
            <p>
              These terms govern purchases from {settings.name},{" "}
              {settings.address}. They do not remove rights you have under
              applicable Nigerian consumer protection law.
            </p>
            <h2>Products and information</h2>
            <p>
              Only published, owner-verified products can be purchased. Please
              read ingredients, directions and warnings before ordering. Product
              photographs show genuine business products; packaging may vary
              only when disclosed. Collection previews are not purchasable
              listings. No claim of organic certification, medical approval,
              diagnosis, cure or guaranteed results is made.
            </p>
            <h2>Prices, stock and orders</h2>
            <p>
              Prices are in Nigerian naira. The server validates current product
              prices, stock and configured delivery fees when creating an order.
              Your reference identifies the order. Order creation is an
              acknowledgement, not a statement that a transfer has been
              received.
            </p>
            <h2>Manual OPay transfers</h2>
            <p>
              Payment is made by bank transfer to the OPay account displayed on
              your order’s payment page. Always verify the account name in your
              banking app. Uploading a receipt or entering a transaction
              reference does not mark the order as paid. Only manual
              verification by an authorised administrator confirms payment. We
              will never ask for your PIN, password or OTP.
            </p>
            <h2>Delivery and changes</h2>
            <p>
              {settings.delivery_info} Delivery charges are shown before
              confirmation when a supported delivery area is selected. No
              delivery deadline is promised unless explicitly agreed with you.
              Contact Laglow with your order reference to request a change or
              cancellation; do not send unnecessary payment or personal
              credentials.
            </p>
            <h2>Returns and refunds</h2>
            <p>
              {settings.return_policy} Please report incorrect, damaged or
              faulty items promptly and keep the packaging and order reference.
              Contact our team for instructions; do not return products without
              discussing the issue with us. Refund eligibility and arrangements
              will be communicated individually, subject to applicable law.
            </p>
            <h2>Skincare guidance</h2>
            <p>
              The AI consultant and journal provide general education only. They
              are not medical services. Stop using a product if a reaction
              occurs, and seek appropriate professional assistance. Serious
              reactions require urgent medical help.
            </p>
            <h2>Contact and complaints</h2>
            <p>
              Contact {settings.phone} or use WhatsApp with your order
              reference. We will review concerns individually. These terms are
              governed by applicable Nigerian law.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
