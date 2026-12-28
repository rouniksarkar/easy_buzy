"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/* ------------------------------------------------------------------ */
/*  Content (sample data – edit freely)                                */
/* ------------------------------------------------------------------ */

const VERIFY_STEPS = [
  { title: "Submit your details", text: "Add your GST number, PAN and business address before registration is complete." },
  { title: "Admin review", text: "Our admin team checks your details and documents." },
  { title: "Start trading", text: "Once approved, your profile gets a Verified badge and your account is ready." },
];

const VERIFY_ROWS = [
  { label: "GST number", value: "19ABCD••••F1Z5" },
  { label: "PAN", value: "ABCD••••4F" },
  { label: "Business address", value: "Siliguri, West Bengal" },
  { label: "Bank account proof", value: "Uploaded" },
];

const FEATURES = [
  {
    icon: "clipboard",
    title: "Purchase orders",
    text: "Wholesalers send a purchase order request from the chat. When the supplier accepts, the order is created.",
  },
  {
    icon: "pin",
    title: "Order tracking",
    text: "Follow every order from request to delivery, with a notification at each stage.",
  },
  {
    icon: "card",
    title: "Secure payments",
    text: "Pay online through Razorpay. Payment is recorded against the order automatically.",
  },
];

const ORDER_STEPS = [
  { title: "Request", text: "Wholesaler sends a purchase order" },
  { title: "Accepted", text: "Supplier accepts, order is created" },
  { title: "Paid", text: "Payment completed through Razorpay" },
  { title: "Shipped", text: "Supplier dispatches the goods" },
  { title: "Delivered", text: "Wholesaler confirms delivery" },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const cv = (vars: Record<string, string>) => vars as CSSProperties;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

function useInView<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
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

function Sec({
  id,
  tint,
  children,
}: {
  id?: string;
  tint?: boolean;
  children: ReactNode;
}) {
  const { ref, seen } = useInView<HTMLElement>(0.25);
  return (
    <section id={id} ref={ref} className={`to-sec ${tint ? "to-tint" : ""} ${seen ? "is-in" : ""}`}>
      <div className="to-wrap">{children}</div>
    </section>
  );
}

const ICONS: Record<string, string[]> = {
  clipboard: ["M9 4h6v3H9z", "M7 5.5H5v15.5h14V5.5h-2", "M9 12h6", "M9 16h4"],
  pin: ["M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z", "M12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z"],
  card: ["M3 6h18v12H3z", "M3 10h18", "M7 15h4"],
  check: ["M5 12.5l4.5 4.5L19 7.5"],
};

function Icon({ name, size = 24, draw = false }: { name: string; size?: number; draw?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {ICONS[name].map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength={1}
          className={draw ? "to-stroke" : undefined}
          style={draw ? { animationDelay: `${i * 140}ms` } : undefined}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function TrustAndOrders() {
  return (
    <>
      <style>{css}</style>
      <VerificationSection />
      <OrderSection />
    </>
  );
}

/* ------------------------- Verification --------------------------- */

function VerificationSection() {
  return (
    <Sec id="verification">
      <div className="to-split to-split-flip">
        {/* Mock verification card */}
        <div className="to-card to-vcard to-r" style={cv({ "--d": "200ms" })}>
          <div className="to-card-head">
            <strong>Business verification</strong>
            <span className="to-status">
              <span className="to-status-a">Pending review</span>
              <span className="to-status-b">
                <Icon name="check" size={14} />
                Verified
              </span>
            </span>
          </div>

          <ul className="to-vrows">
            {VERIFY_ROWS.map((r, i) => (
              <li key={r.label} style={cv({ "--d": `${700 + i * 550}ms` })}>
                <div>
                  <span className="to-vlabel">{r.label}</span>
                  <span className="to-vvalue">{r.value}</span>
                </div>
                <span className="to-vcheck">
                  <Icon name="check" size={14} />
                </span>
              </li>
            ))}
          </ul>

          <div className="to-vfoot">
            <span className="to-vfoot-a">An admin is reviewing your details</span>
            <span className="to-vfoot-b">Approved. You can now start trading.</span>
          </div>
        </div>

        {/* Text */}
        <div className="to-copy">
          <h2 className="to-h2 to-r">Only verified businesses can trade</h2>
          <p className="to-lead to-r" style={cv({ "--d": "100ms" })}>
            Every business shares its identity and business details before registration is complete. An admin approves each account, so you always deal with real partners.
          </p>

          <ol className="to-vsteps">
            {VERIFY_STEPS.map((s, i) => (
              <li key={s.title} className="to-r" style={cv({ "--d": `${300 + i * 200}ms` })}>
                <span className="to-vnum">{i + 1}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Sec>
  );
}

/* --------------------------- Orders ------------------------------- */

function OrderSection() {
  return (
    <Sec id="orders" tint>
      <div className="to-split">
        <div className="to-copy">
          <h2 className="to-h2 to-r">From purchase order to delivery, in one place</h2>
          <p className="to-lead to-r" style={cv({ "--d": "100ms" })}>
            Chat, agree and order without leaving the platform.
          </p>

          <div className="to-features">
            {FEATURES.map((f, i) => (
              <div key={f.title} className="to-feature to-r" style={cv({ "--d": `${250 + i * 180}ms` })}>
                <span className="to-ficon">
                  <Icon name={f.icon} size={24} draw />
                </span>
                <div>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <OrderTimeline />
      </div>
    </Sec>
  );
}

function OrderTimeline() {
  const { ref, seen } = useInView<HTMLDivElement>(0.35);
  const reduced = usePrefersReducedMotion();
  const [tick, setTick] = useState(0);

  // tick 0..7 → steps 1-5 complete one by one, hold, then replay
  useEffect(() => {
    if (!seen || reduced) return;
    setTick(1);
    const id = setInterval(() => setTick((t) => (t >= 7 ? 0 : t + 1)), 1500);
    return () => clearInterval(id);
  }, [seen, reduced]);

  const done = reduced ? ORDER_STEPS.length : Math.min(tick, ORDER_STEPS.length);
  const current = done > 0 ? ORDER_STEPS[done - 1].title : "New";
  const finished = done === ORDER_STEPS.length;

  return (
    <div ref={ref} className="to-card to-order to-r" style={cv({ "--d": "300ms" })}>
      <div className="to-card-head">
        <div>
          <strong>Order PO-2041</strong>
          <div className="to-order-sub">500 units · Basmati rice, 25 kg bags</div>
        </div>
        <span className={`to-chip ${finished ? "to-chip-done" : ""}`}>{current}</span>
      </div>

      <ol className="to-tl" aria-label="Order progress">
        {ORDER_STEPS.map((s, i) => {
          const isDone = done > i;
          const isCurrent = done === i + 1 && !finished;
          return (
            <li
              key={s.title}
              className={`to-tl-item ${isDone ? "is-done" : ""} ${isCurrent ? "is-current" : ""} ${done > i + 1 ? "seg-on" : ""}`}
            >
              <span className="to-node">
                {isDone ? <Icon name="check" size={16} /> : <span>{i + 1}</span>}
              </span>
              <div className="to-tl-text">
                <h4>{s.title}</h4>
                <p>{s.text}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="to-order-foot">
        <span>Total</span>
        <strong>₹1,85,000</strong>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */

const css = `
.to-sec {
  --ink: #14213d;
  --text: #4a5568;
  --line: #dbe1ea;
  --tint: #f5f7fa;
  --brass: #b8862f;
  --brass-light: #c9953c;
  --ok: #2f9e62;

  padding: 88px 0;
  background: #fff;
  color: var(--ink);
  font-family: "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif;
}
.to-sec *, .to-sec *::before, .to-sec *::after { box-sizing: border-box; }
.to-tint { background: var(--tint); border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.to-wrap { max-width: 1280px; margin: 0 auto; padding: 0 24px; }

.to-split { display: grid; grid-template-columns: 1fr 1fr; gap: 56px; align-items: center; }
.to-h2 { margin: 0; max-width: 20em; font-size: clamp(26px, 3.2vw, 38px); line-height: 1.2; letter-spacing: -0.015em; font-weight: 700; }
.to-lead { margin: 14px 0 0; max-width: 34em; font-size: 17px; line-height: 1.65; color: var(--text); }

/* reveal */
.to-r { opacity: 0; transform: translateY(14px); }
.is-in .to-r { animation: to-up 650ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards; animation-delay: var(--d, 0ms); }
@keyframes to-up { to { opacity: 1; transform: none; } }

.to-card { background: #fff; border: 1px solid var(--line); border-radius: 12px; box-shadow: 0 12px 34px rgba(20, 33, 61, 0.07); }
.to-card-head {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 18px 22px; border-bottom: 1px solid var(--line); font-size: 15px;
}

/* ---------- Verification ---------- */
.to-split-flip .to-vcard { order: 0; }
.to-status { position: relative; display: inline-grid; font-size: 13px; font-weight: 600; }
.to-status-a, .to-status-b {
  grid-area: 1 / 1; display: inline-flex; align-items: center; gap: 5px;
  padding: 5px 12px; border-radius: 999px; white-space: nowrap; justify-content: center;
}
.to-status-a { background: #fff6e3; color: #8a6420; border: 1px solid #ecd49c; }
.to-status-b { background: #e6f5ec; color: #1f7a48; border: 1px solid #b6e0c7; opacity: 0; transform: scale(0.9); }
.is-in .to-status-a { animation: to-out 400ms ease forwards 3200ms; }
.is-in .to-status-b { animation: to-in 500ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards 3400ms; }
@keyframes to-out { to { opacity: 0; transform: scale(0.9); } }
@keyframes to-in { to { opacity: 1; transform: none; } }

.to-vrows { list-style: none; margin: 0; padding: 8px 22px; }
.to-vrows li {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 16px 0; border-bottom: 1px solid var(--line);
}
.to-vrows li:last-child { border-bottom: 0; }
.to-vlabel { display: block; font-size: 13px; color: var(--text); }
.to-vvalue { display: block; margin-top: 2px; font-size: 16px; font-weight: 600; font-variant-numeric: tabular-nums; }
.to-vcheck {
  display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
  width: 26px; height: 26px; border-radius: 50%;
  background: var(--tint); border: 1px solid var(--line); color: transparent;
}
.is-in .to-vcheck { animation: to-check 450ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards; animation-delay: var(--d); }
@keyframes to-check {
  to { background: var(--ok); border-color: var(--ok); color: #fff; }
}

.to-vfoot { position: relative; display: grid; padding: 16px 22px; background: var(--tint); border-top: 1px solid var(--line); border-radius: 0 0 12px 12px; font-size: 14px; }
.to-vfoot-a, .to-vfoot-b { grid-area: 1 / 1; color: var(--text); }
.to-vfoot-b { color: #1f7a48; font-weight: 600; opacity: 0; }
.is-in .to-vfoot-a { animation: to-out 300ms ease forwards 3200ms; }
.is-in .to-vfoot-b { animation: to-in 500ms ease forwards 3400ms; }

.to-vsteps { list-style: none; margin: 36px 0 0; padding: 0; display: grid; gap: 22px; }
.to-vsteps li { display: flex; gap: 16px; align-items: flex-start; }
.to-vnum {
  flex-shrink: 0; width: 36px; height: 36px; border-radius: 50%;
  display: inline-flex; align-items: center; justify-content: center;
  background: var(--ink); color: #fff; font-weight: 700; font-size: 15px;
}
.to-vsteps h3 { margin: 0; font-size: 18px; }
.to-vsteps p { margin: 4px 0 0; font-size: 15px; line-height: 1.6; color: var(--text); max-width: 30em; }

/* ---------- Orders ---------- */
.to-features { margin-top: 36px; display: grid; gap: 26px; }
.to-feature { display: flex; gap: 16px; align-items: flex-start; }
.to-ficon {
  flex-shrink: 0; width: 52px; height: 52px; border-radius: 50%;
  display: inline-flex; align-items: center; justify-content: center;
  border: 1.5px solid var(--brass-light); color: var(--ink); background: #fff;
}
.to-feature h3 { margin: 0; font-size: 19px; }
.to-feature p { margin: 5px 0 0; font-size: 15.5px; line-height: 1.6; color: var(--text); max-width: 30em; }
.to-stroke { stroke-dasharray: 1; stroke-dashoffset: 1; }
.is-in .to-stroke { animation: to-draw 1000ms ease forwards 400ms; }
@keyframes to-draw { to { stroke-dashoffset: 0; } }

.to-order-sub { margin-top: 3px; font-size: 13.5px; color: var(--text); }
.to-chip {
  padding: 5px 14px; border-radius: 999px; font-size: 13px; font-weight: 700; white-space: nowrap;
  background: #fff6e3; color: #8a6420; border: 1px solid #ecd49c; transition: background 300ms, color 300ms, border-color 300ms;
}
.to-chip-done { background: #e6f5ec; color: #1f7a48; border-color: #b6e0c7; }

.to-tl { list-style: none; margin: 0; padding: 22px 22px 8px; }
.to-tl-item { position: relative; display: flex; gap: 16px; padding-bottom: 24px; }
.to-tl-item:last-child { padding-bottom: 16px; }
.to-node {
  position: relative; z-index: 1; flex-shrink: 0; width: 34px; height: 34px; border-radius: 50%;
  display: inline-flex; align-items: center; justify-content: center;
  background: #fff; border: 2px solid var(--line); color: var(--text); font-size: 14px; font-weight: 700;
  transition: background 350ms, border-color 350ms, color 350ms;
}
.is-done .to-node { background: var(--ink); border-color: var(--ink); color: #fff; }
.is-current .to-node { background: var(--brass-light); border-color: var(--brass-light); color: #0d1527; animation: to-ring 1.5s ease-out infinite; }
@keyframes to-ring {
  0% { box-shadow: 0 0 0 0 rgba(201, 149, 60, 0.5); }
  100% { box-shadow: 0 0 0 12px rgba(201, 149, 60, 0); }
}

/* connector between nodes */
.to-tl-item:not(:last-child)::before {
  content: ""; position: absolute; left: 16px; top: 34px; bottom: 0; width: 2px; background: var(--line);
}
.to-tl-item:not(:last-child)::after {
  content: ""; position: absolute; left: 16px; top: 34px; bottom: 0; width: 2px; background: var(--ink);
  transform: scaleY(0); transform-origin: top; transition: transform 700ms ease;
}
.to-tl-item.seg-on::after { transform: scaleY(1); }

.to-tl-text { padding-top: 5px; opacity: 0.55; transition: opacity 300ms; }
.is-done .to-tl-text, .is-current .to-tl-text { opacity: 1; }
.to-tl-text h4 { margin: 0; font-size: 16px; }
.to-tl-text p { margin: 3px 0 0; font-size: 14px; color: var(--text); }

.to-order-foot {
  display: flex; justify-content: space-between; align-items: center;
  padding: 16px 22px; border-top: 1px solid var(--line); background: var(--tint);
  border-radius: 0 0 12px 12px; font-size: 15px; color: var(--text);
}
.to-order-foot strong { font-size: 20px; color: var(--ink); font-variant-numeric: tabular-nums; }

/* ---------- Responsive ---------- */
@media (max-width: 960px) {
  .to-sec { padding: 64px 0; }
  .to-wrap { padding: 0 20px; }
  .to-split { grid-template-columns: 1fr; gap: 36px; }
  .to-split-flip .to-vcard { order: 2; }
}

@media (prefers-reduced-motion: reduce) {
  .to-r { opacity: 1; transform: none; animation: none !important; }
  .to-stroke { stroke-dashoffset: 0; animation: none !important; }
  .to-status-a { display: none; }
  .to-status-b { opacity: 1; transform: none; animation: none !important; }
  .to-vcheck { background: var(--ok); border-color: var(--ok); color: #fff; animation: none !important; }
  .to-vfoot-a { display: none; }
  .to-vfoot-b { opacity: 1; animation: none !important; }
  .to-node, .to-tl-item::after { transition: none; }
  .is-current .to-node { animation: none; }
}
`;