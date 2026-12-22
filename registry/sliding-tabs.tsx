"use client"

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react"

const STYLE = `
/* Tailwind and shadcn mark dark mode with a class: light-dark() needs to hear about it too. */
:where(.dark) { color-scheme: dark; }
.stabs-icon { display: inline-flex; transition: transform .5s cubic-bezier(.3, 1.8, .5, 1); }
.stabs-icon svg { width: 1.1em; height: 1.1em; }
button[aria-selected=true] .stabs-icon { transform: scale(1.18) rotate(-8deg); }
.stabs-pill { overflow: hidden; }
.stabs-pill::after { content: ""; position: absolute; inset: 0; background: linear-gradient(100deg, transparent 35%, rgba(255,255,255,.75) 50%, transparent 65%); transform: translateX(-120%); }
.stabs-pill[data-shine=true]::after { animation: stabs-shine .7s .25s ease-out; }
@keyframes stabs-shine { to { transform: translateX(120%); } }
@media (prefers-reduced-motion: reduce) { .stabs-icon { transition: none; } .stabs-pill::after { animation: none !important; } }`

type Tab = { id: string; label: string; icon?: ReactNode; content: ReactNode }

type Props = {
  tabs: Tab[]
  initial?: string
  /** Called with the id of the tab that was opened. */
  onChange?: (id: string) => void
  className?: string
}

/**
 * Tabs whose highlight slides and stretches to the next label instead of jumping, while the content
 * slides in from the side you moved toward. Arrow keys move between tabs.
 */
export function SlidingTabs({ tabs, initial, onChange, className }: Props) {
  const [active, setActive] = useState(initial ?? tabs[0]?.id)
  const [from, setFrom] = useState(0)
  const list = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  const uid = useId()
  const index = tabs.findIndex((t) => t.id === active)

  useLayoutEffect(() => {
    const l = list.current, p = pill.current
    const btn = l?.querySelector<HTMLElement>(`[data-id="${CSS.escape(active)}"]`)
    if (!l || !p || !btn) return
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
    const next = { x: btn.offsetLeft, w: btn.offsetWidth }
    const was = { x: parseFloat(p.dataset.x ?? "0"), w: parseFloat(p.dataset.w ?? "0") }
    p.dataset.x = String(next.x); p.dataset.w = String(next.w)
    p.style.transform = `translateX(${next.x}px)`; p.style.width = `${next.w}px`
    if (first.current || calm) { first.current = false; return }
    // Stretch across both tabs halfway through, then let go of the old one: it reads as travel, not a jump.
    const left = Math.min(was.x, next.x), right = Math.max(was.x + was.w, next.x + next.w)
    p.animate(
      [
        { transform: `translateX(${was.x}px)`, width: `${was.w}px` },
        { transform: `translateX(${left}px)`, width: `${right - left}px`, offset: 0.45 },
        { transform: `translateX(${next.x}px)`, width: `${next.w}px` },
      ],
      { duration: 420, easing: "cubic-bezier(.3, .7, .2, 1)" },
    )
    // A glint runs across the highlight as it lands.
    p.dataset.shine = "false"; void p.offsetWidth; p.dataset.shine = "true"
    panel.current?.animate(
      [{ opacity: 0, transform: `translateX(${from * 18}px)`, filter: "blur(3px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }],
      { duration: 320, easing: "cubic-bezier(.2, .8, .2, 1)" },
    )
  }, [active, from])

  // Fonts arriving, a longer label or a narrower window all move the tabs: keep the highlight on its tab.
  useEffect(() => {
    const l = list.current, p = pill.current
    if (!l || !p) return
    const ro = new ResizeObserver(() => {
      const btn = l.querySelector<HTMLElement>("[aria-selected=true]")
      if (!btn || p.getAnimations().some((a) => !(a instanceof CSSAnimation))) return
      p.dataset.x = String(btn.offsetLeft); p.dataset.w = String(btn.offsetWidth)
      p.style.transform = `translateX(${btn.offsetLeft}px)`; p.style.width = `${btn.offsetWidth}px`
    })
    l.querySelectorAll("[role=tab]").forEach((b) => ro.observe(b))
    return () => ro.disconnect()
  }, [tabs.length])

  const go = (i: number) => {
    const t = tabs[(i + tabs.length) % tabs.length]
    setFrom(Math.sign(((i + tabs.length) % tabs.length) - index))
    setActive(t.id)
    if (t.id !== active) onChange?.(t.id)
    list.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(t.id)}"]`)?.focus()
  }

  return (
    <>
      <style href="patina-sliding-tabs" precedence="patina">{STYLE}</style>
      <div className={className}>
        <div
          ref={list}
          role="tablist"
          style={{ position: "relative", display: "inline-flex", maxWidth: "100%", overflowX: "auto", scrollbarWidth: "none", padding: 4, borderRadius: 999, background: "var(--tabs-track, rgba(127,127,127,.14))" }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1) }
            if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1) }
          if (e.key === "Home") { e.preventDefault(); go(0) }
          if (e.key === "End") { e.preventDefault(); go(tabs.length - 1) }
          }}
        >
          <span ref={pill} className="stabs-pill" aria-hidden="true" style={{ position: "absolute", left: 0, top: 4, bottom: 4, borderRadius: 999, background: "var(--tabs-pill, light-dark(#fff, #3a4450))", boxShadow: "0 1px 2px rgba(0,0,0,.12), 0 4px 12px rgba(0,0,0,.08)" }} />
          {tabs.map((t, i) => (
            <button
              key={t.id}
              data-id={t.id}
              type="button"
            role="tab"
            id={`${uid}-${t.id}`}
            aria-controls={`${uid}-panel`}
              aria-selected={t.id === active}
              tabIndex={t.id === active ? 0 : -1}
              onClick={() => { if (t.id !== active) go(i) }}
              style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: ".45em", border: 0, background: "none", font: "inherit", fontWeight: 600, padding: "8px clamp(10px, 2.6vw, 16px)", flex: "none", borderRadius: 999, cursor: "pointer", color: "inherit", opacity: t.id === active ? 1 : 0.6, transition: "opacity .2s" }}
            >
              {t.icon && <span className="stabs-icon" aria-hidden="true">{t.icon}</span>}
              {t.label}
            </button>
          ))}
        </div>
        <div ref={panel} role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-${active}`} style={{ marginTop: 16 }}>{tabs[index]?.content}</div>
      </div>
    </>
  )
}
