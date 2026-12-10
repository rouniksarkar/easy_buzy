"use client";

import { useState } from "react";
import Link from "next/link";

const NAME = "eazy-buzy";

const NAV_LINKS = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="eb-header">
      <style>{css}</style>

      <div className="eb-bar">
        {/* Brand */}
        <Link href="/" className="eb-brand" aria-label="eazy-buzy home">
          <svg
            className="eb-mark"
            width="30"
            height="30"
            viewBox="0 0 30 30"
            aria-hidden="true"
          >
            <rect x="2" y="2" width="16" height="16" rx="3" className="eb-mark-a" />
            <rect x="12" y="12" width="16" height="16" rx="3" className="eb-mark-b" />
          </svg>
          <span className="eb-name" aria-hidden="true">
            {NAME.split("").map((ch, i) => (
              <span
                key={i}
                className={ch === "-" ? "eb-ch eb-dash" : "eb-ch"}
                style={{ animationDelay: `${i * 70}ms` }}
              >
                {ch}
              </span>
            ))}
          </span>
        </Link>

        {/* Search (UI only) */}
        <form
          className="eb-search eb-search-desktop"
          role="search"
          onSubmit={(e) => e.preventDefault()}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            placeholder="Search products, suppliers or wholesalers"
            aria-label="Search"
          />
        </form>

        {/* Desktop nav */}
        <nav className="eb-nav" aria-label="Main">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="eb-link">
              {l.label}
            </Link>
          ))}
          <Link href="/login" className="eb-btn eb-btn-ghost">
            Login
          </Link>
          <Link href="/register" className="eb-btn eb-btn-solid">
            Register
          </Link>
        </nav>

        {/* Mobile toggle */}
        <button
          type="button"
          className="eb-toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile panel */}
      {open && (
        <div className="eb-panel">
          <form
            className="eb-search"
            role="search"
            onSubmit={(e) => e.preventDefault()}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input type="search" placeholder="Search products, suppliers or wholesalers" aria-label="Search" />
          </form>
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="eb-link" onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <div className="eb-panel-actions">
            <Link href="/login" className="eb-btn eb-btn-ghost" onClick={() => setOpen(false)}>
              Login
            </Link>
            <Link href="/register" className="eb-btn eb-btn-solid" onClick={() => setOpen(false)}>
              Register
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

const css = `
.eb-header {
  --eb-ink: #14213d;
  --eb-text: #33415c;
  --eb-line: #dbe1ea;
  --eb-bg: #ffffff;
  --eb-field: #f3f5f9;
  --eb-brass: #b8862f;
  --eb-focus: #2f5bd8;

  position: sticky;
  top: 0;
  z-index: 50;
  background: var(--eb-bg);
  border-bottom: 1px solid var(--eb-line);
  font-family: "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif;
}

.eb-bar {
  max-width: 1280px;
  margin: 0 auto;
  height: 72px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  gap: 32px;
}

/* Brand */
.eb-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  flex-shrink: 0;
}
.eb-mark-a { fill: var(--eb-ink); }
.eb-mark-b { fill: var(--eb-brass); opacity: 0.95; }

.eb-name {
  display: inline-flex;
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--eb-ink);
  line-height: 1;
}
.eb-ch {
  display: inline-block;
  opacity: 0;
  transform: translateY(10px);
  animation: eb-rise 520ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
}
.eb-dash { color: var(--eb-brass); }

@keyframes eb-rise {
  to { opacity: 1; transform: translateY(0); }
}
.eb-brand:hover .eb-ch {
  animation: eb-rise 520ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards,
             eb-hop 600ms ease-in-out;
}
@keyframes eb-hop {
  0%, 100% { transform: translateY(0); }
  40% { transform: translateY(-4px); }
}

/* Search */
.eb-search {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  max-width: 480px;
  height: 42px;
  padding: 0 14px;
  background: var(--eb-field);
  border: 1px solid var(--eb-line);
  border-radius: 8px;
  color: #6b7a90;
}
.eb-search:focus-within {
  border-color: var(--eb-focus);
  background: #fff;
  box-shadow: 0 0 0 3px rgba(47, 91, 216, 0.15);
}
.eb-search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 14px;
  color: var(--eb-ink);
}
.eb-search input::placeholder { color: #8a96a8; }

/* Nav */
.eb-nav {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
.eb-link {
  padding: 8px 12px;
  font-size: 15px;
  font-weight: 500;
  color: var(--eb-text);
  text-decoration: none;
  border-radius: 6px;
  transition: color 150ms, background 150ms;
}
.eb-link:hover { color: var(--eb-ink); background: var(--eb-field); }

.eb-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 0 18px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  border-radius: 8px;
  border: 1px solid var(--eb-ink);
  transition: background 150ms, color 150ms;
}
.eb-btn-ghost { color: var(--eb-ink); background: transparent; }
.eb-btn-ghost:hover { background: var(--eb-field); }
.eb-btn-solid { color: #fff; background: var(--eb-ink); }
.eb-btn-solid:hover { background: #1f3260; }

.eb-header a:focus-visible,
.eb-toggle:focus-visible {
  outline: 2px solid var(--eb-focus);
  outline-offset: 2px;
}

/* Mobile */
.eb-toggle {
  display: none;
  margin-left: auto;
  width: 42px;
  height: 42px;
  align-items: center;
  justify-content: center;
  color: var(--eb-ink);
  background: transparent;
  border: 1px solid var(--eb-line);
  border-radius: 8px;
  cursor: pointer;
}
.eb-panel {
  display: none;
  flex-direction: column;
  gap: 4px;
  padding: 16px 24px 20px;
  border-top: 1px solid var(--eb-line);
  background: var(--eb-bg);
}
.eb-panel .eb-search { max-width: none; margin-bottom: 8px; }
.eb-panel-actions { display: flex; gap: 10px; margin-top: 12px; }
.eb-panel-actions .eb-btn { flex: 1; }

@media (max-width: 1023px) {
  .eb-search-desktop { display: none; }
  .eb-nav { display: none; }
  .eb-toggle { display: inline-flex; }
  .eb-panel { display: flex; }
  .eb-bar { height: 64px; padding: 0 16px; }
  .eb-name { font-size: 23px; }
}

@media (prefers-reduced-motion: reduce) {
  .eb-ch { animation: none; opacity: 1; transform: none; }
  .eb-brand:hover .eb-ch { animation: none; }
}
`;