"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import TrustAndOrders from "./TrustAndOrders";

/* ------------------------------------------------------------------ */
/*  Sample content – edit freely (numbers, prices and names are fake)  */
/* ------------------------------------------------------------------ */

const STATS = [
  { value: 12480, suffix: "+", label: "Active users" },
  { value: 3200, suffix: "+", label: "Verified wholesalers" },
  { value: 1850, suffix: "+", label: "Suppliers listed" },
  { value: 48000, suffix: "+", label: "Bulk orders completed" },
];

const AUDIENCES = [
  {
    id: "product",
    icon: "package",
    title: "Starting a product-based business?",
    text: "Distribute your products in bulk. eazy-buzy shows you real wholesaler buyers. Message them, talk directly and start growing your business.",
    points: ["See real, verified wholesaler buyers", "Send messages and negotiate directly", "Move from first contact to bulk order faster"],
    cta: { label: "Register as a supplier", href: "/register?role=supplier" },
  },
  {
    id: "wholesaler",
    icon: "warehouse",
    title: "Are you a wholesaler?",
    text: "Get bulk products and distribute them in the market. Find many suppliers across different product categories, contact them and grow your business.",
    points: ["Suppliers from many product categories", "Compare partners side by side", "Reorder from trusted suppliers in a few clicks"],
    cta: { label: "Register as a wholesaler", href: "/register?role=business" },
  },
];

const STEPS = [
  { title: "Register", text: "Create your business profile in minutes." },
  { title: "Find partners", text: "Browse verified suppliers and wholesalers." },
  { title: "Chat and agree", text: "Message directly and settle the terms." },
  { title: "Trade in bulk", text: "Place orders and grow with repeat business." },
];

const WHY = [
  { icon: "doc", title: "Less paperwork", text: "Profiles, quotes and agreements stay digital." },
  { icon: "shield", title: "More secure", text: "Every business is verified before it trades." },
  { icon: "bolt", title: "Easy to use", text: "Find a partner and start talking in a few clicks." },
];

const PARTNERS = [
  { name: "Sharma Agro Supplies", kind: "Supplier", category: "Grains and pulses", city: "Siliguri", rating: 4.9, reviews: 214 },
  { name: "Bengal Textile Hub", kind: "Supplier", category: "Apparel and fabric", city: "Kolkata", rating: 4.8, reviews: 176 },
  { name: "Metro Bulk Traders", kind: "Wholesaler", category: "FMCG", city: "Guwahati", rating: 4.7, reviews: 342 },
  { name: "Nova Packaging Co.", kind: "Supplier", category: "Packaging", city: "Patna", rating: 4.5, reviews: 98 },
];

const CHAT = [
  { from: "them", text: "Hello! We saw your listing. Can you supply 500 units every month?" },
  { from: "me", text: "Yes, we can. Sharing our bulk price list now." },
  { from: "them", text: "Great. Let's start with a trial order this week." },
  { from: "me", text: "Confirmed. Dispatch in 2 days." },
];

const PLANS = [
  { id: "monthly", name: "Monthly", price: "₹499", per: "per month", note: "Flexible, cancel anytime", featured: false },
  { id: "quarterly", name: "Quarterly", price: "₹1,299", per: "per 3 months", note: "Save 13% against monthly", featured: false },
  { id: "yearly", name: "Yearly", price: "₹3,999", per: "per year", note: "Save 33% against monthly", featured: true },
];
const PLAN_FEATURES = [
  "Verified business profile",
  "Unlimited partner search",
  "Direct messaging",
  "Ratings and reviews",
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

// Lets us pass CSS custom properties (e.g. --d) in style props
const cv = (vars: Record<string, string>) => vars as CSSProperties;

function useInView<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return { ref, seen };
}

function Section({
  id,
  className = "",
  threshold,
  children,
}: {
  id?: string;
  className?: string;
  threshold?: number;
  children: ReactNode;
}) {
  const { ref, seen } = useInView<HTMLElement>(threshold);
  return (
    <section id={id} ref={ref} className={`eh-sec ${className} ${seen ? "is-in" : ""}`}>
      <div className="eh-wrap">{children}</div>
    </section>
  );
}

function CountUp({ to, suffix = "", active }: { to: number; suffix?: string; active: boolean }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(to);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const dur = 1800;
    const tick = (t: number) => {
      const p = Math.min((t - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(to * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, to]);

  return (
    <>
      {n.toLocaleString("en-IN")}
      {suffix}
    </>
  );
}

const ICON_PATHS: Record<string, string[]> = {
  package: ["M12 2.5l8.5 4.7v9.6L12 21.5l-8.5-4.7V7.2z", "M3.5 7.2L12 12l8.5-4.8", "M12 12v9.5"],
  warehouse: ["M3 10l9-6 9 6v10.5H3z", "M9 20.5V14h6v6.5", "M9 17h6"],
  doc: ["M7 3h7l5 5v13H7z", "M14 3v5h5", "M10 13h6", "M10 17h4"],
  shield: ["M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", "M8.5 12l2.5 2.5 5-5"],
  bolt: ["M13 2L5 14h6l-1 8 8-12h-6z"],
  check: ["M5 12.5l4.5 4.5L19 7.5"],
};

function Icon({ name, size = 26, draw = false }: { name: string; size?: number; draw?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {ICON_PATHS[name].map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength={1}
          className={draw ? "eh-stroke" : undefined}
          style={draw ? { animationDelay: `${i * 140}ms` } : undefined}
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

function Star() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.8l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.7l-5.9 3.1 1.2-6.5L2.5 9.7l6.6-.9z" fill="#c9953c" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function Home() {
  return (
    <main className="eh-root">
      <style>{css}</style>

      {/* Stats */}
      <Section className="eh-stats" threshold={0.4}>
        <StatsRow />
      </Section>

      {/* Who it is for */}
      <Section>
        <h2 className="eh-h2 eh-r" style={cv({ "--d": "0ms" })}>
          Built for both sides of the supply chain
        </h2>
        <p className="eh-lead eh-r" style={cv({ "--d": "100ms" })}>
          Whether you make and supply products or buy in bulk to distribute them, eazy-buzy brings the right partners to you.
        </p>

        <div className="eh-aud-grid">
          {AUDIENCES.map((a, i) => (
            <article
              key={a.id}
              className={`eh-aud ${i === 0 ? "eh-from-left" : "eh-from-right"}`}
            >
              <div className="eh-aud-icon">
                <Icon name={a.icon} size={28} />
              </div>
              <h3>{a.title}</h3>
              <p>{a.text}</p>
              <ul>
                {a.points.map((p) => (
                  <li key={p}>
                    <span className="eh-tick">
                      <Icon name="check" size={14} />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
              <Link href={a.cta.href} className="eh-link-btn">
                {a.cta.label}
              </Link>
            </article>
          ))}
        </div>
      </Section>

      {/* Working pattern */}
      <Section id="how-it-works" className="eh-tint">
        <h2 className="eh-h2 eh-r">How eazy-buzy works</h2>
        <p className="eh-lead eh-r" style={cv({ "--d": "100ms" })}>
          Four simple steps from sign-up to your first bulk order.
        </p>

        <ol className="eh-steps">
          <span className="eh-steps-line" aria-hidden="true" />
          {STEPS.map((s, i) => (
            <li key={s.title} className="eh-step" style={cv({ "--d": `${400 + i * 450}ms` })}>
              <span className="eh-step-num">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* Why */}
      <Section>
        <h2 className="eh-h2 eh-r">Simple, secure and low on paperwork</h2>
        <div className="eh-why-grid">
          {WHY.map((w, i) => (
            <div key={w.title} className="eh-why eh-r" style={cv({ "--d": `${150 + i * 150}ms` })}>
              <div className="eh-why-icon">
                <Icon name={w.icon} size={30} draw />
              </div>
              <h3>{w.title}</h3>
              <p>{w.text}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Ratings + chat */}
      <Section className="eh-tint" threshold={0.2}>
        <h2 className="eh-h2 eh-r">Find your partner by rating, then start talking</h2>
        <p className="eh-lead eh-r" style={cv({ "--d": "100ms" })}>
          Every business is rated by the partners it has traded with, so you can choose with confidence and message them right away.
        </p>

        <div className="eh-duo">
          {/* Partners */}
          <div className="eh-panel">
            <div className="eh-panel-head">
              <strong>Top rated partners</strong>
              <span className="eh-chip">Sorted by rating</span>
            </div>
            <ul className="eh-partners">
              {PARTNERS.map((p, i) => (
                <li key={p.name} className="eh-partner" style={cv({ "--d": `${300 + i * 200}ms` })}>
                  <div className="eh-avatar">{p.name.charAt(0)}</div>
                  <div className="eh-partner-body">
                    <div className="eh-partner-top">
                      <span className="eh-partner-name">{p.name}</span>
                      <span className="eh-rate">
                        <Star />
                        {p.rating.toFixed(1)}
                      </span>
                    </div>
                    <div className="eh-partner-meta">
                      {p.kind}, {p.category} · {p.city} · {p.reviews} reviews
                    </div>
                    <div className="eh-bar">
                      <span style={cv({ "--w": `${(p.rating / 5) * 100}%` })} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Chat */}
          <div className="eh-panel eh-chat">
            <div className="eh-panel-head">
              <span className="eh-chat-who">
                <span className="eh-avatar eh-avatar-sm">M</span>
                <strong>Metro Bulk Traders</strong>
              </span>
              <span className="eh-online">Online</span>
            </div>
            <div className="eh-msgs">
              {CHAT.map((m, i) => (
                <div
                  key={i}
                  className={`eh-msg ${m.from === "me" ? "eh-msg-me" : "eh-msg-them"}`}
                  style={cv({ "--d": `${600 + i * 1100}ms` })}
                >
                  {m.text}
                </div>
              ))}
              <div className="eh-typing" style={cv({ "--d": `${600 + CHAT.length * 1100}ms` })}>
                <i />
                <i />
                <i />
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Verification + purchase orders */}
      <TrustAndOrders />

      {/* Pricing */}
      <Section id="pricing" threshold={0.2}>
        <h2 className="eh-h2 eh-r">Low-cost plans for every stage</h2>
        <p className="eh-lead eh-r" style={cv({ "--d": "100ms" })}>
          Pay monthly, quarterly or yearly. Every plan includes the full platform.
        </p>

        <div className="eh-plans">
          {PLANS.map((p, i) => (
            <div
              key={p.id}
              className={`eh-plan eh-r ${p.featured ? "eh-plan-featured" : ""}`}
              style={cv({ "--d": `${200 + i * 160}ms` })}
            >
              {p.featured && <span className="eh-badge">Best value</span>}
              <h3>{p.name}</h3>
              <div className="eh-price">
                <span>{p.price}</span>
                <small>{p.per}</small>
              </div>
              <p className="eh-plan-note">{p.note}</p>
              <ul>
                {PLAN_FEATURES.map((f) => (
                  <li key={f}>
                    <span className="eh-tick">
                      <Icon name="check" size={14} />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <Link href={`/register?plan=${p.id}`} className={p.featured ? "eh-btn-solid" : "eh-btn-outline"}>
                Choose {p.name.toLowerCase()}
              </Link>
            </div>
          ))}
        </div>
      </Section>

      {/* Closing band */}
      <Section className="eh-band" threshold={0.5}>
        <div className="eh-band-inner">
          <h2 className="eh-r">Ready to find your next business partner?</h2>
          <Link href="/register" className="eh-btn-brass eh-r" style={cv({ "--d": "200ms" })}>
            Register on eazy-buzy
          </Link>
        </div>
      </Section>
    </main>
  );
}

function StatsRow() {
  const { ref, seen } = useInView<HTMLDivElement>(0.4);
  return (
    <div ref={ref} className="eh-stats-grid">
      {STATS.map((s) => (
        <div key={s.label} className="eh-stat">
          <div className="eh-stat-num">
            <CountUp to={s.value} suffix={s.suffix} active={seen} />
          </div>
          <div className="eh-stat-label">{s.label}</div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const css = `
.eh-root {
  --ink: #14213d;
  --deep: #0d1527;
  --text: #4a5568;
  --line: #dbe1ea;
  --tint: #f5f7fa;
  --brass: #b8862f;
  --brass-light: #c9953c;
  --focus: #2f5bd8;

  background: #fff;
  color: var(--ink);
  font-family: "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif;
}
.eh-root *, .eh-root *::before, .eh-root *::after { box-sizing: border-box; }
.eh-root a:focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; }

.eh-wrap { max-width: 1280px; margin: 0 auto; padding: 0 24px; }
.eh-sec { padding: 88px 0; }
.eh-tint { background: var(--tint); border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }

.eh-h2 {
  margin: 0;
  max-width: 22em;
  font-size: clamp(26px, 3.2vw, 38px);
  line-height: 1.2;
  letter-spacing: -0.015em;
  font-weight: 700;
}
.eh-lead { margin: 14px 0 0; max-width: 38em; font-size: 17px; line-height: 1.65; color: var(--text); }

/* Generic reveal (headings, cards) */
.eh-r { opacity: 0; transform: translateY(14px); }
.is-in .eh-r { animation: eh-up 650ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards; animation-delay: var(--d, 0ms); }
@keyframes eh-up { to { opacity: 1; transform: none; } }

/* Stats */
.eh-stats { padding: 0; border-bottom: 1px solid var(--line); }
.eh-stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); }
.eh-stat { padding: 40px 16px; text-align: center; border-left: 1px solid var(--line); }
.eh-stat:first-child { border-left: 0; }
.eh-stat-num { font-size: clamp(30px, 4vw, 46px); font-weight: 700; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.eh-stat-label { margin-top: 6px; font-size: 15px; color: var(--text); }

/* Audiences */
.eh-aud-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 44px; }
.eh-aud {
  padding: 36px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: #fff;
  opacity: 0;
  transition: border-color 200ms, box-shadow 200ms;
}
.eh-aud:hover { border-color: var(--brass-light); box-shadow: 0 10px 30px rgba(20, 33, 61, 0.08); }
.eh-from-left { transform: translateX(-36px); }
.eh-from-right { transform: translateX(36px); }
.is-in .eh-from-left, .is-in .eh-from-right { animation: eh-slide 800ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards 250ms; }
@keyframes eh-slide { to { opacity: 1; transform: none; } }

.eh-aud-icon {
  display: inline-flex; align-items: center; justify-content: center;
  width: 56px; height: 56px; border-radius: 12px;
  background: var(--ink); color: #fff;
}
.eh-aud h3 { margin: 22px 0 0; font-size: 22px; line-height: 1.3; }
.eh-aud p { margin: 12px 0 0; font-size: 16px; line-height: 1.65; color: var(--text); }
.eh-aud ul, .eh-plan ul { list-style: none; margin: 22px 0 0; padding: 0; display: grid; gap: 10px; }
.eh-aud li, .eh-plan li { display: flex; align-items: center; gap: 10px; font-size: 15px; }
.eh-tick {
  display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
  width: 22px; height: 22px; border-radius: 50%;
  background: rgba(184, 134, 47, 0.14); color: var(--brass);
}
.eh-link-btn {
  display: inline-flex; margin-top: 28px; height: 44px; padding: 0 22px; align-items: center;
  font-size: 15px; font-weight: 600; color: var(--ink); text-decoration: none;
  border: 1px solid var(--ink); border-radius: 8px; transition: background 150ms, color 150ms;
}
.eh-link-btn:hover { background: var(--ink); color: #fff; }

/* Steps */
.eh-steps { position: relative; list-style: none; margin: 56px 0 0; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
.eh-steps-line {
  position: absolute; top: 24px; left: 12.5%; right: 12.5%; height: 2px;
  background: var(--line); overflow: hidden;
}
.eh-steps-line::after {
  content: ""; position: absolute; inset: 0; background: var(--brass-light);
  transform: scaleX(0); transform-origin: left;
}
.is-in .eh-steps-line::after { animation: eh-line 1900ms ease-in-out forwards 350ms; }
@keyframes eh-line { to { transform: scaleX(1); } }

.eh-step { position: relative; text-align: center; opacity: 0; transform: scale(0.92); }
.is-in .eh-step { animation: eh-pop 500ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards; animation-delay: var(--d); }
@keyframes eh-pop { to { opacity: 1; transform: none; } }
.eh-step-num {
  display: inline-flex; align-items: center; justify-content: center;
  width: 50px; height: 50px; border-radius: 50%;
  background: var(--ink); color: #fff; font-weight: 700; font-size: 18px;
  border: 4px solid var(--tint);
  position: relative;
}
.eh-step h3 { margin: 16px 0 0; font-size: 18px; }
.eh-step p { margin: 8px auto 0; max-width: 15em; font-size: 15px; line-height: 1.55; color: var(--text); }

/* Why */
.eh-why-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-top: 44px; }
.eh-why { padding: 8px 8px 8px 0; }
.eh-why-icon {
  display: inline-flex; align-items: center; justify-content: center;
  width: 62px; height: 62px; border-radius: 50%;
  border: 1.5px solid var(--brass-light); color: var(--ink);
}
.eh-why h3 { margin: 20px 0 0; font-size: 20px; }
.eh-why p { margin: 8px 0 0; font-size: 16px; line-height: 1.6; color: var(--text); max-width: 20em; }

.eh-stroke { stroke-dasharray: 1; stroke-dashoffset: 1; }
.is-in .eh-stroke { animation: eh-draw 1100ms ease forwards 300ms; }
@keyframes eh-draw { to { stroke-dashoffset: 0; } }

/* Duo panels */
.eh-duo { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 24px; margin-top: 44px; align-items: start; }
.eh-panel { background: #fff; border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
.eh-panel-head {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 16px 20px; border-bottom: 1px solid var(--line); font-size: 15px;
}
.eh-chip { font-size: 13px; color: var(--text); background: var(--tint); border: 1px solid var(--line); padding: 4px 10px; border-radius: 999px; }

.eh-partners { list-style: none; margin: 0; padding: 8px 20px 12px; }
.eh-partner {
  display: flex; gap: 14px; padding: 16px 0; border-bottom: 1px solid var(--line);
  opacity: 0; transform: translateX(-16px);
}
.eh-partner:last-child { border-bottom: 0; }
.is-in .eh-partner { animation: eh-slide 600ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards; animation-delay: var(--d); }
.eh-avatar {
  width: 44px; height: 44px; flex-shrink: 0; border-radius: 10px;
  display: inline-flex; align-items: center; justify-content: center;
  background: var(--ink); color: #fff; font-weight: 700; font-size: 18px;
}
.eh-avatar-sm { width: 32px; height: 32px; border-radius: 8px; font-size: 14px; }
.eh-partner-body { flex: 1; min-width: 0; }
.eh-partner-top { display: flex; justify-content: space-between; gap: 12px; align-items: center; }
.eh-partner-name { font-weight: 600; font-size: 16px; }
.eh-rate { display: inline-flex; align-items: center; gap: 4px; font-weight: 700; font-size: 15px; }
.eh-partner-meta { margin-top: 3px; font-size: 13.5px; color: var(--text); }
.eh-bar { margin-top: 10px; height: 6px; border-radius: 999px; background: var(--tint); border: 1px solid var(--line); overflow: hidden; }
.eh-bar span { display: block; height: 100%; width: var(--w); background: var(--brass-light); transform: scaleX(0); transform-origin: left; }
.is-in .eh-bar span { animation: eh-grow 1100ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards; animation-delay: calc(var(--d, 0ms) + 350ms); }
.is-in .eh-partner .eh-bar span { animation-delay: calc(var(--d) + 300ms); }
@keyframes eh-grow { to { transform: scaleX(1); } }

/* Chat */
.eh-chat-who { display: inline-flex; align-items: center; gap: 10px; }
.eh-online { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--text); }
.eh-online::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: #2f9e62; }
.eh-msgs { display: flex; flex-direction: column; gap: 12px; padding: 20px; min-height: 360px; background: var(--tint); }
.eh-msg {
  max-width: 82%; padding: 11px 15px; font-size: 14.5px; line-height: 1.5; border-radius: 14px;
  opacity: 0; transform: translateY(10px) scale(0.97);
}
.eh-msg-them { align-self: flex-start; background: #fff; border: 1px solid var(--line); border-bottom-left-radius: 4px; }
.eh-msg-me { align-self: flex-end; background: var(--ink); color: #fff; border-bottom-right-radius: 4px; }
.is-in .eh-msg { animation: eh-msg 450ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards; animation-delay: var(--d); }
@keyframes eh-msg { to { opacity: 1; transform: none; } }
.eh-typing {
  align-self: flex-start; display: none; gap: 4px; padding: 12px 14px; background: #fff;
  border: 1px solid var(--line); border-radius: 14px; border-bottom-left-radius: 4px; opacity: 0;
}
.is-in .eh-typing { display: inline-flex; animation: eh-msg 400ms ease forwards; animation-delay: var(--d); }
.eh-typing i { width: 6px; height: 6px; border-radius: 50%; background: #8a96a8; animation: eh-bounce 1.2s infinite ease-in-out; }
.eh-typing i:nth-child(2) { animation-delay: 0.15s; }
.eh-typing i:nth-child(3) { animation-delay: 0.3s; }
@keyframes eh-bounce { 0%, 80%, 100% { transform: translateY(0); opacity: 0.5; } 40% { transform: translateY(-4px); opacity: 1; } }

/* Pricing */
.eh-plans { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-top: 44px; align-items: stretch; }
.eh-plan {
  position: relative; display: flex; flex-direction: column;
  padding: 34px 30px; border: 1px solid var(--line); border-radius: 12px; background: #fff;
}
.eh-plan h3 { margin: 0; font-size: 20px; }
.eh-price { margin-top: 16px; display: flex; align-items: baseline; gap: 8px; }
.eh-price span { font-size: 40px; font-weight: 700; letter-spacing: -0.02em; }
.eh-price small { font-size: 14px; color: var(--text); }
.eh-plan-note { margin: 6px 0 0; font-size: 14px; color: var(--text); }
.eh-plan ul { margin-bottom: 28px; flex: 1; padding-top: 4px; }
.eh-plan-featured { border: 2px solid var(--brass-light); box-shadow: 0 12px 34px rgba(184, 134, 47, 0.16); }
.eh-badge {
  position: absolute; top: -13px; left: 30px; padding: 4px 12px; border-radius: 999px;
  background: var(--brass-light); color: var(--deep); font-size: 13px; font-weight: 700;
}
.is-in .eh-plan-featured .eh-badge { animation: eh-badge 2.6s ease-in-out infinite 1.5s; }
@keyframes eh-badge { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }

.eh-btn-solid, .eh-btn-outline, .eh-btn-brass {
  display: inline-flex; align-items: center; justify-content: center; height: 46px; padding: 0 24px;
  font-size: 15px; font-weight: 600; text-decoration: none; border-radius: 8px; transition: background 150ms, color 150ms;
}
.eh-btn-solid { background: var(--ink); color: #fff; border: 1px solid var(--ink); }
.eh-btn-solid:hover { background: #1f3260; }
.eh-btn-outline { color: var(--ink); border: 1px solid var(--ink); }
.eh-btn-outline:hover { background: var(--ink); color: #fff; }
.eh-btn-brass { background: var(--brass-light); color: var(--deep); border: 1px solid var(--brass-light); }
.eh-btn-brass:hover { background: #d8a74f; }

/* Band */
.eh-band { background: var(--deep); padding: 64px 0; }
.eh-band-inner { display: flex; align-items: center; justify-content: space-between; gap: 24px; flex-wrap: wrap; }
.eh-band h2 { margin: 0; max-width: 20em; color: #fff; font-size: clamp(22px, 2.8vw, 32px); line-height: 1.25; }
.eh-band a:focus-visible { outline-color: #fff; }

/* Responsive */
@media (max-width: 960px) {
  .eh-sec { padding: 64px 0; }
  .eh-wrap { padding: 0 20px; }
  .eh-stats-grid { grid-template-columns: repeat(2, 1fr); }
  .eh-stat:nth-child(3) { border-left: 0; }
  .eh-stat:nth-child(n+3) { border-top: 1px solid var(--line); }
  .eh-aud-grid, .eh-duo, .eh-plans, .eh-why-grid { grid-template-columns: 1fr; }
  .eh-steps { grid-template-columns: 1fr; gap: 28px; margin-top: 40px; }
  .eh-steps-line { display: none; }
  .eh-step { text-align: left; display: grid; grid-template-columns: 50px 1fr; column-gap: 16px; }
  .eh-step-num { grid-row: span 2; }
  .eh-step h3 { margin: 0; align-self: end; }
  .eh-step p { margin: 4px 0 0; max-width: none; }
  .eh-from-left, .eh-from-right { transform: translateY(24px); }
  .eh-msgs { min-height: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .eh-r, .eh-aud, .eh-step, .eh-partner, .eh-msg { opacity: 1; transform: none; animation: none !important; }
  .eh-stroke { stroke-dashoffset: 0; animation: none !important; }
  .eh-bar span { transform: none; animation: none !important; }
  .eh-steps-line::after { transform: none; animation: none !important; }
  .eh-typing { display: none !important; }
  .eh-badge { animation: none !important; }
}
`;