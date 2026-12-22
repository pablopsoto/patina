"use client"

import { useEffect, useRef, type ElementType } from "react"

type Props = {
  text: string
  /** Weight far from the pointer, and right under it. Needs a variable font that covers both. */
  weight?: [number, number]
  /** Width (font-stretch, %) far away and close by. Leave out if the font has no width axis. */
  stretch?: [number, number]
  /** How far the pointer reaches, in px. */
  radius?: number
  as?: ElementType
  className?: string
}

/**
 * Variable-font lettering that reacts to the pointer: letters near it swell to a heavier, wider cut
 * and relax as it moves away, with a little lag so the motion feels liquid.
 */
export function ProximityType({ text, weight = [300, 800], stretch, radius = 160, as: Tag = "span", className }: Props) {
  const box = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = box.current
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const letters = [...el.querySelectorAll<HTMLElement>("[data-l]")]
    const now = letters.map(() => 0)
    let px = -1e4, py = -1e4, raf = 0, running = false
    const step = () => {
      let moving = false
      letters.forEach((l, i) => {
        const r = l.getBoundingClientRect()
        const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2))
        const target = Math.max(0, 1 - d / radius) ** 1.6
        now[i] += (target - now[i]) * 0.18
        if (Math.abs(target - now[i]) > 0.002) moving = true
        l.style.fontWeight = String(Math.round(weight[0] + (weight[1] - weight[0]) * now[i]))
        if (stretch) l.style.fontStretch = `${stretch[0] + (stretch[1] - stretch[0]) * now[i]}%`
      })
      running = moving
      if (moving) raf = requestAnimationFrame(step)
    }
    const wake = () => { if (!running) { running = true; raf = requestAnimationFrame(step) } }
    const move = (e: PointerEvent) => { px = e.clientX; py = e.clientY; wake() }
    const leave = () => { px = py = -1e4; wake() }
    window.addEventListener("pointermove", move, { passive: true })
    document.documentElement.addEventListener("pointerleave", leave)
    // Touch screens have no pointer to follow: a slow wave sweeps across the letters instead, while they are on screen.
    let sweep = 0, seen = false
    const io = new IntersectionObserver(([en]) => { seen = en.isIntersecting })
    if (matchMedia("(hover: none)").matches) {
      io.observe(el)
      const run = (t: number) => {
        if (seen) {
          const r = el.getBoundingClientRect(), k = (t / 2600) % 1.6 - 0.3
          px = r.left + r.width * k; py = r.top + r.height / 2; wake()
        }
        sweep = requestAnimationFrame(run)
      }
      sweep = requestAnimationFrame(run)
    }
    return () => { cancelAnimationFrame(raf); cancelAnimationFrame(sweep); io.disconnect(); window.removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", leave) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, weight[0], weight[1], stretch?.[0], stretch?.[1], radius])

  return (
    <Tag ref={box} className={className} style={{ fontWeight: weight[0], fontStretch: stretch ? `${stretch[0]}%` : undefined }}>
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{text}</span>
      {[...text].map((c, i) => (
        <span key={i} data-l aria-hidden="true" style={{ whiteSpace: "pre-wrap" }}>{c}</span>
      ))}
    </Tag>
  )
}
