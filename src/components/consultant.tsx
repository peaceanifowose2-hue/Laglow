"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  ArrowUp,
  ArrowUpRight,
  ArrowRight,
  Plus,
  MessageCircle,
  ShieldCheck,
  RotateCcw,
  Leaf,
  Check,
} from "lucide-react";
import { useStore, api } from "./store-context";
import { Eyebrow, WhatsApp, PageHeading } from "./shell";
import { ProductCard } from "./products";
import type { Product } from "@/lib/types";
type Message = {
  role: "user" | "assistant";
  content: string;
  products?: Product[];
};
export function Consultant() {
  const { settings, aiAvailable } = useStore();
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: settings.ai_greeting },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (messages.length > 1)
      bottom.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, busy]);
  async function send(text = input) {
    if (!text.trim() || busy) return;
    const next = [...messages, { role: "user" as const, content: text.trim() }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const r = await api("/api/consult", {
        messages: next
          .slice(-19)
          .map(({ role, content }) => ({ role, content })),
      });
      setMessages([
        ...next,
        { role: "assistant", content: r.message, products: r.products },
      ]);
    } catch (e) {
      setMessages([
        ...next,
        {
          role: "assistant",
          content:
            (e as Error).message +
            " You can always speak to a human on WhatsApp.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="consultant-page">
      <aside className="consult-sidebar">
        <Link href="/" className="text-link">
          ← Back to Laglow
        </Link>
        <div className="consult-sidebar-main">
          <span className="consult-avatar">
            <Sparkles size={31} strokeWidth={1} />
          </span>
          <Eyebrow>A LITTLE GUIDANCE, A LITTLE GLOW</Eyebrow>
          <h1>
            Let’s talk
            <br />
            about <em>your skin.</em>
          </h1>
          <p>
            A thoughtful conversation to help you explore your preferences. No
            pressure. No complicated questionnaire.
          </p>
          <div className="consult-points">
            <span>
              <Check size={16} /> Guidance at your own pace
            </span>
            <span>
              <Check size={16} /> Only verified catalogue information
            </span>
            <span>
              <Check size={16} /> A real team when you need one
            </span>
          </div>
          <Link className="quiz-entry" href="/quiz">
            <Leaf size={22} />
            <div>
              <strong>Prefer a quick starting point?</strong>
              <small>
                Try the skincare discovery quiz <ArrowRight size={12} />
              </small>
            </div>
          </Link>
        </div>
        <div className="consult-disclaimer">
          <ShieldCheck size={19} />
          <p>
            General skincare guidance, not medical advice. No diagnoses or
            guaranteed results. Avoid sharing private health or payment details.
          </p>
        </div>
      </aside>
      <div className="chat-panel">
        <div className="chat-header">
          <div className="flex">
            <Sparkles size={20} />
            <div>
              <strong>AI Beauty Consultant</strong>
              <small>By Laglow Skincare · AI-powered guidance</small>
            </div>
          </div>
          <button
            className="icon"
            aria-label="Start a new conversation"
            onClick={() =>
              setMessages([
                { role: "assistant", content: settings.ai_greeting },
              ])
            }
          >
            <RotateCcw size={18} />
          </button>
        </div>
        {(!aiAvailable || !settings.ai_enabled) && (
          <div className="chat-config-note">
            {settings.ai_enabled
              ? "AI connection pending"
              : "AI consultant is currently paused"}{" "}
            · Reach our team on WhatsApp below.
          </div>
        )}
        <div className="messages" aria-live="polite">
          {messages.map((m, i) => (
            <div key={i} className={"message " + m.role}>
              {m.role === "assistant" && (
                <span className="message-avatar">
                  <Sparkles size={16} />
                </span>
              )}
              <div>
                <div className="message-bubble">{m.content}</div>
                {!!m.products?.length && (
                  <div className="chat-products">
                    {m.products.map((p) => (
                      <div key={p.id}>
                        <ProductCard product={p} />
                        <p className="recommendation-note">
                          Catalogue note:{" "}
                          {p.intended_use ||
                            "Please check the full product details and confirm suitability with our team."}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {messages.length === 1 && (
            <div className="conversation-starters">
              <span>A FEW PLACES TO START</span>
              {[
                "I’m not sure of my skin type",
                "I’d like help with dark spots",
                "I want a simple skincare routine",
                "What products are available?",
              ].map((s) => (
                <button onClick={() => send(s)} key={s}>
                  {s}
                  <ArrowUpRight size={15} />
                </button>
              ))}
            </div>
          )}
          {busy && (
            <div className="message assistant">
              <span className="message-avatar">
                <Sparkles size={16} />
              </span>
              <div className="message-bubble thinking">
                Taking a thoughtful look<span>•••</span>
              </div>
            </div>
          )}
          <div ref={bottom} />
        </div>
        <div className="chat-composer">
          <WhatsApp className="human-handoff">
            {" "}
            <MessageCircle size={14} /> Prefer a personal touch?{" "}
            <strong>
              Speak to a human <ArrowUpRight size={12} />
            </strong>
          </WhatsApp>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <input
              aria-label="Your message to the AI Beauty Consultant"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tell us what’s on your mind…"
              maxLength={2000}
              disabled={busy}
            />
            <button
              className="send-button"
              aria-label="Send message"
              disabled={busy || !input.trim()}
            >
              <ArrowUp size={21} />
            </button>
          </form>
          <small>
            AI can make mistakes. Always check product labels and verified
            directions.
          </small>
        </div>
      </div>
    </div>
  );
}
const questions = [
  {
    key: "skin",
    title: "How would you describe your skin?",
    options: ["Oily", "Dry", "Combination", "Sensitive", "Not sure"],
  },
  {
    key: "concern",
    title: "What would you like to explore?",
    options: [
      "Pimples",
      "Dark spots",
      "Dryness",
      "Uneven skin tone",
      "Everyday care",
    ],
  },
  {
    key: "category",
    title: "What kind of care interests you?",
    options: ["Any category"],
  },
  {
    key: "budget",
    title: "What feels comfortable for your budget?",
    options: ["Any budget", "Under ₦5,000", "Under ₦10,000", "Under ₦20,000"],
  },
  {
    key: "avoid",
    title: "Any ingredients you prefer to avoid?",
    options: ["No preferences", "I’ll type them below"],
  },
];
export function Quiz() {
  const { categories, products } = useStore();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [avoid, setAvoid] = useState("");
  const [complete, setComplete] = useState(false);
  const q = questions[step];
  const opts =
    q.key === "category"
      ? ["Any category", ...categories.map((c) => c.name)]
      : q.options;
  const budget = answers.budget?.includes("5,")
    ? 5000
    : answers.budget?.includes("10,")
      ? 10000
      : answers.budget?.includes("20,")
        ? 20000
        : Infinity;
  const matches = products.filter(
    (p) =>
      p.skin_types.some(
        (s) => s.toLowerCase() === answers.skin?.toLowerCase(),
      ) &&
      Number(p.sale_price || p.price) <= budget &&
      p.ingredients &&
      p.directions &&
      p.stock > 0 &&
      (!answers.category ||
        answers.category === "Any category" ||
        p.category_id ===
          categories.find((c) => c.name === answers.category)?.id) &&
      (!answers.concern ||
        answers.concern === "Everyday care" ||
        (p.intended_use + " " + p.description)
          .toLowerCase()
          .includes(answers.concern.toLowerCase())) &&
      (!avoid.trim() ||
        avoid
          .split(",")
          .every(
            (i) =>
              !p.ingredients.toLowerCase().includes(i.trim().toLowerCase()),
          )),
  );
  return (
    <div className="page-wrap narrow">
      <PageHeading
        eyebrow="THE SKINCARE DISCOVERY QUIZ"
        title="A thoughtful place to start."
        description="Five optional questions to help you browse verified catalogue information. This quiz does not diagnose or determine medical suitability."
      />
      {!complete ? (
        <div className="form-card quiz-card">
          <div className="quiz-progress">
            {questions.map((_, i) => (
              <span key={i} className={i <= step ? "filled" : ""} />
            ))}
          </div>
          <Eyebrow>
            QUESTION {step + 1} OF {questions.length}
          </Eyebrow>
          <h2>{q.title}</h2>
          <div className="quiz-options">
            {opts.map((o) => (
              <button
                key={o}
                className={answers[q.key] === o ? "chosen" : ""}
                onClick={() => setAnswers({ ...answers, [q.key]: o })}
              >
                {o}
                {answers[q.key] === o ? (
                  <Check size={17} />
                ) : (
                  <Plus size={17} />
                )}
              </button>
            ))}
          </div>
          {q.key === "avoid" && answers.avoid === "I’ll type them below" && (
            <label>
              Ingredients to avoid (comma-separated)
              <input
                value={avoid}
                onChange={(e) => setAvoid(e.target.value)}
                placeholder="Enter ingredient names"
              />
              <small>
                Ingredient matching is not an allergy or safety assessment.
              </small>
            </label>
          )}
          <div className="flex between">
            <button
              className="text-link"
              onClick={() => (step > 0 ? setStep(step - 1) : setComplete(true))}
            >
              {step > 0 ? "Back" : "Skip quiz"}
            </button>
            <button
              className="button dark"
              onClick={() => (step < 4 ? setStep(step + 1) : setComplete(true))}
            >
              {answers[q.key] ? "Continue" : "Skip question"}
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      ) : (
        <div className="quiz-results">
          <h2>A little more to explore.</h2>
          <p>
            These are catalogue-text matches, not confirmed suitability or
            medical recommendations. Check labels and ask our team before use.
          </p>
          {matches.length && answers.skin && answers.skin !== "Not sure" ? (
            <div className="product-grid">
              {matches.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="notice">
              We don’t have enough verified catalogue information to show a
              responsible match for your answers. Our team can help you check
              product details.
            </div>
          )}
          <WhatsApp
            message={`Hello Laglow Skincare, I completed the discovery quiz and would like help checking product suitability and details.`}
          >
            Talk to our team
          </WhatsApp>
          <button
            className="text-link"
            onClick={() => {
              setComplete(false);
              setStep(0);
              setAnswers({});
              setAvoid("");
            }}
          >
            Start again <RotateCcw size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
