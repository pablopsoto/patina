"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"

const ORDER = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-"

const CSS = `
.flap-board { display: inline-flex; gap: .12em; font-variant-numeric: tabular-nums; perspective: 600px; }
.flap { position: relative; width: .9em; height: 1.3em; line-height: 1.3em; text-align: center; color: var(--flap-fg, #f5f1e6); background: var(--flap-bg, #1b1d22); border-radius: .1em; box-shadow: inset 0 -.04em 0 rgba(0,0,0,.4); overflow: hidden; }
.flap::after { content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: rgba(0,0,0,.55); }
.flap > b { position: absolute; inset: 0; font-weight: inherit; }
.flap .flap-top { clip-path: inset(0 0 50% 0); }
.flap .flap-bottom { clip-path: inset(50% 0 0 0); }
.flap .flap-fall { clip-path: inset(0 0 50% 0); background: inherit; transform-origin: 50% 50%; animation: flap-fall var(--t) ease-in forwards; backface-visibility: hidden; }
@keyframes flap-fall { to { transform: rotateX(-90deg); filter: brightness(.6); } }`

/**
 * An airport departures board: each cell flips through the alphabet, one card at a time,
 * until it reaches its letter. Cells start at different moments, so the board ripples.
 */
type Props = {
  /** What the board shows. Change it and every letter flips through the alphabet to its new one. */
  text: string
  /** Number of tiles. Longer text is cut, shorter is padded with blanks. Defaults to the text's length. */
  length?: number
  /** Time per flip, in ms. */
  speed?: number
  className?: string
}

export function SplitFlap({ text, length, speed = 55, className }: Props) {
  const target = text.toUpperCase().padEnd(length ?? text.length, " ").slice(0, length ?? text.length)
  return (
    <>
      <style href="patina-split-flap" precedence="patina">{CSS}</style>
      <span className={`flap-board ${className ?? ""}`} role="img" aria-label={text}>
        {[...target].map((c, i) => <Cell key={i} to={c} speed={speed} delay={i * 35} />)}
      </span>
    </>
  )
}

function Cell({ to, speed, delay }: { to: string; speed: number; delay: number }) {
  const [now, setNow] = useState(" ")
  const [prev, setPrev] = useState(" ")
  const [flip, setFlip] = useState(0)
  const cur = useRef(" ")

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { cur.current = to; setNow(to); setPrev(to); return }
    let t: ReturnType<typeof setTimeout>
    const step = () => {
      if (cur.current === to) return
      const i = ORDER.indexOf(cur.current)
      const next = ORDER.includes(to) ? ORDER[(i + 1) % ORDER.length] : to
      setPrev(cur.current); cur.current = next; setNow(next); setFlip((f) => f + 1)
      t = setTimeout(step, speed)
    }
    t = setTimeout(step, delay)
    return () => clearTimeout(t)
  }, [to, speed, delay])

  return (
    <span className="flap" aria-hidden="true">
      <b className="flap-top">{now}</b>
      <b className="flap-bottom">{now}</b>
      {flip > 0 && <b key={flip} className="flap-fall" style={{ "--t": `${speed}ms` } as CSSProperties}>{prev}</b>}
    </span>
  )
}
