"use client"

import { useRef, type ReactNode } from "react"
import { NumberTicker } from "./number-ticker"
import { useFlip } from "./use-flip"

export type Bar = { id: string; label: ReactNode; value: number; color?: string }

type Props = {
  bars: Bar[]
  /** How many bars to show, biggest first. */
  limit?: number
  /** The value of a full-width bar. Defaults to the biggest one shown. */
  max?: number
  format?: Intl.NumberFormatOptions
  /** Height of each bar, in px. */
  size?: number
  className?: string
}

const CSS = `@media (prefers-reduced-motion: reduce) { .bar-race-bar { transition: none !important; } }`
const PALETTE = ["#3b6cff", "#ff7a45", "#13b38b", "#b05cff", "#ffbf1f", "#ff4d8d", "#27b0e6", "#f2542d", "#6d5dfc", "#0ea5a4"]

/**
 * A horizontal bar chart that keeps up with live data: bars grow and shrink smoothly
 * and overtake each other instead of being redrawn in a new order.
 */
export function BarRace({ bars, limit = 8, max, format, size = 30, className }: Props) {
  const sorted = [...bars].sort((a, b) => b.value - a.value).slice(0, limit)
  const top = max ?? Math.max(...sorted.map((b) => b.value), 1)
  const list = useFlip<HTMLOListElement>([sorted.map((b) => b.id).join()], { duration: 650 })
  // Each bar keeps the colour it was first given, and no two bars share one until the palette runs out.
  const colours = useRef(new Map<string, string>()).current
  const colour = (b: Bar) => {
    if (b.color) return b.color
    if (!colours.has(b.id)) colours.set(b.id, PALETTE[colours.size % PALETTE.length])
    return colours.get(b.id)!
  }

  return (
    <>
    <style href="patina-bar-race" precedence="patina">{CSS}</style>
    <ol ref={list} className={className} style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 6 }}>
      {sorted.map((b) => (
        <li key={b.id} data-flip={b.id} style={{ display: "grid", gridTemplateColumns: "minmax(5em, 9em) 1fr", alignItems: "center", gap: "0.75em" }}>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: 500 }}>{b.label}</span>
          <span style={{ display: "flex", alignItems: "center", gap: "0.6em", minWidth: 0 }}>
            <span
              className="bar-race-bar"
              style={{
                height: size,
                // The number sits after the bar, so bars share what's left of the row: the biggest gets all of it.
                width: `calc((100% - 5.5em) * ${Math.max(0.005, Math.min(1, b.value / top))})`,
                flex: "none",
                borderRadius: 999,
                // A soft gradient and a highlight along the top, so the bars read as solid things.
                background: `linear-gradient(90deg, ${colour(b)}, color-mix(in srgb, ${colour(b)} 65%, white))`,
                boxShadow: "inset 0 2px 0 rgba(255,255,255,.35), inset 0 -2px 0 rgba(0,0,0,.08)",
                transition: "width .65s cubic-bezier(.2, .8, .2, 1)",
              }}
            />
            <NumberTicker value={b.value} format={format} />
          </span>
        </li>
      ))}
    </ol>
    </>
  )
}

