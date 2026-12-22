"use client"

import { useEffect, useRef, type RefObject } from "react"
import { clamp, scrollParent } from "./scroll-parent"

type Props = {
  /** The article to measure. Leave it out to measure the whole page. */
  target?: RefObject<HTMLElement | null>
  color?: string
  height?: number
  /** The label, given the minutes left (0 when finished). Return "" to show none. */
  label?: (minutes: number) => string
  /** Where the bar sticks, in px from the top: leave room for a fixed header. */
  top?: number
  className?: string
}

const LABEL = (minutes: number) => (minutes ? `${minutes} min left` : "Done")

/**
 * A thin bar along the top that fills as you read, and a minutes-left label that counts down.
 * It measures the article, not the page, so footers and comments don't count.
 */
export function ReadingProgress({ target, color = "var(--patina-flash, #ffd60a)", height = 3, label = LABEL, top = 0, className }: Props) {
  const bar = useRef<HTMLDivElement>(null)
  const left = useRef<HTMLSpanElement>(null)
  const say = useRef(label)
  say.current = label

  useEffect(() => {
    const el = target?.current ?? document.documentElement
    const root = target?.current ? scrollParent(target.current) : window
    const words = (el.textContent ?? "").trim().split(/\s+/).length
    let raf = 0
    const draw = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const top = root instanceof Window ? 0 : root.getBoundingClientRect().top
      const view = root instanceof Window ? innerHeight : root.clientHeight
      const p = clamp((top - r.top) / Math.max(1, r.height - view))
      if (bar.current) bar.current.style.transform = `scaleX(${p})`
      if (left.current) {
        const text = say.current(p >= 0.995 ? 0 : Math.ceil(((1 - p) * words) / 230))
        left.current.textContent = text
        left.current.hidden = !text
      }
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(draw) }
    draw()
    root.addEventListener("scroll", on, { passive: true })
    addEventListener("resize", on)
    return () => { cancelAnimationFrame(raf); root.removeEventListener("scroll", on); removeEventListener("resize", on) }
  }, [target])

  return (
    <div className={className} style={{ position: "sticky", top, zIndex: 5, height: 0 }}>
      <div ref={bar} role="presentation" style={{ height, background: color, transform: "scaleX(0)", transformOrigin: "0 50%" }} />
      <span ref={left} aria-live="off" style={{ position: "absolute", right: 10, top: height + 6, font: "500 12px/1 system-ui, sans-serif", fontVariantNumeric: "tabular-nums", padding: "4px 8px", borderRadius: 99, background: "rgba(0,0,0,.72)", color: "#fff" }} />
    </div>
  )
}
