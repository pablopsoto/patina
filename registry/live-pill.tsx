"use client"

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"

export type PillNotice = {
  /** Change it for a new notice. Keep it to update the one on show, for example its progress. */
  id: string
  title: string
  text?: string
  /** Shown on the left. Without one, success and error draw their own. */
  icon?: ReactNode
  tone?: "success" | "error"
  /** From 0 to 1: draws a ring that fills up on the right. */
  progress?: number
  /** Anything small for the right side: buttons, a timer, a price. */
  end?: ReactNode
  /** More content. The pill opens to show it when it's pressed. */
  details?: ReactNode
}

type Props = {
  /** What to show now. With null, the pill goes back to `idle`, or away. */
  notice: PillNotice | null
  /** What it shows at rest. Without it, the pill hides when there is nothing to say. */
  idle?: ReactNode
  /** Stay inside the parent (which needs position: relative) instead of the window. */
  contained?: boolean
  /** The name of the button that opens the details, for screen readers. */
  detailsLabel?: string
  className?: string
}

const SPRING = "linear(0, 0.012, 0.047 2.6%, 0.187 5.7%, 0.698 15.4%, 0.879 20%, 0.985 24.6%, 1.021 28%, 1.038 32%, 1.037 37%, 1.009 50%, 1)"

const CSS = `
.lpill-place { position: fixed; z-index: 60; top: 12px; left: 0; right: 0; container-type: inline-size; height: 0; pointer-events: none; }
.lpill-place[data-contained] { position: absolute; z-index: 5; }
.lpill { position: relative; box-sizing: border-box; width: max-content; margin: 0 auto; overflow: hidden; border-radius: 28px; background: var(--pill-bg, #08090b); color: var(--pill-ink, #f6f7f9); pointer-events: auto;
  font-size: 15px; line-height: 1.25; text-align: left; box-shadow: inset 0 0 0 1px rgba(255,255,255,.1), 0 18px 40px -14px rgba(0,0,0,.5);
  transition: width .62s ${SPRING}, height .62s ${SPRING}, transform .5s ${SPRING}, opacity .2s; }
.lpill[data-away] { opacity: 0; transform: scale(.5); pointer-events: none; }
/* Each notice is its own layer, centred: the shell changes size around it, so text never stretches. */
.lpill-layer, .lpill-layer * { box-sizing: border-box; }
.lpill-layer { width: max-content; max-width: min(380px, calc(100cqw - 24px)); }
.lpill[data-sized] .lpill-layer { position: absolute; top: 0; left: 50%; translate: -50% 0; }
.lpill-layer { animation: lpill-in .42s .08s cubic-bezier(.2, .8, .2, 1) backwards; }
.lpill-layer[data-old] { animation: lpill-out .2s ease-in forwards; pointer-events: none; }
@keyframes lpill-in { from { opacity: 0; filter: blur(10px); transform: scale(.86); } }
@keyframes lpill-out { to { opacity: 0; filter: blur(8px); transform: scale(.92); } }
.lpill-idle { display: flex; align-items: center; gap: 8px; min-height: 36px; padding: 0 16px; font-size: 14px; font-weight: 600; }
.lpill-row { position: relative; display: flex; align-items: center; gap: 12px; min-height: 54px; padding: 8px 16px 8px 10px; }
.lpill-row > .lpill-say { flex: 1; min-width: 0; }
.lpill-say b { display: block; font-weight: 650; overflow-wrap: anywhere; } .lpill-say span { display: block; margin-top: 1px; font-size: 13.5px; opacity: .68; overflow-wrap: anywhere; }
.lpill-icon { display: grid; grid-template: 100% / 100%; place-items: center; flex: none; width: 36px; height: 36px; border-radius: 50%; background: rgba(255,255,255,.12); }
.lpill-icon[data-tone=success] { background: #1fbf62; color: #04210f; } .lpill-icon[data-tone=error] { background: #ff5a52; color: #2b0402; }
.lpill-icon svg { width: 20px; height: 20px; }
.lpill-mark { stroke-dasharray: 1; animation: lpill-draw .4s .28s ease-out backwards; }
@keyframes lpill-draw { from { stroke-dashoffset: 1; } }
.lpill-end { position: relative; flex: none; display: flex; align-items: center; gap: 8px; }
.lpill-ring { width: 28px; height: 28px; rotate: -90deg; } .lpill-ring circle { fill: none; stroke-width: 3.5; stroke: rgba(255,255,255,.18); }
.lpill-ring circle + circle { stroke: var(--pill-accent, #5aa2ff); stroke-linecap: round; stroke-dasharray: 1; transition: stroke-dashoffset .35s ease-out; }
/* Covers the whole row, so any part of it opens the details; the buttons on the right stay above it. */
.lpill-open { position: absolute; inset: 0; border: 0; padding: 0; background: none; cursor: pointer; border-radius: 28px; }
.lpill-open:focus-visible { outline: 2px solid var(--pill-accent, #5aa2ff); outline-offset: -4px; }
.lpill-details { padding: 4px 16px 16px; animation: lpill-in .4s .12s cubic-bezier(.2, .8, .2, 1) backwards; }
.lpill-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .lpill { transition: opacity .2s; } .lpill-layer, .lpill-layer[data-old], .lpill-details, .lpill-mark { animation: none; } .lpill-layer[data-old] { display: none; } }`

const REST: PillNotice = { id: "", title: "" }

/**
 * A black pill at the top of the page that changes shape to fit whatever is happening: an upload,
 * a call, a song. It springs to each new size while the old content blurs out and the new one comes into focus.
 */
export function LivePill({ notice, idle, contained, detailsLabel = "Show details", className }: Props) {
  const now = notice ?? REST
  const [shown, setShown] = useState(now)
  const [old, setOld] = useState<PillNotice | null>(null)
  const [open, setOpen] = useState(false)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const layer = useRef<HTMLDivElement>(null)

  // A new id means a new layer: the last one stays a moment longer, to blur out.
  if (shown !== now) {
    if (shown.id !== now.id) { setOld(shown); setOpen(false) }
    setShown(now)
  }
  useEffect(() => {
    if (!old) return
    const t = setTimeout(() => setOld(null), 220)
    return () => clearTimeout(t)
  }, [old])

  // The shell takes the size of the current layer, and keeps up if its content changes.
  useLayoutEffect(() => {
    const el = layer.current
    if (!el) return
    const fit = () => setSize((s) => (s && s.w === el.offsetWidth && s.h === el.offsetHeight ? s : { w: el.offsetWidth, h: el.offsetHeight }))
    fit()
    const o = new ResizeObserver(fit)
    o.observe(el)
    return () => o.disconnect()
  }, [now.id])

  const away = !notice && idle == null
  const body = (n: PillNotice, current: boolean) => {
    if (!n.id) return <div className="lpill-idle">{idle}</div>
    const icon = n.icon ?? (n.tone && (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path className="lpill-mark" pathLength={1} d={n.tone === "success" ? "M5.5 12.5l4.2 4.2L18.5 8" : "M12 6v7.5M12 17.6v.1"} />
      </svg>
    ))
    return (
      <>
        <div className="lpill-row">
          {icon && <span className="lpill-icon" data-tone={n.icon ? undefined : n.tone} aria-hidden="true">{icon}</span>}
          <div className="lpill-say"><b>{n.title}</b>{n.text && <span>{n.text}</span>}</div>
          {n.details != null && <button type="button" className="lpill-open" aria-expanded={current && open} aria-label={`${detailsLabel}: ${n.title}`} onClick={() => setOpen((o) => !o)} />}
          {(n.end != null || n.progress != null) && (
            <div className="lpill-end">
              {n.end}
              {n.progress != null && (
                <svg className="lpill-ring" viewBox="0 0 28 28" role="img" aria-label={`${Math.round(n.progress * 100)}%`}>
                  <circle cx="14" cy="14" r="11" /><circle cx="14" cy="14" r="11" pathLength={1} strokeDashoffset={1 - Math.min(1, Math.max(0, n.progress))} />
                </svg>
              )}
            </div>
          )}
        </div>
        {current && open && n.details != null && <div className="lpill-details">{n.details}</div>}
      </>
    )
  }

  return (
    <div className="lpill-place" data-contained={contained || undefined}>
      <style href="patina-live-pill" precedence="patina">{CSS}</style>
      <div className="lpill-sr" role="status">{notice ? [notice.title, notice.text].filter(Boolean).join(". ") : ""}</div>
      <div className={`lpill ${className ?? ""}`} data-away={away || undefined} data-sized={size ? "" : undefined} inert={away} style={size ? { width: size.w, height: size.h } : undefined}
        onKeyDown={(e) => { if (e.key === "Escape" && open) { e.stopPropagation(); setOpen(false) } }}>
        {old && old.id !== now.id && <div key={`old-${old.id}`} className="lpill-layer" data-old="" inert>{body(old, false)}</div>}
        <div key={`now-${now.id}`} ref={layer} className="lpill-layer">{body(now, true)}</div>
      </div>
    </div>
  )
}
