"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"

export type DockItem = {
  id: string
  label: string
  icon: ReactNode
  /** Makes it a link. Without it, it's a button. */
  href?: string
  onSelect?: () => void
  /** Puts a dot under it: this one is open. */
  active?: boolean
}

type Props = {
  items: DockItem[]
  /** Size of an icon at rest, in px. It shrinks by itself when the dock doesn't fit. */
  size?: number
  /** How many times bigger the icon under the pointer gets. */
  zoom?: number
  /** How many icons on each side also grow. */
  spread?: number
  /** The name of the dock, for screen readers. */
  label?: string
  className?: string
}

const CSS = `
/* Tailwind and shadcn mark dark mode with a class: light-dark() needs to hear about it too. */
:where(.dark) { color-scheme: dark; }
/* Its width comes from the parent, never from the icons, so it can tell when they do not fit. */
.dock { position: relative; width: 100%; contain: inline-size; display: flex; justify-content: center; }
.dock-bar { position: relative; touch-action: pan-y; }
.dock-glass { position: absolute; top: 0; bottom: 0; left: 0; border-radius: calc(var(--s) * .42); background: var(--dock-bg, light-dark(rgba(255,255,255,.6), rgba(60,64,72,.45))); -webkit-backdrop-filter: blur(20px) saturate(1.5); backdrop-filter: blur(20px) saturate(1.5);
  box-shadow: inset 0 1px 0 light-dark(rgba(255,255,255,.95), rgba(255,255,255,.22)), inset 0 0 0 1px light-dark(rgba(13,17,23,.08), rgba(255,255,255,.1)), 0 24px 48px -20px rgba(0,0,0,.4); }
.dock-item { position: absolute; left: 0; bottom: calc(var(--s) * .24); width: var(--s); height: var(--s); padding: 0; border: 0; background: none; color: inherit; cursor: pointer; transform-origin: 50% 100%; text-decoration: none; -webkit-tap-highlight-color: transparent; outline: 0; }
.dock-icon { position: absolute; inset: 0; display: grid; place-items: center; }
.dock-icon > * { width: 100%; height: 100%; }
.dock-item:focus-visible .dock-icon { outline: 2.5px solid light-dark(#2563eb, #8db4ff); outline-offset: 2px; border-radius: 26%; }
.dock-icon[data-hop] { animation: dock-hop .72s; }
@keyframes dock-hop { 0%, 100% { transform: none; animation-timing-function: cubic-bezier(.2, .7, .4, 1); } 32% { transform: translateY(-44%); animation-timing-function: cubic-bezier(.6, 0, .8, .4); } 62% { transform: none; animation-timing-function: cubic-bezier(.2, .7, .4, 1); } 80% { transform: translateY(-13%); animation-timing-function: cubic-bezier(.6, 0, .8, .4); } }
.dock-dot { position: absolute; left: 50%; bottom: -11%; width: 4px; height: 4px; margin-left: -2px; border-radius: 50%; background: currentColor; opacity: 0; scale: 0; transition: opacity .25s, scale .35s cubic-bezier(.3, 1.8, .5, 1); }
.dock-item[data-active] .dock-dot { opacity: .75; scale: 1; }
/* The label is outside the scaled icon, so its text keeps its size. */
.dock-tip { position: absolute; left: 0; bottom: calc(var(--s) * .24); padding: 6px 11px; border-radius: 9px; background: light-dark(#14171c, #f2f4f8); color: light-dark(#fff, #0d1117); font-size: 13.5px; font-weight: 600; line-height: 1.2; white-space: nowrap; pointer-events: none; opacity: 0; transition: opacity .14s; }
.dock-tip[data-on] { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .dock-icon[data-hop] { animation: none; } .dock-dot { transition: none; } }`

/**
 * A row of icons that swell under the pointer, like a lens passing over them. The icon you're on stays
 * under the pointer while its neighbours make room.
 */
export function Dock({ items, size = 56, zoom = 1.75, spread = 2.4, label = "Dock", className }: Props) {
  const box = useRef<HTMLElement>(null), bar = useRef<HTMLDivElement>(null), glass = useRef<HTMLDivElement>(null), tip = useRef<HTMLSpanElement>(null)
  const els = useRef<(HTMLElement | null)[]>([])
  const s = useRef({ x: 0, tx: 0, on: 0, aim: 0, raf: 0, glide: false })
  const [fit, setFit] = useState(size)
  const [over, setOver] = useState<number | null>(null)
  const [hop, setHop] = useState<Record<string, number>>({})
  const n = items.length
  const gap = fit * 0.2, pad = fit * 0.24, slot = fit + gap, width = n * slot - gap + pad * 2

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    // Leave room at the ends for the icons to push outward.
    const measure = () => setFit(Math.max(24, Math.min(size, el.clientWidth / (n * 1.2 + 0.28 + (zoom - 1) * 0.9))))
    measure()
    const o = new ResizeObserver(measure)
    o.observe(el)
    return () => o.disconnect()
  }, [size, zoom, n])

  const place = useCallback(() => {
    const { x, on } = s.current
    // Each icon's scale depends on how far its resting place is from the pointer.
    const scales = Array.from({ length: n }, (_, i) => {
      const far = Math.abs(x - (pad + i * slot + fit / 2)) / (slot * spread)
      return 1 + (far < 1 ? (Math.cos(far * Math.PI) + 1) / 2 : 0) * (zoom - 1) * on
    })
    // Lay the grown icons side by side, then slide the row so the spot under the pointer stays under it.
    const lefts: number[] = []
    let at = pad, under = x <= pad ? x : NaN
    scales.forEach((k, i) => {
      const w = fit * k + gap, from = pad + i * slot
      if (x > from && x <= from + slot) under = at + ((x - from) / slot) * w
      lefts.push(at)
      at += w
    })
    const total = at - gap + pad
    if (Number.isNaN(under)) under = total - (width - x)
    const shift = (x - under) * (on > 0 ? 1 : 0)
    scales.forEach((k, i) => { const el = els.current[i]; if (el) el.style.transform = `translateX(${lefts[i] + shift + (fit * (k - 1)) / 2}px) scale(${k})` })
    if (glass.current) { glass.current.style.width = `${total}px`; glass.current.style.transform = `translateX(${shift}px)` }
    const i = Math.min(n - 1, Math.max(0, Math.floor((x - pad + gap / 2) / slot)))
    if (tip.current && n) tip.current.style.transform = `translate(calc(${lefts[i] + shift + (fit * scales[i]) / 2}px - 50%), ${-fit * scales[i] - 12}px)`
  }, [n, fit, gap, pad, slot, width, zoom, spread])

  useLayoutEffect(place, [place])
  useEffect(() => () => cancelAnimationFrame(s.current.raf), [])

  const latest = useRef(place)
  latest.current = place
  const run = () => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
    cancelAnimationFrame(s.current.raf)
    let then = performance.now()
    const frame = (t: number) => {
      const m = s.current, dt = Math.max(0, t - then); then = t
      const k = calm || !m.glide ? 1 : 1 - Math.exp(-dt / 60), g = calm ? 1 : 1 - Math.exp(-dt / 55)
      m.x += (m.tx - m.x) * k; m.on += (m.aim - m.on) * g
      const still = Math.abs(m.tx - m.x) < 0.2 && Math.abs(m.aim - m.on) < 0.004
      if (still) { m.x = m.tx; m.on = m.aim }
      latest.current()
      if (!still) m.raf = requestAnimationFrame(frame)
    }
    s.current.raf = requestAnimationFrame(frame)
  }
  const point = (x: number, glide = false) => {
    const m = s.current
    // The pointer is followed exactly; the keyboard jumps between icons, so there it glides.
    m.glide = glide
    m.tx = x
    if (m.on < 0.02) m.x = x
    m.aim = 1
    setOver(Math.min(n - 1, Math.max(0, Math.floor((x - pad + gap / 2) / slot))))
    run()
  }
  const leave = () => { s.current.aim = 0; setOver(null); run() }

  return (
    <nav ref={box} className={`dock ${className ?? ""}`} aria-label={label} style={{ ["--s" as string]: `${fit}px` }}>
      <style href="patina-dock" precedence="patina">{CSS}</style>
      <div ref={bar} className="dock-bar" style={{ width, height: fit * 1.48 }}
        onPointerMove={(e) => point(e.clientX - e.currentTarget.getBoundingClientRect().left)} onPointerDown={(e) => point(e.clientX - e.currentTarget.getBoundingClientRect().left)}
        onPointerLeave={leave} onPointerCancel={leave}>
        <div ref={glass} className="dock-glass" style={{ width }} />
        {items.map((it, i) => {
          const Tag = it.href ? "a" : "button"
          return (
            <Tag key={it.id} ref={(el: HTMLElement | null) => { els.current[i] = el }} className="dock-item" href={it.href} type={it.href ? undefined : "button"} aria-label={it.label} data-active={it.active || undefined}
              style={{ transform: `translateX(${pad + i * slot}px)` }}
              onClick={() => { setHop((h) => ({ ...h, [it.id]: (h[it.id] ?? 0) + 1 })); it.onSelect?.() }}
              onFocus={(e: { currentTarget: HTMLElement }) => { if (e.currentTarget.matches(":focus-visible")) point(pad + i * slot + fit / 2, true) }}
              onBlur={leave}>
              <span key={hop[it.id] ?? 0} className="dock-icon" data-hop={hop[it.id] ? "" : undefined} aria-hidden="true">{it.icon}</span>
              <i className="dock-dot" />
            </Tag>
          )
        })}
        <span ref={tip} className="dock-tip" data-on={over != null || undefined} aria-hidden="true">{over != null ? items[over]?.label : ""}</span>
      </div>
    </nav>
  )
}
