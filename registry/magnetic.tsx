"use client"

import { useEffect, useRef, type ReactNode } from "react"

type Props = {
  children: ReactNode
  /** How strongly it follows the pointer, 0 to 1. */
  strength?: number
  /** How far around it the pull starts, in px. */
  reach?: number
  className?: string
}

/**
 * Makes whatever is inside lean toward the pointer when it comes near, like a magnet,
 * and spring back with a slight wobble when it leaves. The label inside moves a little more, for depth.
 */
export function Magnetic({ children, strength = 0.35, reach = 90, className }: Props) {
  const el = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const e = el.current
    if (!e || matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(pointer: coarse)").matches) return
    const inner = e.firstElementChild as HTMLElement | null
    let tx = 0, ty = 0, x = 0, y = 0, vx = 0, vy = 0, raf = 0
    // A damped spring: it overshoots a touch and settles.
    const frame = () => {
      vx = (vx + (tx - x) * 0.12) * 0.78; vy = (vy + (ty - y) * 0.12) * 0.78
      x += vx; y += vy
      e.style.transform = `translate(${x}px, ${y}px)`
      if (inner) inner.style.transform = `translate(${x * 0.35}px, ${y * 0.35}px)`
      if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(vx) + Math.abs(vy) > 0.05) raf = requestAnimationFrame(frame)
    }
    const move = (p: PointerEvent) => {
      const r = e.getBoundingClientRect()
      const cx = r.left + r.width / 2 - x, cy = r.top + r.height / 2 - y
      const dx = p.clientX - cx, dy = p.clientY - cy
      const inside = Math.abs(dx) < r.width / 2 + reach && Math.abs(dy) < r.height / 2 + reach
      tx = inside ? dx * strength : 0; ty = inside ? dy * strength : 0
      cancelAnimationFrame(raf); raf = requestAnimationFrame(frame)
    }
    window.addEventListener("pointermove", move, { passive: true })
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", move) }
  }, [strength, reach])

  return <span ref={el} data-magnetic="" className={className} style={{ display: "inline-block", willChange: "transform" }}>{children}</span>
}

type CursorProps = {
  children: ReactNode
  className?: string
  /** Size of the free cursor dot, in px. */
  size?: number
}

/**
 * A cursor for one area of the page: a small dot follows the pointer, and over anything marked
 * data-snap (or wrapped in <Magnetic>) it stretches into that element's shape and hugs it, then
 * lets go as the pointer leaves. Touch screens and reduced motion keep the normal cursor.
 */
export function MagneticCursor({ children, className, size = 14 }: CursorProps) {
  const area = useRef<HTMLDivElement>(null)
  const blob = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const a = area.current, b = blob.current
    if (!a || !b || matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(pointer: coarse)").matches) return
    a.style.cursor = "none"
    // Current and target box of the blob: x, y (centre), width, height, radius.
    const cur = { x: 0, y: 0, w: size, h: size, r: size / 2, o: 0 }
    const tgt = { ...cur }
    const vel = { x: 0, y: 0, w: 0, h: 0, r: 0, o: 0 }
    let raf = 0
    const frame = () => {
      let moving = false
      for (const k of Object.keys(cur) as (keyof typeof cur)[]) {
        vel[k] = (vel[k] + (tgt[k] - cur[k]) * 0.2) * 0.68
        cur[k] += vel[k]
        if (Math.abs(tgt[k] - cur[k]) + Math.abs(vel[k]) > 0.05) moving = true
      }
      b.style.transform = `translate(${cur.x - cur.w / 2}px, ${cur.y - cur.h / 2}px)`
      b.style.width = `${cur.w}px`; b.style.height = `${cur.h}px`; b.style.borderRadius = `${cur.r}px`; b.style.opacity = String(cur.o)
      b.dataset.snapped = String(tgt.w > size + 1)
      raf = moving ? requestAnimationFrame(frame) : 0
    }
    const go = () => { if (!raf) raf = requestAnimationFrame(frame) }
    const move = (e: PointerEvent) => {
      const box = a.getBoundingClientRect()
      const px = e.clientX - box.left, py = e.clientY - box.top
      let hit = (e.target as Element).closest?.("[data-snap], [data-magnetic]") as HTMLElement | null
      // A <Magnetic> wrapper has no shape of its own: hug the button inside it.
      if (hit?.hasAttribute("data-magnetic") && hit.firstElementChild) hit = hit.firstElementChild as HTMLElement
      if (hit && a.contains(hit)) {
        const r = hit.getBoundingClientRect(), pad = 6
        const cx = r.left - box.left + r.width / 2, cy = r.top - box.top + r.height / 2
        // Hug the element, leaning a little toward the pointer.
        tgt.x = cx + (px - cx) * 0.12; tgt.y = cy + (py - cy) * 0.12
        tgt.w = r.width + pad * 2; tgt.h = r.height + pad * 2
        tgt.r = (parseFloat(getComputedStyle(hit).borderTopLeftRadius) || 8) + pad
      } else {
        tgt.x = px; tgt.y = py; tgt.w = size; tgt.h = size; tgt.r = size / 2
      }
      tgt.o = 1
      if (cur.o === 0) { cur.x = px; cur.y = py }
      go()
    }
    const leave = () => { tgt.o = 0; go() }
    a.addEventListener("pointermove", move, { passive: true })
    a.addEventListener("pointerleave", leave)
    return () => { cancelAnimationFrame(raf); a.removeEventListener("pointermove", move); a.removeEventListener("pointerleave", leave); a.style.cursor = "" }
  }, [size])

  return (
    <div ref={area} className={className} style={{ position: "relative" }}>
      {children}
      <div
        ref={blob}
        aria-hidden="true"
        className="magnetic-cursor"
        style={{ position: "absolute", left: 0, top: 0, width: size, height: size, borderRadius: size / 2, opacity: 0, pointerEvents: "none", zIndex: 2,
          background: "var(--magnetic-cursor, rgba(120, 120, 255, .22))", boxShadow: "inset 0 0 0 1.5px var(--magnetic-cursor-edge, rgba(90, 90, 255, .55))", backdropFilter: "saturate(1.6)" }}
      />
    </div>
  )
}
