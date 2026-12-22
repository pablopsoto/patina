"use client"

import { useEffect, useMemo, useRef, useState } from "react"

type Props = {
  value: number
  /** Any Intl.NumberFormat options: currency, percent, decimals… */
  format?: Intl.NumberFormatOptions
  locale?: string
  /** How long each digit takes to roll, in ms. */
  duration?: number
  /** Flash green when the number goes up and red when it goes down, for about a second. */
  flash?: boolean
  className?: string
}

const DIGITS = "0123456789"
const CSS = `@media (prefers-reduced-motion: reduce) { .ticker-roll { transition: none !important; } }`

/**
 * A number whose digits roll to their new value, like a scoreboard.
 * It flashes green as it rises and red as it falls. Screen readers get the plain number; the rolling columns are only for the eyes.
 */
export function NumberTicker({ value, format, locale, duration = 600, flash = true, className }: Props) {
  const prev = useRef(value)
  const [dir, setDir] = useState<"up" | "down" | null>(null)
  useEffect(() => {
    if (!flash || value === prev.current) { prev.current = value; return }
    setDir(value > prev.current ? "up" : "down")
    prev.current = value
    const t = setTimeout(() => setDir(null), 1100)
    return () => clearTimeout(t)
  }, [value, flash])
  const tone = dir === "up" ? "var(--ticker-up, #16a34a)" : dir === "down" ? "var(--ticker-down, #e5484d)" : undefined
  const text = useMemo(() => new Intl.NumberFormat(locale, format).format(value), [value, format, locale])
  // Count digit positions from the right, so units stay units when the number grows.
  const chars = [...text]
  let fromRight = chars.filter((c) => DIGITS.includes(c)).length

  return (
    <span className={className} data-dir={dir ?? undefined} style={{ position: "relative", display: "inline-flex", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", color: tone, transition: dir ? "color .15s" : "color .9s ease-out" }}>
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{text}</span>
      <style href="patina-number-ticker" precedence="patina">{CSS}</style>
      <span aria-hidden="true" style={{ display: "inline-flex" }}>
        {chars.map((c, i) => {
          if (!DIGITS.includes(c)) return <span key={`s${i}-${c}`}>{c}</span>
          const place = fromRight--
          return <Digit key={`d${place}`} digit={Number(c)} duration={duration} />
        })}
      </span>
    </span>
  )
}

function Digit({ digit, duration }: { digit: number; duration: number }) {
  return (
    <span style={{ display: "inline-block", height: "1lh", overflow: "hidden", position: "relative" }}>
      {/* The invisible digit gives the column its width. */}
      <span style={{ visibility: "hidden" }}>0</span>
      <span
        className="ticker-roll"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          display: "flex",
          flexDirection: "column",
          transform: `translateY(${-digit * 10}%)`,
          transition: `transform ${duration}ms cubic-bezier(.2, .8, .2, 1)`,
        }}
      >
        {[...DIGITS].map((d) => (
          <span key={d} style={{ height: "1lh" }}>{d}</span>
        ))}
      </span>
    </span>
  )
}
