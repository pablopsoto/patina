"use client"

import { Children, useEffect, useRef, useState, type ReactNode } from "react"
import { clamp, scrollParent } from "./scroll-parent"

type Props = {
  children: ReactNode
  /** Width of each panel, as a CSS length. */
  panel?: string
  gap?: number
  /** Height of the pinned area in px. By default it fills the viewport; a smaller one pins in the middle of it. */
  height?: number
  /** Pixels moved sideways for each pixel scrolled down. Higher means less scrolling, and a shorter section. */
  speed?: number
  className?: string
}

/**
 * A row of panels that slides sideways while you scroll down: the section pins in place
 * and vertical scrolling drives the track horizontally, with a counter for where you are.
 */
export function HorizontalScroll({ children, panel = "min(72vw, 560px)", gap = 24, height, speed = 1, className }: Props) {
  const outer = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const items = Children.toArray(children)
  const [extra, setExtra] = useState(0)
  const [vh, setVh] = useState(600)
  const [at, setAt] = useState(1)

  useEffect(() => {
    const o = outer.current, t = track.current
    if (!o || !t) return
    const root = scrollParent(o)
    const view = () => (root instanceof Window ? innerHeight : root.clientHeight)
    let raf = 0
    const pin = () => Math.min(height ?? view(), view())
    const measure = () => { setExtra(Math.max(0, t.scrollWidth - o.clientWidth) / speed); setVh(view()) }
    const draw = () => {
      raf = 0
      const r = o.getBoundingClientRect()
      const top = (root instanceof Window ? 0 : root.getBoundingClientRect().top) + (view() - pin()) / 2
      const p = clamp((top - r.top) / Math.max(1, r.height - pin()))
      const shift = p * Math.max(0, t.scrollWidth - o.clientWidth)
      t.style.transform = `translate3d(${-shift}px, 0, 0)`
      setAt(Math.min(items.length, 1 + Math.floor(p * items.length * 0.999)))
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(draw) }
    measure(); draw()
    const ro = new ResizeObserver(() => { measure(); on() })
    ro.observe(t)
    addEventListener("resize", measure)
    root.addEventListener("scroll", on, { passive: true })
    return () => { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener("resize", measure); root.removeEventListener("scroll", on) }
  }, [items.length, height, speed])

  return (
    // The outer box is as tall as the sideways distance divided by the speed, so scrolling down drives the track across.
    <div ref={outer} className={className} style={{ height: Math.min(height ?? vh, vh) + extra, position: "relative" }}>
      <div style={{ position: "sticky", top: (vh - Math.min(height ?? vh, vh)) / 2, height: Math.min(height ?? vh, vh), overflow: "hidden", display: "flex", alignItems: "center" }}>
        <div ref={track} style={{ display: "flex", gap, padding: `0 ${gap}px`, willChange: "transform" }}>
          {items.map((c, i) => <div key={i} style={{ flex: `0 0 ${panel}` }}>{c}</div>)}
        </div>
        <span aria-hidden="true" style={{ position: "absolute", left: gap, bottom: gap, font: "600 13px/1 system-ui, sans-serif", fontVariantNumeric: "tabular-nums", opacity: 0.7 }}>
          {String(at).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </span>
      </div>
    </div>
  )
}
