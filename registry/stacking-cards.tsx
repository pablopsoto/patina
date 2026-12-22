"use client"

import { Children, useEffect, useRef, type ReactNode } from "react"
import { clamp, scrollParent } from "./scroll-parent"

type Props = {
  children: ReactNode
  /** Distance from the top where cards stick, in px. */
  top?: number
  /** Extra offset between stuck cards, so the edges of earlier ones peek out. */
  peek?: number
  className?: string
}

/**
 * Cards that pin to the top as you scroll and pile up: each new card slides over the last,
 * and the ones underneath shrink back and darken like a deck being dealt.
 */
export function StackingCards({ children, top = 24, peek = 14, className }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const items = Children.toArray(children)

  useEffect(() => {
    const b = box.current
    if (!b) return
    const cards = Array.from(b.children) as HTMLElement[]
    const root = scrollParent(b)
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
    let raf = 0
    const draw = () => {
      raf = 0
      cards.forEach((c, i) => {
        const next = cards[i + 1]
        const inner = c.firstElementChild as HTMLElement
        if (!next || calm) { inner.style.transform = ""; inner.style.filter = ""; return }
        // How far the next card has travelled over this one: 0 just touching, 1 fully on top.
        const a = c.getBoundingClientRect(), n = next.getBoundingClientRect()
        const p = clamp((a.bottom - n.top) / a.height)
        const depth = cards.length - 1 - i
        inner.style.transform = `scale(${1 - p * 0.04 * Math.min(depth, 3)})`
        inner.style.filter = `brightness(${1 - p * 0.25})`
      })
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(draw) }
    draw()
    root.addEventListener("scroll", on, { passive: true })
    addEventListener("resize", on)
    return () => { cancelAnimationFrame(raf); root.removeEventListener("scroll", on); removeEventListener("resize", on) }
  }, [items.length])

  return (
    <div ref={box} className={className} style={{ display: "grid", gap: 28 }}>
      {items.map((child, i) => (
        <div key={i} style={{ position: "sticky", top: top + i * peek }}>
          <div style={{ transformOrigin: "50% 0", willChange: "transform" }}>{child}</div>
        </div>
      ))}
    </div>
  )
}
