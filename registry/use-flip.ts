"use client"

import { useLayoutEffect, useRef, useState } from "react"

type Rects = Map<string, DOMRect>

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * Slides children to their new place instead of letting them jump (the FLIP technique).
 * Give every child a `data-flip` attribute with a stable key, and put the returned ref on their parent.
 * New children fade in. Pass anything that changes the order or the size as `deps`.
 */
export function useFlip<T extends HTMLElement>(deps: readonly unknown[], { duration = 520, easing = "cubic-bezier(.2, .8, .2, 1)" } = {}) {
  const ref = useRef<T>(null)
  const last = useRef<Rects>(new Map())
  const first = useRef(true)
  const slides = useRef(new WeakMap<HTMLElement, Animation>())

  useLayoutEffect(() => {
    const box = ref.current
    if (!box) return
    const items = [...box.querySelectorAll<HTMLElement>(":scope > [data-flip]")]
    // How far a slide still running has each one from its place, so an interrupted item carries on from there.
    const mid = new Map<HTMLElement, [number, number]>()
    for (const el of items) {
      const a = slides.current.get(el)
      if (a?.playState !== "running") continue
      const m = new DOMMatrix(getComputedStyle(el).transform)
      mid.set(el, [m.m41, m.m42])
      a.cancel()
    }
    // Measured from the parent, so scrolling the page between two updates doesn't count as movement.
    const origin = box.getBoundingClientRect()
    const now: Rects = new Map(items.map((el) => { const r = el.getBoundingClientRect(); return [el.dataset.flip!, new DOMRect(r.left - origin.left, r.top - origin.top, r.width, r.height)] }))
    if (!first.current && !reducedMotion()) {
      for (const el of items) {
        // An item with data-flip-hold is being moved by hand (dragged): measure it, but leave it alone.
        if (el.hasAttribute("data-flip-hold")) continue
        const before = last.current.get(el.dataset.flip!)
        const after = now.get(el.dataset.flip!)!
        if (!before) {
          slides.current.set(el, el.animate([{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration: duration * 0.7, easing }))
          continue
        }
        const [mx, my] = mid.get(el) ?? [0, 0]
        const dx = before.left - after.left + mx
        const dy = before.top - after.top + my
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue
        slides.current.set(el, el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration, easing }))
      }
    }
    first.current = false
    last.current = now
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return ref
}

/**
 * Keeps removed items around for a moment, marked as leaving, so they can fade out before they go.
 * Each one stays next to the item that was before it.
 */
export function usePresence<T>(items: readonly T[], key: (item: T) => string, ms = 260) {
  const [gone, setGone] = useState<{ item: T; after: string | null }[]>([])
  const before = useRef<readonly T[]>(items)
  const keys = items.map(key).join("\u0000")

  useLayoutEffect(() => {
    const now = new Set(items.map(key))
    const old = before.current
    before.current = items
    const left = old.flatMap((item, i) => (now.has(key(item)) ? [] : [{ item, after: i ? key(old[i - 1]) : null }]))
    if (!left.length) return
    setGone((g) => [...g.filter((x) => !now.has(key(x.item))), ...left])
    // Not cleared when the list changes again: each batch must still go, however fast changes arrive.
    setTimeout(() => setGone((g) => g.filter((x) => !left.includes(x))), reducedMotion() ? 0 : ms)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keys])

  const shown = items.map((item) => ({ item, leaving: false }))
  for (const g of gone) {
    if (shown.some((s) => key(s.item) === key(g.item))) continue
    const at = g.after === null ? -1 : shown.findIndex((s) => key(s.item) === g.after)
    shown.splice(at + 1, 0, { item: g.item, leaving: true })
  }
  return shown
}
