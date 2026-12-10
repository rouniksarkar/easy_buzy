"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const HEADLINE = "One platform for small businesses, suppliers and wholesalers.";
const POINTS = ["Verified suppliers", "Bulk pricing", "Simple ordering"];

// Hub position and the three connected parties (SVG coordinates)
const HUB = { x: 260, y: 215 };
const NODES = [
  { id: "supplier", label: "Suppliers", x: 260, y: 62, labelSide: "right" as const },
  { id: "wholesaler", label: "Wholesalers", x: 78, y: 330, labelSide: "below" as const },
  { id: "business", label: "Small businesses", x: 442, y: 330, labelSide: "below" as const },
];

export default function HeroSection() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const words = HEADLINE.split(" ");

  return (
    <section className="eb-hero" aria-labelledby="eb-hero-title">
      <style>{css}</style>

      <div className="eb-hero-inner">
        {/* Text */}
        <div className="eb-hero-copy">
          <h1 id="eb-hero-title" className="eb-h1">
            {words.map((w, i) => (
              <span className="eb-word-mask" key={i}>
                <span className="eb-word" style={{ animationDelay: `${150 + i * 90}ms` }}>
                  {w}
                </span>
                {i < words.length - 1 ? " " : ""}
              </span>
            ))}
          </h1>

          <p className="eb-sub">
            Register once, connect with the right partners and trade in bulk.
            Every side of the supply chain benefits.
          </p>

          <div className="eb-cta">
            <Link href="/register?role=business" className="eb-hbtn eb-hbtn-solid">
              Register your business
            </Link>
            <Link href="/register?role=supplier" className="eb-hbtn eb-hbtn-outline">
              Become a supplier
            </Link>
          </div>

          <ul className="eb-points">
            {POINTS.map((p, i) => (
              <li key={p} style={{ animationDelay: `${1300 + i * 120}ms` }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <circle cx="8" cy="8" r="7.25" stroke="#c9953c" strokeWidth="1.5" />
                  <path d="M4.8 8.2l2.2 2.2 4.2-4.6" stroke="#c9953c" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {p}
              </li>
            ))}
          </ul>
        </div>

        {/* Network visual */}
        <div className="eb-visual" aria-hidden="true">
          <svg viewBox="0 0 520 400" className="eb-svg">
            {/* faint outer triangle: direct trade between parties */}
            <path
              d={`M${NODES[0].x} ${NODES[0].y} L${NODES[1].x} ${NODES[1].y} L${NODES[2].x} ${NODES[2].y} Z`}
              className="eb-outer"
            />

            {/* spokes */}
            {NODES.map((n, i) => (
              <line
                key={n.id}
                x1={HUB.x}
                y1={HUB.y}
                x2={n.x}
                y2={n.y}
                className="eb-spoke"
                style={{ animationDelay: `${500 + i * 150}ms` }}
              />
            ))}

            {/* travelling dots */}
            {!reduced &&
              NODES.map((n, i) => (
                <g key={`dots-${n.id}`}>
                  <circle r="4" className="eb-dot">
                    <animateMotion
                      dur="3.2s"
                      begin={`${1.2 + i * 0.6}s`}
                      repeatCount="indefinite"
                      path={`M${n.x} ${n.y} L${HUB.x} ${HUB.y}`}
                    />
                  </circle>
                  <circle r="4" className="eb-dot eb-dot-light">
                    <animateMotion
                      dur="3.2s"
                      begin={`${2.8 + i * 0.6}s`}
                      repeatCount="indefinite"
                      path={`M${HUB.x} ${HUB.y} L${n.x} ${n.y}`}
                    />
                  </circle>
                </g>
              ))}

            {/* hub */}
            <g className="eb-hub" transform={`translate(${HUB.x} ${HUB.y})`}>
              <circle r="46" className="eb-pulse" />
              <circle r="38" className="eb-hub-bg" />
              <rect x="-17" y="-17" width="22" height="22" rx="4" fill="#ffffff" />
              <rect x="-5" y="-5" width="22" height="22" rx="4" fill="#c9953c" opacity="0.95" />
            </g>

            {/* nodes */}
            {NODES.map((n, i) => (
              <g
                key={n.id}
                className="eb-node"
                transform={`translate(${n.x} ${n.y})`}
                style={{ animationDelay: `${700 + i * 150}ms` }}
              >
                <circle r="36" className="eb-node-bg" />
                <NodeIcon id={n.id} />
                {n.labelSide === "below" ? (
                  <text y="62" textAnchor="middle" className="eb-label">
                    {n.label}
                  </text>
                ) : (
                  <text x="50" y="5" className="eb-label">
                    {n.label}
                  </text>
                )}
              </g>
            ))}
          </svg>
        </div>
      </div>
    </section>
  );
}

function NodeIcon({ id }: { id: string }) {
  const p = { fill: "none", stroke: "#14213d", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  if (id === "supplier") {
    // package / box
    return (
      <g {...p}>
        <path d="M0 -15 L14 -8 L14 8 L0 15 L-14 8 L-14 -8 Z" />
        <path d="M-14 -8 L0 0 L14 -8" />
        <path d="M0 0 L0 15" />
      </g>
    );
  }
  if (id === "wholesaler") {
    // warehouse
    return (
      <g {...p}>
        <path d="M-16 -4 L0 -16 L16 -4 L16 14 L-16 14 Z" />
        <path d="M-7 14 L-7 4 L7 4 L7 14" />
        <path d="M-7 9 L7 9" />
      </g>
    );
  }
  // storefront
  return (
    <g {...p}>
      <path d="M-16 -6 L-12 -15 L12 -15 L16 -6 Z" />
      <path d="M-16 -6 Q-11 0 -5.3 -6 Q0 0 5.3 -6 Q11 0 16 -6" />
      <path d="M-13 -1 L-13 14 L13 14 L13 -1" />
      <path d="M-5 14 L-5 5 L5 5 L5 14" />
    </g>
  );
}

const css = `
.eb-hero {
  --eb-ink: #14213d;
  --eb-deep: #0d1527;
  --eb-brass: #c9953c;
  --eb-brass-dark: #b8862f;

  position: relative;
  overflow: hidden;
  background:
    radial-gradient(60% 80% at 82% 45%, rgba(201, 149, 60, 0.14), transparent 70%),
    var(--eb-deep);
  color: #fff;
  font-family: "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif;
}

.eb-hero-inner {
  max-width: 1280px;
  margin: 0 auto;
  padding: 64px 24px;
  min-height: 520px;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  align-items: center;
  gap: 40px;
}

/* Headline: each word slides up from behind a mask */
.eb-h1 {
  margin: 0;
  max-width: 14em;
  font-size: clamp(32px, 4.2vw, 54px);
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.02em;
}
.eb-word-mask {
  display: inline-block;
  overflow: hidden;
  vertical-align: top;
  padding-bottom: 0.12em;
  margin-bottom: -0.12em;
}
.eb-word {
  display: inline-block;
  transform: translateY(110%);
  animation: eb-word-up 700ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
}
@keyframes eb-word-up {
  to { transform: translateY(0); }
}

.eb-sub {
  margin: 22px 0 0;
  max-width: 30em;
  font-size: 17px;
  line-height: 1.6;
  color: #b9c2d3;
  opacity: 0;
  animation: eb-fade 700ms ease forwards 1000ms;
}
.eb-cta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
  opacity: 0;
  animation: eb-fade 700ms ease forwards 1150ms;
}
@keyframes eb-fade {
  to { opacity: 1; }
}

.eb-hbtn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 46px;
  padding: 0 24px;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  border-radius: 8px;
  transition: background 150ms, color 150ms, border-color 150ms;
}
.eb-hbtn-solid { background: var(--eb-brass); color: var(--eb-deep); border: 1px solid var(--eb-brass); }
.eb-hbtn-solid:hover { background: #d8a74f; border-color: #d8a74f; }
.eb-hbtn-outline { color: #fff; border: 1px solid rgba(255, 255, 255, 0.45); }
.eb-hbtn-outline:hover { background: rgba(255, 255, 255, 0.08); border-color: #fff; }
.eb-hero a:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }

.eb-points {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 26px;
  margin: 32px 0 0;
  padding: 0;
  list-style: none;
}
.eb-points li {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #d5dbe7;
  opacity: 0;
  transform: translateY(6px);
  animation: eb-li 500ms ease forwards;
}
@keyframes eb-li {
  to { opacity: 1; transform: translateY(0); }
}

/* Visual */
.eb-visual { display: flex; justify-content: center; }
.eb-svg { width: 100%; max-width: 540px; height: auto; overflow: visible; }

.eb-outer {
  fill: none;
  stroke: rgba(255, 255, 255, 0.14);
  stroke-width: 1;
  stroke-dasharray: 4 6;
}
.eb-spoke {
  stroke: var(--eb-brass);
  stroke-width: 1.5;
  stroke-opacity: 0.7;
  stroke-dasharray: 260;
  stroke-dashoffset: 260;
  animation: eb-draw 900ms ease forwards;
}
@keyframes eb-draw {
  to { stroke-dashoffset: 0; }
}

.eb-dot { fill: var(--eb-brass); }
.eb-dot-light { fill: #fff; }

.eb-hub-bg { fill: var(--eb-ink); stroke: rgba(255, 255, 255, 0.25); stroke-width: 1.5; }
.eb-pulse {
  fill: none;
  stroke: var(--eb-brass);
  stroke-width: 1.5;
  transform-box: fill-box;
  transform-origin: center;
  animation: eb-pulse 2.8s ease-out infinite 1.5s;
  opacity: 0;
}
@keyframes eb-pulse {
  0% { transform: scale(0.85); opacity: 0.7; }
  100% { transform: scale(1.5); opacity: 0; }
}

.eb-node {
  opacity: 0;
  animation: eb-node-in 600ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
}
@keyframes eb-node-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
.eb-node-bg { fill: #fff; stroke: var(--eb-brass); stroke-width: 2; }
.eb-label { fill: #fff; font-size: 15px; font-weight: 600; font-family: inherit; }

/* Tablet / mobile */
@media (max-width: 960px) {
  .eb-hero-inner {
    grid-template-columns: 1fr;
    padding: 44px 20px 40px;
    min-height: 0;
    gap: 28px;
  }
  .eb-visual { order: 2; }
  .eb-svg { max-width: 420px; }
}

@media (prefers-reduced-motion: reduce) {
  .eb-word, .eb-sub, .eb-cta, .eb-points li, .eb-node {
    animation: none;
    opacity: 1;
    transform: none;
  }
  .eb-spoke { animation: none; stroke-dashoffset: 0; }
  .eb-pulse { animation: none; opacity: 0; }
}
`;