"use client"

import { useEffect, useRef, type HTMLAttributes } from "react"

const CSS = `
/* Tailwind and shadcn mark dark mode with a class: light-dark() needs to hear about it too. */
:where(.dark) { color-scheme: dark; }
.spot { --x: 50%; --y: 50%; --in: 0; --near: 0; --hue: var(--spot-hue, 232);
  position: relative; border-radius: 18px; isolation: isolate;
  background: var(--spot-bg, light-dark(#ffffff, #10141b)); color: var(--spot-fg, light-dark(#0d1117, #e8ecf1));
  box-shadow: 0 1px 2px light-dark(rgba(13,17,23,.06), rgba(0,0,0,.4)), inset 0 0 0 1px light-dark(rgba(13,17,23,.08), rgba(255,255,255,.07)); }
/* The light on the surface, only while the pointer is over the card. */
.spot::before { content: ""; position: absolute; inset: 0; border-radius: inherit; z-index: -1; opacity: var(--in); transition: opacity .4s;
  background: radial-gradient(380px circle at var(--x) var(--y), light-dark(hsl(var(--hue) 95% 62% / .16), hsl(var(--hue) 90% 70% / .24)), transparent 62%); }
/* The light on the edge. It starts before the pointer arrives, so it seems to travel from card to card. */
.spot::after { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; pointer-events: none; opacity: var(--near);
  background: radial-gradient(240px circle at var(--x) var(--y), hsl(var(--hue) 95% 60%), hsl(calc(var(--hue) + 60) 95% 65% / .6) 35%, transparent 70%);
  -webkit-mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); }
`

type Props = HTMLAttributes<HTMLDivElement> & {
  /** How far from the card, in px, its edge starts to catch the light. */
  reach?: number
  /** Hue of the light, 0 to 360. */
  hue?: number
}

/**
 * A card lit by the pointer: a soft light follows it across the surface, and the edge lights up
 * as the pointer comes near, so in a grid the light seems to travel from one card to the next.
 * Works on light and dark backgrounds.
 */
export function SpotlightCard({ reach = 140, hue, className, style, children, ...rest }: Props) {
  const el = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const e = el.current
    if (!e) return
    let raf = 0, px = 0, py = 0
    const draw = () => {
      raf = 0
      const r = e.getBoundingClientRect()
      const x = px - r.left, y = py - r.top
      // Distance from the pointer to the card's box: 0 inside.
      const dx = Math.max(r.left - px, 0, px - r.right), dy = Math.max(r.top - py, 0, py - r.bottom)
      const d = Math.hypot(dx, dy)
      const inside = d === 0
      e.style.setProperty("--x", `${x}px`)
      e.style.setProperty("--y", `${y}px`)
      e.style.setProperty("--in", inside ? "1" : "0")
      e.style.setProperty("--near", String(Math.max(0, 1 - d / reach)))
    }
    const move = (ev: PointerEvent) => { px = ev.clientX; py = ev.clientY; if (!raf) raf = requestAnimationFrame(draw) }
    const out = () => { e.style.setProperty("--in", "0"); e.style.setProperty("--near", "0") }
    addEventListener("pointermove", move, { passive: true })
    document.documentElement.addEventListener("pointerleave", out)
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", out) }
  }, [reach])

  return (
    <>
      <style href="patina-spotlight-card" precedence="patina">{CSS}</style>
      <div ref={el} className={`spot ${className ?? ""}`} style={hue === undefined ? style : { ...style, ["--spot-hue" as string]: hue }} {...rest}>
        {children}
      </div>
    </>
  )
}
