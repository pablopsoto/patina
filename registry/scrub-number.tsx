"use client"

import { useRef, useState } from "react"

type Props = {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** Shown after the number, like "px" or "%". */
  unit?: string
  className?: string
}

const CSS = `
.scrub { position: relative; display: inline-flex; align-items: stretch; border-radius: 10px; background: var(--scrub-bg, rgba(127,127,127,.1)); font-variant-numeric: tabular-nums; overflow: hidden; transition: box-shadow .2s; }
/* The handle: arrows that nudge sideways until it has been used once, saying "drag me". */
.scrub-label { display: flex; align-items: center; gap: .45em; padding: 0 .7em 0 .55em; cursor: ew-resize; user-select: none; -webkit-user-select: none; touch-action: none; transition: background .15s, color .15s; }
.scrub-label:hover, .scrub[data-dragging=true] .scrub-label { background: var(--scrub-accent, #3b6cff); color: #fff; }
.scrub-grip { display: inline-flex; width: 1.15em; height: 1.15em; border-radius: 50%; place-items: center; justify-content: center; background: var(--scrub-accent, #3b6cff); color: #fff; flex: none; }
.scrub-label:hover .scrub-grip, .scrub[data-dragging=true] .scrub-grip { background: #fff; color: var(--scrub-accent, #3b6cff); }
.scrub-grip svg { width: .8em; height: .8em; }
.scrub[data-used=false] .scrub-grip svg { animation: scrub-nudge 1.6s ease-in-out infinite; }
.scrub input { width: 4.5em; border: 0; background: none; padding: .5em .6em .6em .2em; font: inherit; color: inherit; text-align: right; outline: none; }
.scrub:focus-within { box-shadow: 0 0 0 2px var(--scrub-accent, #3b6cff); }
.scrub-unit { display: flex; align-items: center; padding-right: .7em; opacity: .5; }
/* A ruler along the bottom that slides with the value, like turning a dial. */
.scrub-ruler { position: absolute; left: 0; right: 0; bottom: 0; height: 5px; pointer-events: none; opacity: .35; transition: opacity .2s;
  background: linear-gradient(90deg, currentColor 1px, transparent 1px) 0 100% / 6px 3px repeat-x, linear-gradient(90deg, currentColor 1px, transparent 1px) 0 100% / 30px 5px repeat-x; }
.scrub:hover .scrub-ruler, .scrub[data-dragging=true] .scrub-ruler { opacity: .8; }
.scrub[data-dragging=true], .scrub[data-dragging=true] * { cursor: ew-resize !important; }
@keyframes scrub-nudge { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-2.5px); } 75% { transform: translateX(2.5px); } }
@media (prefers-reduced-motion: reduce) { .scrub-grip svg { animation: none !important; } }`

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/**
 * A number field you can drag, like in Figma: drag the label left or right to change the value,
 * hold Shift to go ten times faster and Alt to go ten times finer, or click the number and type.
 */
export function ScrubNumber({ label, value, onChange, min = -Infinity, max = Infinity, step = 1, unit, className }: Props) {
  const [dragging, setDragging] = useState(false)
  const [used, setUsed] = useState(false)
  const [text, setText] = useState<string | null>(null)
  const from = useRef({ x: 0, v: 0 })
  const decimals = (String(step).split(".")[1] ?? "").length
  const round = (v: number) => Number(clamp(Math.round(v / step) * step, min, max).toFixed(decimals))

  return (
    <>
      <style href="patina-scrub-number" precedence="patina">{CSS}</style>
      <div role="group" aria-label={label} className={`scrub ${className ?? ""}`} data-dragging={dragging} data-used={used}>
        <span
          className="scrub-label"
          onPointerDown={(e) => { e.preventDefault(); getSelection()?.removeAllRanges(); from.current = { x: e.clientX, v: value }; setDragging(true); setUsed(true); e.currentTarget.setPointerCapture(e.pointerId) }}
          onPointerMove={(e) => {
            if (!dragging) return
            const speed = e.shiftKey ? 10 : e.altKey ? 0.1 : 1
            onChange(round(from.current.v + ((e.clientX - from.current.x) / 3) * step * speed))
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          title="Drag sideways to change"
        >
          <span className="scrub-grip" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5" /></svg>
          </span>
          {label}
        </span>
        <input
          aria-label={label}
          inputMode="decimal"
          value={text ?? value.toFixed(decimals)}
          onFocus={(e) => { setText(e.target.value); e.target.select() }}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => { const n = Number(text); if (text !== null && Number.isFinite(n)) onChange(round(n)); setText(null) }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur()
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault()
              const n = round(value + (e.key === "ArrowUp" ? 1 : -1) * step * (e.shiftKey ? 10 : 1))
              onChange(n); setText(String(n))
            }
          }}
        />
        {unit && <span className="scrub-unit">{unit}</span>}
        <span className="scrub-ruler" aria-hidden="true" style={{ backgroundPositionX: `${(value / step) * 2}px, ${(value / step) * 2}px` }} />
      </div>
    </>
  )
}
