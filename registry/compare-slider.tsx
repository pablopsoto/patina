"use client"

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react"

type Props = {
  /** The left side: an image, or anything else. */
  before: ReactNode
  /** The right side, the same size as the first. */
  after: ReactNode
  beforeLabel?: string
  afterLabel?: string
  /** Where the divider starts, from 0 to 100. */
  start?: number
  /** The name of the slider, for screen readers. */
  label?: string
  className?: string
}

const CSS = `
.cmp { --x: 50; --lean: 0; position: relative; overflow: hidden; cursor: ew-resize; touch-action: pan-y; -webkit-user-select: none; user-select: none; }
.cmp-side { position: absolute; inset: 0; }
.cmp-side > * { width: 100%; height: 100%; } .cmp-side > img { display: block; object-fit: cover; -webkit-user-drag: none; }
.cmp-side[data-side=after] { clip-path: inset(0 0 0 calc(var(--x) * 1%)); }
.cmp-tag { position: absolute; bottom: 14px; padding: 6px 12px; border-radius: 99px; background: rgba(8,9,11,.6); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); color: #fff; font-size: 13px; font-weight: 600; line-height: 1.2; white-space: nowrap; pointer-events: none; }
/* Each label dims as the divider comes for it. */
.cmp-tag[data-side=before] { left: 14px; opacity: clamp(0, (var(--x) - 12) / 14, 1); } .cmp-tag[data-side=after] { right: 14px; opacity: clamp(0, (88 - var(--x)) / 14, 1); }
.cmp-line { position: absolute; top: 0; bottom: 0; left: calc(var(--x) * 1%); width: 2px; margin-left: -1px; background: #fff; box-shadow: 0 0 14px rgba(0,0,0,.4); pointer-events: none; }
/* A bead of glass: it stretches the way it's moving, and its arrows spread when it's held. */
.cmp-grip { position: absolute; left: 50%; top: 50%; width: 52px; height: 52px; margin: -26px; border-radius: 99px; display: flex; align-items: center; justify-content: center; gap: 6px; color: #fff; background: rgba(255,255,255,.2);
  -webkit-backdrop-filter: blur(8px) saturate(1.6) brightness(1.1); backdrop-filter: blur(8px) saturate(1.6) brightness(1.1); box-shadow: inset 0 1px 1px rgba(255,255,255,.95), inset 0 0 0 1.5px rgba(255,255,255,.65), inset 0 -8px 14px rgba(255,255,255,.18), 0 10px 26px rgba(0,0,0,.4);
  transform: scale(calc(1 + var(--lean) * .5), calc(1 - var(--lean) * .22)); }
.cmp-grip svg { width: 9px; height: 15px; filter: drop-shadow(0 1px 2px rgba(0,0,0,.5)); transition: translate .3s cubic-bezier(.3, 1.6, .5, 1); }
.cmp[data-held] .cmp-grip svg:first-child, .cmp:hover .cmp-grip svg:first-child { translate: -3px 0; } .cmp[data-held] .cmp-grip svg:last-child, .cmp:hover .cmp-grip svg:last-child { translate: 3px 0; }
.cmp-range { position: absolute; width: 1px; height: 1px; margin: 0; opacity: 0; pointer-events: none; }
.cmp:has(.cmp-range:focus-visible) .cmp-grip { outline: 3px solid #fff; outline-offset: 4px; }
@media (prefers-reduced-motion: reduce) { .cmp-grip { transform: none; } .cmp-grip svg { transition: none; } }`

/**
 * Two versions of the same thing with a divider to drag between them. The divider is a bead of glass
 * that stays under the pointer, and gives a small nudge the first time it's seen, so people know it moves.
 */
export function CompareSlider({ before, after, beforeLabel = "Before", afterLabel = "After", start = 50, label = "Compare before and after", className }: Props) {
  const box = useRef<HTMLDivElement>(null), range = useRef<HTMLInputElement>(null)
  const s = useRef({ x: start, to: start, v: 0, gap: 0, raf: 0, touched: false })

  const write = () => {
    const b = box.current, m = s.current
    if (!b) return
    b.style.setProperty("--x", m.x.toFixed(3))
    b.style.setProperty("--lean", Math.min(1, Math.abs(m.v) / 160).toFixed(3))
  }
  const tell = (x: number) => {
    if (range.current) { range.current.value = String(x); range.current.setAttribute("aria-valuetext", `${Math.round(x)}% ${beforeLabel}, ${100 - Math.round(x)}% ${afterLabel}`) }
  }
  // A damped spring, stepped in small slices so it behaves the same at any frame rate.
  const go = (to: number) => {
    const m = s.current
    m.to = Math.min(100, Math.max(0, to))
    tell(m.to)
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { m.x = m.to; m.v = 0; write(); return }
    cancelAnimationFrame(m.raf)
    let then = performance.now()
    const frame = (t: number) => {
      let dt = Math.min(0.25, Math.max(0, (t - then) / 1000)); then = t
      while (dt > 0) { const h = Math.min(dt, 0.004); m.v += ((m.to - m.x) * 420 - m.v * 34) * h; m.x += m.v * h; dt -= h }
      if (m.x < 0 || m.x > 100) { m.x = Math.min(100, Math.max(0, m.x)); m.v = 0 }
      const still = Math.abs(m.to - m.x) < 0.02 && Math.abs(m.v) < 0.5
      if (still) { m.x = m.to; m.v = 0 }
      write()
      if (!still) m.raf = requestAnimationFrame(frame)
    }
    m.raf = requestAnimationFrame(frame)
  }
  // Dragging is direct. Only the jump of the first press is eased, and that gap closes in a moment.
  const drag = (to: number) => {
    const m = s.current
    cancelAnimationFrame(m.raf)
    m.to = Math.min(100, Math.max(0, to))
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { m.gap = 0; m.x = m.to; write(); return }
    let then = 0
    const frame = (t: number) => {
      const dt = then ? t - then : 16, was = m.x; then = t
      m.gap = Math.abs(m.gap) < 0.05 ? 0 : m.gap * Math.exp(-dt / 45)
      m.x = m.to + m.gap
      m.v += ((((m.x - was) / Math.max(dt, 4)) * 1000) - m.v) * 0.25
      write()
      if (m.gap || Math.abs(m.v) > 1) m.raf = requestAnimationFrame(frame)
    }
    m.raf = requestAnimationFrame(frame)
  }
  const latest = useRef(go)
  latest.current = go

  useEffect(() => {
    const el = box.current, m = s.current
    if (!el) return
    const timers: ReturnType<typeof setTimeout>[] = []
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      o.disconnect()
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
      ;[start - 14, start + 10, start].forEach((to, i) => timers.push(setTimeout(() => { if (!m.touched) latest.current(to) }, 350 + i * 330)))
    }, { threshold: 0.6 })
    o.observe(el)
    return () => { o.disconnect(); timers.forEach(clearTimeout); cancelAnimationFrame(m.raf) }
  }, [start])

  const follow = (e: PointerEvent<HTMLDivElement>, first = false) => {
    const r = e.currentTarget.getBoundingClientRect(), m = s.current, to = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100))
    m.touched = true
    if (first) m.gap = m.x - to
    tell(to)
    drag(to)
  }
  const drop = () => box.current?.removeAttribute("data-held")
  const Arrow = ({ d }: { d: string }) => <svg viewBox="0 0 9 15" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>

  return (
    <div ref={box} className={`cmp ${className ?? ""}`} style={{ ["--x" as string]: start }}
      onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.setAttribute("data-held", ""); follow(e, true) }}
      onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) follow(e) }} onPointerUp={drop} onPointerCancel={drop} onLostPointerCapture={drop}>
      <style href="patina-compare-slider" precedence="patina">{CSS}</style>
      <div className="cmp-side" data-side="before">{before}</div>
      <div className="cmp-side" data-side="after">{after}</div>
      <span className="cmp-tag" data-side="before">{beforeLabel}</span>
      <span className="cmp-tag" data-side="after">{afterLabel}</span>
      <div className="cmp-line" aria-hidden="true"><span className="cmp-grip"><Arrow d="M7 2L2 7.5L7 13" /><Arrow d="M2 2l5 5.5L2 13" /></span></div>
      <input ref={range} className="cmp-range" type="range" min={0} max={100} step={5} defaultValue={start} aria-label={label} aria-valuetext={`${Math.round(start)}% ${beforeLabel}, ${100 - Math.round(start)}% ${afterLabel}`}
        onChange={(e) => { s.current.touched = true; go(Number(e.currentTarget.value)) }} />
    </div>
  )
}
