"use client"

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { NumberTicker } from "./number-ticker"

export type ChartPoint = { label: string; value: number }

type Props = {
  /** The points, in order. Pass another list and the line bends into it, even with a different number of points. */
  points: ChartPoint[]
  /** What the chart shows, for example "Revenue". Read by screen readers and shown above the figure. */
  label: string
  /** Any Intl.NumberFormat options: currency, percent, decimals… */
  format?: Intl.NumberFormatOptions
  locale?: string
  /** Height of the plot, in px. */
  height?: number
  /** How long the line takes to change shape, in ms. */
  duration?: number
  className?: string
}

// The line is always drawn with the same number of samples, so any two shapes can blend into each other.
const N = 160

const CSS = `
/* Tailwind and shadcn mark dark mode with a class: light-dark() needs to hear about it too. */
:where(.dark) { color-scheme: dark; }
.mchart { --line: var(--chart-line, light-dark(#2563eb, #6c9eff)); --bg: var(--chart-bg, light-dark(#fff, #16181d)); --faint: light-dark(rgba(13,17,23,.1), rgba(255,255,255,.11)); width: 100%; text-align: left; }
.mchart-head { display: grid; gap: 4px; margin-bottom: 14px; }
.mchart-head > span { font-size: 14px; opacity: .7; }
.mchart-value { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 12px; font-size: clamp(30px, 5vw, 42px); font-weight: 700; line-height: 1.05; letter-spacing: -.02em; }
.mchart-value small { font-size: 14px; font-weight: 500; letter-spacing: 0; opacity: .7; }
.mchart-plot { position: relative; margin-right: 52px; outline: 0; cursor: crosshair; touch-action: pan-y; -webkit-user-select: none; user-select: none; }
.mchart-plot:focus-visible { outline: 2px solid var(--line); outline-offset: 6px; border-radius: 6px; }
.mchart-plot svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.mchart-stroke { fill: none; stroke: var(--line); stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.mchart-grid { position: absolute; left: 0; right: 0; border-top: 1px solid var(--faint); }
.mchart-grid span { position: absolute; left: calc(100% + 10px); top: 0; translate: 0 -50%; font-size: 12px; font-variant-numeric: tabular-nums; opacity: .62; white-space: nowrap; }
.mchart-x { position: relative; height: 18px; margin: 10px 52px 0 0; font-size: 12px; }
.mchart-x span { position: absolute; translate: -50% 0; opacity: .62; white-space: nowrap; }
.mchart-x span[data-edge=start] { translate: 0 0; } .mchart-x span[data-edge=end] { translate: -100% 0; }
.mchart-x, .mchart-grid span { animation: mchart-in .45s .12s ease-out backwards; }
@keyframes mchart-in { from { opacity: 0; filter: blur(4px); } }
.mchart-rule { position: absolute; top: 0; bottom: 0; width: 1px; margin-left: -.5px; background: currentColor; opacity: 0; transition: opacity .2s; }
.mchart-dot { position: absolute; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%; background: var(--line); box-shadow: 0 0 0 3px var(--bg); }
.mchart-dot::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: var(--line); opacity: 0; animation: mchart-pulse 2.4s ease-out infinite; }
.mchart-plot[data-on] .mchart-rule { opacity: .35; } .mchart-plot[data-on] .mchart-dot::after { animation: none; }
@keyframes mchart-pulse { 0% { opacity: .45; transform: none; } 70%, 100% { opacity: 0; transform: scale(3.2); } }
.mchart-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .mchart-x, .mchart-grid span, .mchart-dot::after { animation: none; } }`

/** The top of the scale and its step: round numbers, always starting at zero. */
function scale(points: ChartPoint[]) {
  const hi = Math.max(0, ...points.map((p) => p.value)), lo = Math.min(0, ...points.map((p) => p.value))
  const raw = (hi - lo || 1) / 3, mag = 10 ** Math.floor(Math.log10(raw))
  const step = mag * [1, 2, 2.5, 5, 10].find((m) => m * mag >= raw - 1e-9)!
  const min = Math.floor(lo / step) * step, max = Math.max(min + step, Math.ceil(hi / step) * step)
  const ticks = Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => min + i * step)
  return { min, max, ticks }
}

/** Heights (0 at the top, 100 at the bottom) along a smooth curve that never overshoots its points. */
function curve(points: ChartPoint[], min: number, max: number) {
  const y = points.map((p) => 100 - ((p.value - min) / (max - min)) * 100), n = y.length
  if (n < 2) return Array.from({ length: N + 1 }, () => y[0] ?? 100)
  const d = y.slice(1).map((v, i) => v - y[i])
  const m = y.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])))
  return Array.from({ length: N + 1 }, (_, s) => {
    const x = (s / N) * (n - 1), i = Math.min(n - 2, Math.floor(x)), t = x - i, t2 = t * t, t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * m[i] + (3 * t2 - 2 * t3) * y[i + 1] + (t3 - t2) * m[i + 1]
  })
}

const draw = (ys: number[]) => "M" + ys.map((y, i) => `${((i / N) * 100).toFixed(3)} ${y.toFixed(3)}`).join("L")
const at = (ys: number[], x: number) => { const s = Math.min(1, Math.max(0, x)) * N, i = Math.min(N - 1, Math.floor(s)); return ys[i] + (ys[i + 1] - ys[i]) * (s - i) }

/**
 * A line chart that bends from one period into the next instead of being redrawn. Slide along it and
 * the figure above rolls to the value under the pointer.
 */
export function MorphChart({ points, label, format, locale, height = 220, duration = 750, className }: Props) {
  const { min, max, ticks } = useMemo(() => scale(points), [points])
  const goal = useMemo(() => curve(points, min, max), [points, min, max])
  const [first] = useState(() => draw(goal))
  const ys = useRef(goal)
  const spot = useRef(1)
  const line = useRef<SVGPathElement>(null), area = useRef<SVGPathElement>(null), dot = useRef<HTMLSpanElement>(null), rule = useRef<HTMLSpanElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const id = `mchart-${useId().replace(/[^\w-]/g, "")}`

  const last = points.length - 1
  const active = hover == null ? last : Math.min(hover, last)
  const spotAt = last > 0 ? active / last : 1

  // One loop moves the line to its new shape and the dot to its new place, from wherever both are now.
  useEffect(() => {
    const from = ys.current, start = spot.current
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
    const reshaping = from !== goal
    let raf = 0, t0 = 0
    const frame = (t: number) => {
      t0 ||= t
      const p = calm ? 1 : Math.min(1, (t - t0) / (reshaping ? duration : 180)), e = 1 - (1 - p) ** 4
      if (reshaping) {
        // The change travels along the line, left to right, so it reads as one wave.
        ys.current = p === 1 ? goal : goal.map((g, i) => { const q = Math.min(1, Math.max(0, p * 1.45 - (i / N) * 0.45)); return from[i] + (g - from[i]) * (1 - (1 - q) ** 4) })
        const path = draw(ys.current)
        line.current?.setAttribute("d", path)
        area.current?.setAttribute("d", `${path}L100 100L0 100Z`)
      }
      spot.current = p === 1 ? spotAt : start + (spotAt - start) * e
      if (dot.current) { dot.current.style.left = `${spot.current * 100}%`; dot.current.style.top = `${at(ys.current, spot.current)}%` }
      if (rule.current) rule.current.style.left = `${spot.current * 100}%`
      if (p < 1) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [goal, spotAt, duration])

  const num = useMemo(() => new Intl.NumberFormat(locale, format), [locale, format])
  const short = useMemo(() => new Intl.NumberFormat(locale, { ...format, notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 }), [locale, format])
  const move = (e: PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.min(last, Math.max(0, Math.round(((e.clientX - r.left) / r.width) * last)))) }
  const key = (e: KeyboardEvent) => {
    const to = { ArrowLeft: active - 1, ArrowDown: active - 1, ArrowRight: active + 1, ArrowUp: active + 1, Home: 0, End: last }[e.key]
    if (to == null) return
    e.preventDefault()
    setHover(Math.min(last, Math.max(0, to)))
  }
  if (!points.length) return null
  // At most six labels under the plot, always with the first and the last.
  const every = Math.max(1, Math.ceil(last / 5))
  const named = points.map((_, i) => i).filter((i) => i === last || (i % every === 0 && last - i >= every * 0.7))
  const set = `${points.length}-${points[0].label}-${points[last].label}`

  return (
    <div className={`mchart ${className ?? ""}`}>
      <style href="patina-morph-chart" precedence="patina">{CSS}</style>
      <div className="mchart-head">
        <span>{label}</span>
        <div className="mchart-value"><NumberTicker value={points[active].value} format={format} locale={locale} duration={420} flash={false} /><small>{points[active].label}</small></div>
      </div>
      <div className="mchart-plot" style={{ height }} data-on={hover != null || undefined} role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={last} aria-valuenow={active}
        aria-valuetext={`${points[active].label}: ${num.format(points[active].value)}`} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHover(null)} onPointerCancel={() => setHover(null)} onKeyDown={key} onBlur={() => setHover(null)}>
        {ticks.map((t) => <div key={`${max}-${t}`} className="mchart-grid" style={{ top: `${100 - ((t - min) / (max - min)) * 100}%` }}><span>{short.format(t)}</span></div>)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--line)" stopOpacity=".26" /><stop offset="1" stopColor="var(--line)" stopOpacity="0" /></linearGradient></defs>
          <path ref={area} d={`${first}L100 100L0 100Z`} fill={`url(#${id})`} />
          <path ref={line} d={first} className="mchart-stroke" />
        </svg>
        <span ref={rule} className="mchart-rule" style={{ left: "100%" }} />
        <span ref={dot} className="mchart-dot" style={{ left: "100%", top: `${ys.current[N]}%` }} />
      </div>
      <div className="mchart-x" key={set} aria-hidden="true">
        {named.map((i) => <span key={i} data-edge={i === 0 ? "start" : i === last ? "end" : undefined} style={{ left: `${last ? (i / last) * 100 : 0}%` }}>{points[i].label}</span>)}
      </div>
      <table className="mchart-sr"><caption>{label}</caption><tbody>{points.map((p, i) => <tr key={i}><th scope="row">{p.label}</th><td>{num.format(p.value)}</td></tr>)}</tbody></table>
    </div>
  )
}
