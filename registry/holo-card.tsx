"use client"

import { useEffect, useRef, type HTMLAttributes } from "react"

const CSS = `
.holo { --mx: 50%; --my: 50%; --rx: 0deg; --ry: 0deg; --hyp: 0; --o: 0; position: relative; isolation: isolate; transform: perspective(1000px) rotateX(var(--rx)) rotateY(var(--ry)); transform-style: preserve-3d; will-change: transform; touch-action: pan-y; }
/* Any part marked data-holo gets its own foil, so different areas catch the light differently. */
[data-holo] { position: relative; isolation: isolate; }
[data-holo]::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; mix-blend-mode: color-dodge; transition: opacity .4s; opacity: calc(.15 + var(--o) * .85); }
[data-holo=rainbow]::after {
  background:
    repeating-linear-gradient(115deg, #ff5f6d 0%, #ffc371 4%, #9cff8f 8%, #5ef0ff 12%, #a78bfa 16%, #ff5f6d 20%) var(--mx) var(--my) / 300% 300% no-repeat,
    repeating-linear-gradient(25deg, rgba(0,0,0,.6) 0 2px, transparent 2px 5px);
  filter: brightness(.55) contrast(1.6) saturate(1.3); }
[data-holo=sparkle]::after {
  background:
    radial-gradient(circle at 20% 30%, #fff 0 1px, transparent 1.5px) calc(var(--mx) * -.4) calc(var(--my) * -.4) / 37px 41px,
    radial-gradient(circle at 70% 60%, #fff 0 1.2px, transparent 1.8px) calc(var(--mx) * .5) calc(var(--my) * .3) / 53px 47px,
    radial-gradient(circle at 40% 80%, #ffe9a8 0 .8px, transparent 1.3px) calc(var(--mx) * -.2) calc(var(--my) * .6) / 23px 29px,
    linear-gradient(135deg, #3b82f6, #a855f7, #ec4899, #3b82f6) var(--mx) var(--my) / 400% 400% no-repeat;
  filter: brightness(.5) contrast(1.4); opacity: calc(.08 + var(--o) * .6); }
[data-holo=gold]::after {
  background: linear-gradient(115deg, transparent 20%, #fff3c4 40%, #ffd36b 45%, #fff 50%, #c98b1c 56%, transparent 75%) var(--mx) 0 / 260% 100% no-repeat;
  filter: brightness(.9); }
/* Metal: a broad band of light slides across a fine brushed grain, like titanium or steel. */
[data-holo=metal]::after { mix-blend-mode: overlay; opacity: calc(.35 + var(--o) * .65);
  background:
    linear-gradient(105deg, transparent 28%, rgba(255,255,255,.85) 47%, rgba(255,255,255,.2) 53%, transparent 70%) var(--mx) 0 / 260% 100% no-repeat,
    repeating-linear-gradient(90deg, rgba(255,255,255,.07) 0 1px, rgba(0,0,0,.05) 1px 2px, transparent 2px 4px); }
/* Etched: fine lines that only light up where the light falls, for engraved patterns and lettering.
   Set --etch-a and --etch-b to colour the light; by default it shifts through the rainbow as the card turns. */
[data-holo=etch]::after { mix-blend-mode: color-dodge; opacity: var(--o);
  background: radial-gradient(farthest-corner circle at var(--mx) var(--my), var(--etch-a, hsl(calc(var(--hyp) * 300) 90% 70%)) 0%, var(--etch-b, hsl(calc(var(--hyp) * 300 + 120) 90% 60%)) 25%, transparent 55%);
  -webkit-mask: var(--etch-mask, none); mask: var(--etch-mask, none); }
/* Over the whole card: a white glare where the light hits. */
.holo-glare { position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 5; mix-blend-mode: overlay; opacity: var(--o); transition: opacity .4s;
  background: radial-gradient(farthest-corner circle at var(--mx) var(--my), rgba(255,255,255,.9) 0%, rgba(255,255,255,.35) 20%, rgba(0,0,0,.45) 90%); }
@media (prefers-reduced-motion: reduce) { .holo { transform: none !important; } }`

type Props = HTMLAttributes<HTMLDivElement> & {
  /** Maximum tilt, in degrees. */
  max?: number
}

/**
 * A collectible card with holographic foil: it tilts toward the pointer on a spring, a glare follows the light,
 * and every element you mark with data-holo="rainbow", "sparkle", "gold", "metal" or "etch" catches the light in its own way,
 * so the art, the frame and the details shine differently as the card turns.
 */
export function HoloCard({ max = 14, className, children, ...rest }: Props) {
  const el = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const e = el.current
    if (!e) return
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
    // Target and current state: pointer x/y (0..1) and how lit the card is.
    let tx = 0.5, ty = 0.5, to = 0, x = 0.5, y = 0.5, o = 0, raf = 0
    const frame = () => {
      const k = calm ? 1 : 0.12
      x += (tx - x) * k; y += (ty - y) * k; o += (to - o) * (calm ? 1 : 0.08)
      e.style.setProperty("--mx", `${x * 100}%`)
      e.style.setProperty("--my", `${y * 100}%`)
      e.style.setProperty("--rx", `${(0.5 - y) * max * 2 * o}deg`)
      e.style.setProperty("--ry", `${(x - 0.5) * max * 2 * o}deg`)
      e.style.setProperty("--o", o.toFixed(3))
      e.style.setProperty("--hyp", Math.min(1, Math.hypot(x - 0.5, y - 0.5) * 2).toFixed(3))
      if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(to - o) > 0.002) raf = requestAnimationFrame(frame)
    }
    const kick = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame) }
    const move = (p: PointerEvent) => {
      const r = e.getBoundingClientRect()
      tx = Math.min(1, Math.max(0, (p.clientX - r.left) / r.width)); ty = Math.min(1, Math.max(0, (p.clientY - r.top) / r.height)); to = 1; kick()
    }
    // On touch screens there is no hover: the card sways slowly on its own while it is on screen,
    // and a finger dragged over it takes over until it lifts.
    const touch = matchMedia("(hover: none)").matches && !calm
    let touching = false, sway = 0
    const drift = (t: number) => {
      if (!touching) { tx = 0.5 + Math.sin(t / 1300) * 0.32; ty = 0.5 + Math.cos(t / 1700) * 0.26; to = 0.85; kick() }
      sway = requestAnimationFrame(drift)
    }
    const io = new IntersectionObserver(([en]) => { cancelAnimationFrame(sway); if (en.isIntersecting) sway = requestAnimationFrame(drift) })
    if (touch) io.observe(e)
    const leave = () => { touching = false; tx = 0.5; ty = 0.5; to = 0; kick() }
    const down = (p: PointerEvent) => { if (p.pointerType !== "mouse") { touching = true; move(p) } }
    e.addEventListener("pointermove", move); e.addEventListener("pointerleave", leave); e.addEventListener("pointerdown", down); e.addEventListener("pointerup", leave); e.addEventListener("pointercancel", leave)
    return () => { cancelAnimationFrame(raf); cancelAnimationFrame(sway); io.disconnect(); e.removeEventListener("pointermove", move); e.removeEventListener("pointerleave", leave); e.removeEventListener("pointerdown", down); e.removeEventListener("pointerup", leave); e.removeEventListener("pointercancel", leave) }
  }, [max])

  return (
    <>
      <style href="patina-holo-card" precedence="patina">{CSS}</style>
      <div ref={el} className={`holo ${className ?? ""}`} {...rest}>
        {children}
        <span className="holo-glare" aria-hidden="true" />
      </div>
    </>
  )
}
