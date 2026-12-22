"use client"

import { useEffect, useRef, useState } from "react"

type Props = {
  text: string
  /** "view": once when it scrolls into view. "hover": every time the pointer comes in. "mount": straight away. */
  trigger?: "view" | "hover" | "mount"
  /** Characters it flickers through before settling. */
  glyphs?: string
  /** Total time, in ms. */
  duration?: number
  className?: string
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>"

/**
 * Text that decodes itself: every letter flickers through random characters and locks in,
 * left to right. Spaces stay put. Use a monospaced font if the line must not change width at all.
 */
export function ScrambleText({ text, trigger = "view", glyphs = GLYPHS, duration = 900, className }: Props) {
  const [shown, setShown] = useState(text)
  const el = useRef<HTMLSpanElement>(null)
  const frame = useRef(0)

  const play = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(text); return }
    cancelAnimationFrame(frame.current)
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      setShown(scrambled(text, glyphs, t))
      if (t < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }

  useEffect(() => {
    const stop = () => cancelAnimationFrame(frame.current)
    if (trigger === "mount") { play(); return stop }
    if (trigger === "hover") { setShown(text); return stop }
    if (!el.current) return
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { play(); o.disconnect() } }, { threshold: 0.6 })
    o.observe(el.current)
    return () => { o.disconnect(); cancelAnimationFrame(frame.current) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, trigger])

  return (
    <span ref={el} className={className} onPointerEnter={trigger === "hover" ? play : undefined} style={{ fontVariantNumeric: "tabular-nums" }}>
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{text}</span>
      <span aria-hidden="true">{shown}</span>
    </span>
  )
}

/** At progress t, the first part is final and the rest is noise. */
function scrambled(text: string, glyphs: string, t: number) {
  if (t >= 1) return text
  const locked = Math.floor(t * text.length * 1.15 - text.length * 0.15)
  return [...text].map((c, i) => (c === " " || i < locked ? c : glyphs[Math.floor(Math.random() * glyphs.length)])).join("")
}
