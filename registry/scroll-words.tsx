"use client"

import { useEffect, useRef, type ElementType } from "react"
import { clamp, scrollParent } from "./scroll-parent"

type Props = {
  text: string
  /** Opacity of the words not reached yet, 0 to 1. */
  dim?: number
  as?: ElementType
  className?: string
}

/**
 * A paragraph whose words light up one by one as you scroll through it, like a reader's finger
 * moving along the line. Scrolling back dims them again.
 */
export function ScrollWords({ text, dim = 0.18, as: Tag = "p", className }: Props) {
  const el = useRef<HTMLElement>(null)

  useEffect(() => {
    const e = el.current
    if (!e) return
    const words = Array.from(e.querySelectorAll<HTMLSpanElement>("span[data-w]"))
    const root = scrollParent(e)
    let raf = 0
    const draw = () => {
      raf = 0
      const r = e.getBoundingClientRect()
      const top = root instanceof Window ? 0 : root.getBoundingClientRect().top
      const view = root instanceof Window ? innerHeight : root.clientHeight
      // Starts when the paragraph's top is 85% down the view, ends when its bottom reaches 40%.
      const p = clamp((top + view * 0.85 - r.top) / (r.height + view * 0.45))
      const lit = p * words.length
      words.forEach((w, i) => { w.style.opacity = String(dim + (1 - dim) * clamp(lit - i)) })
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(draw) }
    draw()
    root.addEventListener("scroll", on, { passive: true })
    addEventListener("resize", on)
    return () => { cancelAnimationFrame(raf); root.removeEventListener("scroll", on); removeEventListener("resize", on) }
  }, [text, dim])

  return (
    <Tag ref={el} className={className}>
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{text}</span>
      {text.split(/(\s+)/).map((w, i) =>
        /\s/.test(w) ? w : <span key={i} data-w="" aria-hidden="true" style={{ opacity: dim, transition: "opacity .15s linear" }}>{w}</span>,
      )}
    </Tag>
  )
}
