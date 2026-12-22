"use client"

import { useEffect, useId, useRef } from "react"

type Props = {
  src: string
  alt: string
  /** How much the lens magnifies. */
  zoom?: number
  /** Lens diameter, in px. */
  size?: number
  /** Let the lens wander over the picture by itself until a pointer arrives. */
  drift?: boolean
  className?: string
}

/**
 * A glass lens over an image: it trails the pointer with a little lag, magnifies what's under it,
 * bends the edges like real glass and splits the colours slightly at the rim.
 */
export function GlassLens({ src, alt, zoom = 1.9, size = 190, drift = false, className }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const lens = useRef<HTMLDivElement>(null)
  const filterId = `lens-${useId().replace(/[^\w-]/g, "")}`

  useEffect(() => {
    const b = box.current, l = lens.current
    if (!b || !l) return
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
    let tx = 0, ty = 0, x = 0, y = 0, on = 0, aim = 0, raf = 0, alone = drift, seen = false
    // Where the lens wanders to at time t: a slow loop that never quite repeats.
    const wander = (t: number) => { tx = b.clientWidth * (0.5 + 0.3 * Math.sin(t / 3100)); const h = b.clientHeight; ty = h / 2 + Math.max(h * 0.05, Math.min(h * 0.2, (h - size) / 2 - 6)) * Math.sin(t / 2300 + 1) }
    const frame = (t: number) => {
      if (alone && !calm) wander(t)
      const k = calm ? 1 : alone ? 0.05 : 0.16
      x += (tx - x) * k; y += (ty - y) * k; on += (aim - on) * (calm ? 1 : 0.12)
      const r = b.getBoundingClientRect()
      l.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px) scale(${0.6 + on * 0.4})`
      l.style.opacity = String(on)
      // The image inside the lens, scaled around the point under its centre.
      // The picture covers its box (object-fit: cover), so it can be bigger than the box and centred in it.
      const im = b.querySelector("img")!, nw = im.naturalWidth || r.width, nh = im.naturalHeight || r.height
      const s = Math.max(r.width / nw, r.height / nh), w = nw * s, h = nh * s
      l.style.backgroundSize = `${w * zoom}px ${h * zoom}px`
      l.style.backgroundPosition = `${-((x + (w - r.width) / 2) * zoom - size / 2)}px ${-((y + (h - r.height) / 2) * zoom - size / 2)}px`
      if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(aim - on) > 0.3 || (alone && seen && !calm)) raf = requestAnimationFrame(frame)
    }
    const kick = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame) }
    const move = (e: PointerEvent) => { const r = b.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; alone = false; if (!aim) { x = tx; y = ty } aim = 1; kick() }
    const leave = () => { alone = drift; aim = drift ? 1 : 0; kick() }
    // Drifting, it only runs while the picture is on screen.
    const o = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (!seen || !alone) return
      if (!aim) { wander(calm ? 0 : performance.now()); x = tx; y = ty; aim = 1 }
      kick()
    })
    if (drift) o.observe(b)
    b.addEventListener("pointermove", move); b.addEventListener("pointerleave", leave)
    return () => { cancelAnimationFrame(raf); o.disconnect(); b.removeEventListener("pointermove", move); b.removeEventListener("pointerleave", leave) }
  }, [zoom, size, drift])

  return (
    <div ref={box} className={className} style={{ position: "relative", overflow: "hidden", cursor: "none", touchAction: "pan-y" }}>
      <img src={src} alt={alt} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} draggable={false} />
      {/* Bulges the middle of the lens outward, the way a thick lens does. */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <filter id={filterId} x="0" y="0" width="100%" height="100%">
          <feImage href={BULGE} result="map" preserveAspectRatio="none" />
          <feDisplacementMap in="SourceGraphic" in2="map" scale="38" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div
        ref={lens}
        aria-hidden="true"
        style={{
          position: "absolute", left: 0, top: 0, width: size, height: size, borderRadius: "50%", opacity: 0, pointerEvents: "none",
          backgroundImage: `url("${src}")`, backgroundRepeat: "no-repeat", filter: `url(#${filterId})`,
          boxShadow: "inset 0 0 0 1px rgba(255,255,255,.55), inset 3px 0 6px rgba(255,60,90,.35), inset -3px 0 6px rgba(60,150,255,.35), inset 0 10px 24px rgba(255,255,255,.25), 0 18px 40px rgba(0,0,0,.35)",
        }}
      />
    </div>
  )
}

/** A displacement map: red and green push pixels outward from the centre, more at the rim. */
const BULGE = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><defs><radialGradient id="r" cx="0.5" cy="0.5" r="0.5"><stop offset="0.55" stop-color="rgb(128,128,128)"/><stop offset="1" stop-color="rgb(128,128,128)" stop-opacity="0"/></radialGradient><linearGradient id="x"><stop offset="0" stop-color="rgb(255,0,0)"/><stop offset="1" stop-color="rgb(0,0,0)"/></linearGradient><linearGradient id="y" x2="0" y2="1"><stop offset="0" stop-color="rgb(0,255,0)"/><stop offset="1" stop-color="rgb(0,0,0)"/></linearGradient></defs><rect width="256" height="256" fill="url(#x)"/><rect width="256" height="256" fill="url(#y)" style="mix-blend-mode:screen"/><rect width="256" height="256" fill="url(#r)"/></svg>`)}`
