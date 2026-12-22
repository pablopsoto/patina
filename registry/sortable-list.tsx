"use client"

import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { useFlip } from "./use-flip"

export type SortableItem = { id: string; content: ReactNode; label: string }

type Props = {
  items: SortableItem[]
  /** Called with the new order of ids when an item is dropped. */
  onReorder?: (ids: string[]) => void
  className?: string
}

const CSS = `
/* Tailwind and shadcn mark dark mode with a class: light-dark() needs to hear about it too. */
:where(.dark) { color-scheme: dark; }
.sortable { position: relative; list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.sortable-item { position: relative; display: flex; align-items: center; gap: 12px; padding: 10px 12px 10px 6px; border-radius: 14px;
  background: var(--sortable-bg, light-dark(#fff, #1b222b)); box-shadow: 0 1px 2px light-dark(rgba(13,17,23,.08), rgba(0,0,0,.4)), inset 0 0 0 1px light-dark(rgba(13,17,23,.07), rgba(255,255,255,.07));
  transition: box-shadow .25s, scale .25s cubic-bezier(.3, 1.4, .5, 1), rotate .25s; }
/* The one being dragged lifts off the list: bigger, tilted a touch, with a deep shadow. */
.sortable-item[data-held=true] { z-index: 2; scale: 1.03; rotate: -1deg; box-shadow: 0 24px 40px -18px light-dark(rgba(13,17,23,.45), rgba(0,0,0,.8)), inset 0 0 0 1.5px var(--sortable-accent, #6d5dfc); }
.sortable-grip { all: unset; display: grid; place-items: center; width: 30px; height: 36px; border-radius: 8px; cursor: grab; touch-action: none; opacity: .45; flex: none; }
.sortable-grip:hover, .sortable-grip:focus-visible { opacity: 1; background: light-dark(rgba(13,17,23,.06), rgba(255,255,255,.08)); }
.sortable-grip:focus-visible { outline: 2px solid var(--sortable-accent, #6d5dfc); }
.sortable-item[data-held=true] .sortable-grip { cursor: grabbing; opacity: 1; }
.sortable-grip svg { width: 14px; height: 20px; fill: currentColor; }
@media (prefers-reduced-motion: reduce) { .sortable-item { transition: none; } .sortable-item[data-held=true] { rotate: none; scale: none; } }`

const Grip = () => (
  <svg viewBox="0 0 14 20" aria-hidden="true">{[3, 10, 17].flatMap((y) => [3, 11].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.8" />))}</svg>
)

/**
 * A list you reorder by dragging: the item you hold lifts off the page and follows the finger,
 * and the others slide out of its way as it passes. Works with a mouse, a finger, or the keyboard
 * (Space to pick up, arrows to move, Space to drop, Escape to cancel).
 */
export function SortableList({ items, onReorder, className }: Props) {
  const [order, setOrder] = useState(() => items.map((i) => i.id))
  const [held, setHeld] = useState<string | null>(null)
  const [said, setSaid] = useState("")
  const byId = new Map(items.map((i) => [i.id, i]))
  // Keep the order in step if items are added, removed or sorted from outside.
  const ids = items.map((i) => i.id).join()
  const seen = useRef(ids)
  if (seen.current !== ids) { seen.current = ids; const now = new Set(items.map((i) => i.id)); setOrder((o) => (o.length === now.size && o.every((id) => now.has(id)) ? items.map((i) => i.id) : [...o.filter((id) => now.has(id)), ...items.map((i) => i.id).filter((id) => !o.includes(id))])) }

  const list = useFlip<HTMLUListElement>([order.join()], { duration: 260 })
  // Pointer handlers run between renders, so they read the order from here, never from a stale closure.
  const orderRef = useRef(order)
  orderRef.current = order
  const drag = useRef<{ id: string; grab: number; y: number; start: string[] } | null>(null)

  // While dragging, the held item sits wherever the pointer is, whatever its place in the list.
  const place = () => {
    const d = drag.current, l = list.current
    const el = d && l?.querySelector<HTMLElement>(`[data-id="${d.id}"]`)
    if (d && el) el.style.transform = `translateY(${d.y - d.grab - el.offsetTop}px)`
  }
  useLayoutEffect(place)

  const down = (e: React.PointerEvent, id: string) => {
    const l = list.current, el = l?.querySelector<HTMLElement>(`[data-id="${id}"]`)
    if (!l || !el || e.button !== 0) return
    e.preventDefault()
    const y = e.clientY - l.getBoundingClientRect().top
    drag.current = { id, grab: y - el.offsetTop, y, start: order }
    setHeld(id)
    // Listen on the window: reordering moves the row in the page, which would drop a pointer capture.
    const end = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", end); removeEventListener("pointercancel", end); up() }
    addEventListener("pointermove", move)
    addEventListener("pointerup", end)
    addEventListener("pointercancel", end)
  }
  const move = (e: PointerEvent) => {
    const d = drag.current, l = list.current
    if (!d || !l) return
    d.y = e.clientY - l.getBoundingClientRect().top
    const el = l.querySelector<HTMLElement>(`[data-id="${d.id}"]`)!
    const centre = d.y - d.grab + el.offsetHeight / 2
    // Its new index: how many of the others have their middle above the held item's middle.
    const others = [...l.querySelectorAll<HTMLElement>("[data-id]")].filter((x) => x.dataset.id !== d.id)
    const index = others.filter((x) => x.offsetTop + x.offsetHeight / 2 < centre).length
    const now = orderRef.current
    const next = now.filter((x) => x !== d.id)
    next.splice(index, 0, d.id)
    if (next.join() !== now.join()) { orderRef.current = next; setOrder(next) }
    else place()
  }
  const up = () => {
    const d = drag.current, el = d && list.current?.querySelector<HTMLElement>(`[data-id="${d.id}"]`)
    drag.current = null
    if (el) {
      const from = el.style.transform
      el.style.transform = ""
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) el.animate([{ transform: from }, { transform: "none" }], { duration: 300, easing: "cubic-bezier(.3, 1.3, .5, 1)" })
    }
    setHeld(null)
    const now = orderRef.current
    if (d && d.start.join() !== now.join()) onReorder?.(now)
  }

  // Keyboard: Space picks up and drops, arrows move, Escape puts it back.
  const keyStart = useRef<string[] | null>(null)
  const key = (e: React.KeyboardEvent, id: string) => {
    const name = byId.get(id)?.label ?? id, i = order.indexOf(id)
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault()
      if (held === id) { setHeld(null); setSaid(`${name} dropped at position ${i + 1} of ${order.length}.`); if (keyStart.current?.join() !== order.join()) onReorder?.(order); keyStart.current = null }
      else { setHeld(id); keyStart.current = order; setSaid(`${name} picked up. Use the arrow keys to move it, Space to drop.`) }
    } else if (held === id && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault()
      const j = Math.max(0, Math.min(order.length - 1, i + (e.key === "ArrowUp" ? -1 : 1)))
      if (j === i) return
      const next = [...order]; next.splice(i, 1); next.splice(j, 0, id)
      setOrder(next); setSaid(`${name}, position ${j + 1} of ${order.length}.`)
      requestAnimationFrame(() => list.current?.querySelector<HTMLElement>(`[data-id="${id}"] .sortable-grip`)?.focus())
    } else if (held === id && e.key === "Escape") {
      if (keyStart.current) setOrder(keyStart.current)
      setHeld(null); setSaid(`${name} put back.`); keyStart.current = null
    }
  }

  return (
    <>
      <style href="patina-sortable-list" precedence="patina">{CSS}</style>
      <ul ref={list} className={`sortable ${className ?? ""}`}>
        {order.map((id) => {
          const it = byId.get(id)
          if (!it) return null
          const isHeld = held === id
          return (
            // The held item is left out of the slide animation, so it follows the pointer instead.
            <li key={id} data-id={id} data-flip={id} data-flip-hold={isHeld && drag.current ? "" : undefined} data-held={isHeld} className="sortable-item">
              <button
                type="button"
                className="sortable-grip"
                aria-label={`Move ${it.label}`}
                aria-pressed={isHeld}
                onPointerDown={(e) => down(e, id)}
                onKeyDown={(e) => key(e, id)}
              >
                <Grip />
              </button>
              <div style={{ minWidth: 0, flex: 1 }}>{it.content}</div>
            </li>
          )
        })}
      </ul>
      <p aria-live="assertive" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{said}</p>
    </>
  )
}
