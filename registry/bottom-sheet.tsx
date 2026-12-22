"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Heights it rests at, as fractions of the space it opens in, smallest first. */
  snaps?: number[]
  /** Accessible name of the panel. */
  title: string
  children: ReactNode
  /** Open inside the nearest positioned parent (a phone frame, a panel) instead of the window. */
  contained?: boolean
  className?: string
}

const SPRING = "cubic-bezier(.22, 1.1, .36, 1)"
const CSS = `
/* Tailwind and shadcn mark dark mode with a class: light-dark() needs to hear about it too. */
:where(.dark) { color-scheme: dark; }
.sheet-scrim { position: fixed; inset: 0; z-index: 50; background: rgba(8, 10, 16, .45); opacity: 0; pointer-events: none; transition: opacity .3s; }
.sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 51; height: 100%; display: flex; flex-direction: column; border-radius: 22px 22px 0 0;
  background: var(--sheet-bg, light-dark(#fff, #161b22)); color: var(--sheet-fg, light-dark(#0d1117, #eef1f4)); text-align: left;
  box-shadow: 0 -10px 40px -10px rgba(8, 10, 16, .35); transform: translateY(100%); touch-action: none; will-change: transform; }
.sheet[data-contained=true], .sheet-scrim[data-contained=true] { position: absolute; }
.sheet-grab { flex: none; display: grid; place-items: center; height: 28px; cursor: grab; }
.sheet-grab::before { content: ""; width: 40px; height: 5px; border-radius: 99px; background: currentColor; opacity: .25; transition: width .25s, opacity .25s; }
.sheet[data-dragging=true] .sheet-grab::before { width: 56px; opacity: .45; }
.sheet:focus { outline: none; } .sheet[data-dragging=true] { user-select: none; }
/* The panel is as tall as its space and slides down, so the part below the edge is added as padding: at any height you can scroll to the end. */
.sheet-body { flex: 1; min-height: 0; overflow-y: auto; padding: 4px 20px calc(24px + var(--below, 0px)); overscroll-behavior: contain; touch-action: pan-y; }`

/**
 * A panel that slides up from the bottom and rests at a few heights. Drag it by the handle or the
 * edge: it follows the finger, stretches with resistance past the top, and a flick carries it to the
 * next height or closes it. The page behind darkens as it rises. Escape closes it.
 */
export function BottomSheet({ open, onOpenChange, snaps = [0.45, 0.92], title, children, contained = false, className }: Props) {
  const sheet = useRef<HTMLDivElement>(null)
  const scrim = useRef<HTMLDivElement>(null)
  const [snap, setSnap] = useState(0)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ y0: number; h0: number; last: number; t: number; v: number } | null>(null)

  const area = () => (contained ? sheet.current?.parentElement?.clientHeight ?? innerHeight : innerHeight)
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches
  /** Show the panel `h` px tall. */
  const show = (h: number, animate: boolean) => {
    const s = sheet.current, sc = scrim.current
    if (!s || !sc) return
    const H = area()
    s.style.transition = animate && !calm() ? `transform .5s ${SPRING}` : "none"
    s.style.transform = `translateY(${H - h}px)`
    s.style.setProperty("--below", `${h > 0 ? Math.max(0, H - h) : 0}px`)
    sc.style.opacity = String(Math.min(1, h / (H * snaps[0])) * 1)
    sc.style.pointerEvents = h > 0 ? "auto" : "none"
  }

  const rest = (animate: boolean) => { if (!drag.current) show(open ? area() * snaps[snap] : 0, animate) }
  useEffect(() => { rest(true) })
  // Turning the phone, or its address bar folding away, changes the space it opens in.
  useEffect(() => {
    const on = () => rest(false)
    addEventListener("resize", on)
    return () => removeEventListener("resize", on)
  })
  useEffect(() => { if (open) setSnap(0) }, [open])
  useEffect(() => {
    if (!open) return
    const before = document.activeElement as HTMLElement | null
    sheet.current?.focus({ preventScroll: true })
    // Closed, the keyboard goes back to whatever opened it.
    return () => before?.focus?.({ preventScroll: true })
  }, [open])
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false)
      if (e.key !== "Tab" || !sheet.current) return
      // Tab goes round inside the panel.
      const stops = [...sheet.current.querySelectorAll<HTMLElement>("a[href], button:not(:disabled), input:not(:disabled), select, textarea, [tabindex]:not([tabindex='-1'])")]
      const first = stops[0], last = stops[stops.length - 1], at = document.activeElement
      if (!first) { e.preventDefault(); return }
      if (!sheet.current.contains(at) || (e.shiftKey ? at === first || at === sheet.current : at === last)) { e.preventDefault(); (e.shiftKey ? last : first).focus() }
    }
    addEventListener("keydown", key)
    return () => removeEventListener("keydown", key)
  }, [open, onOpenChange])

  // A press only becomes a drag once it moves a few px, so taps on buttons inside still work.
  const pending = useRef<{ y: number; id: number } | null>(null)
  const down = (e: React.PointerEvent) => {
    // Inside the scrolling body, only start dragging when it is already at the top.
    const body = (e.target as Element).closest(".sheet-body")
    if (body && body.scrollTop > 0) return
    pending.current = { y: e.clientY, id: e.pointerId }
    // Follow the pointer on the window: a quick drag leaves the panel before it counts as a drag.
    const mv = (ev: PointerEvent) => move(ev)
    const end = (ev: PointerEvent) => { removeEventListener("pointermove", mv); removeEventListener("pointerup", end); removeEventListener("pointercancel", end); up(ev) }
    addEventListener("pointermove", mv)
    addEventListener("pointerup", end)
    addEventListener("pointercancel", end)
  }
  const move = (e: PointerEvent) => {
    const p = pending.current
    if (p && Math.abs(e.clientY - p.y) > 5) {
      pending.current = null
      drag.current = { y0: p.y, h0: area() * snaps[snap], last: e.clientY, t: performance.now(), v: 0 }
      // A drag that began on text must not leave a selection behind.
      getSelection()?.removeAllRanges()
      setDragging(true)
    }
    const d = drag.current
    if (!d) return
    e.preventDefault()
    const now = performance.now()
    d.v = (d.last - e.clientY) / Math.max(1, now - d.t) // px per ms, up is positive
    d.last = e.clientY; d.t = now
    const H = area(), top = H * snaps[snaps.length - 1]
    let h = d.h0 + (d.y0 - e.clientY)
    // Past the highest snap it gets harder to pull, like a rubber band.
    if (h > top) h = top + (h - top) * 0.25
    show(Math.max(0, h), false)
  }
  const up = (e: PointerEvent) => {
    pending.current = null
    const d = drag.current
    if (!d) return
    drag.current = null
    setDragging(false)
    const H = area(), h = d.h0 + (d.y0 - e.clientY)
    // Where it would come to rest if the flick carried on for a moment.
    const aim = h + d.v * 180
    if (aim < H * snaps[0] * 0.5) { onOpenChange(false); show(0, true); return }
    let best = 0
    snaps.forEach((s, i) => { if (Math.abs(H * s - aim) < Math.abs(H * snaps[best] - aim)) best = i })
    setSnap(best)
    show(H * snaps[best], true)
  }

  return (
    <>
      <style href="patina-bottom-sheet" precedence="patina">{CSS}</style>
      <div ref={scrim} className="sheet-scrim" data-contained={contained} onClick={() => onOpenChange(false)} aria-hidden="true" />
      <div
        ref={sheet}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        inert={!open}
        className={`sheet ${className ?? ""}`}
        data-contained={contained}
        data-dragging={dragging}
        onPointerDown={down}
      >
        <div className="sheet-grab" aria-hidden="true" />
        <div className="sheet-body">{children}</div>
      </div>
    </>
  )
}
