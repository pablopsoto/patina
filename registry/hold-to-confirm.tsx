"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

type Props = {
  onConfirm: () => void
  children: ReactNode
  /** Read to screen readers once it has been confirmed. */
  done?: string
  /** Read to screen readers after a first press, since they can't hold. */
  again?: string
  /** How long to hold, in ms. */
  duration?: number
  className?: string
}

const CSS = `
.hold { position: relative; isolation: isolate; display: inline-grid; place-items: center; overflow: hidden; user-select: none; -webkit-user-select: none; touch-action: none; transition: transform .25s cubic-bezier(.3, 1.5, .5, 1); }
.hold[data-holding=true] { transform: scale(.97); animation: hold-tremble .09s linear infinite; animation-delay: calc(var(--d) * .55); }
/* The fill sweeps in with a soft, glowing leading edge. */
.hold-fill { position: absolute; inset: 0; z-index: -1; background: var(--hold-fill, rgba(0,0,0,.28)); transform-origin: left; transform: scaleX(0); transition: transform .4s cubic-bezier(.4, 0, .2, 1); }
.hold-fill::after { content: ""; position: absolute; right: 0; top: 0; bottom: 0; width: 18px; background: linear-gradient(90deg, transparent, rgba(255,255,255,.5)); }
.hold[data-holding=true] .hold-fill { transform: scaleX(1); transition: transform var(--d) linear; }
.hold[data-done=true] .hold-fill { transform: scaleX(1); transition: none; }
.hold[data-done=true] .hold-fill::after { opacity: 0; }
/* Both faces sit in the same cell, so the width never changes. */
.hold > .hold-face { grid-area: 1 / 1; display: inline-flex; align-items: center; gap: .5em; transition: opacity .2s, transform .35s cubic-bezier(.3, 1.3, .5, 1); }
.hold[data-done=true] .hold-label { opacity: 0; transform: translateY(-60%); }
.hold > .hold-bin { opacity: 0; transform: translateY(60%) scale(.6); }
.hold[data-done=true] > .hold-bin { opacity: 1; transform: none; }
.hold-bin svg { width: 1.3em; height: 1.3em; overflow: visible; translate: 0 .08em; }
.hold[data-done=true] .hold-lid { animation: hold-lid 1.3s .1s both; }
.hold[data-done=true] .hold-sheet { animation: hold-drop 1.3s .1s both; }
.hold[data-done=true] .hold-can { animation: hold-gulp 1.3s .1s both; }
@keyframes hold-tremble { 25% { translate: -1px 0; } 75% { translate: 1px 0; } }
@keyframes hold-lid { 0% { transform: none; } 20%, 55% { transform: translate(0, -1.5px) rotate(-24deg); } 70% { transform: rotate(4deg); } 80%, 100% { transform: none; } }
@keyframes hold-drop { 0%, 15% { transform: translateY(-9px) rotate(-12deg); opacity: 0; } 25% { opacity: 1; } 55% { transform: translateY(6px) rotate(8deg); opacity: 1; } 60%, 100% { transform: translateY(8px); opacity: 0; } }
@keyframes hold-gulp { 0%, 62% { transform: none; } 70% { transform: scale(1.08, .92); } 80% { transform: scale(.96, 1.05) rotate(-4deg); } 90% { transform: rotate(3deg); } 100% { transform: none; } }
@media (prefers-reduced-motion: reduce) { .hold, .hold * { animation: none !important; } .hold-fill { transition: none !important; } }`

/** A bin whose lid opens, swallows a sheet of paper, and shuts with a little gulp. */
const Bin = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path className="hold-sheet" d="M10 2.5h4v5h-4z" fill="currentColor" stroke="none" style={{ transformOrigin: "12px 5px" }} />
    <g className="hold-lid" style={{ transformOrigin: "4px 7px" }}><path d="M3.5 7h17" /><path d="M9.5 7V5h5v2" /></g>
    <g className="hold-can" style={{ transformOrigin: "12px 21px" }}><path d="M5.5 9.5l1 10.5a1.5 1.5 0 0 0 1.5 1.4h8a1.5 1.5 0 0 0 1.5-1.4l1-10.5" /><path d="M10 12.5v5.5M14 12.5v5.5" /></g>
  </svg>
)

/**
 * For actions that can't be undone: hold the button and a fill sweeps across it, trembling as it nears the end.
 * Let go early and it drains back. When it completes, the label turns into a bin that swallows the item.
 * Works with the mouse, touch, and holding Space or Enter.
 */
export function HoldToConfirm({ onConfirm, children, done = "Deleted", again = "Press again to confirm", duration = 1400, className }: Props) {
  const [holding, setHolding] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const back = useRef<ReturnType<typeof setTimeout>>(undefined)

  const start = () => {
    if (confirmed || holding) return
    setHolding(true)
    timer.current = setTimeout(() => {
      setHolding(false); setConfirmed(true); onConfirm()
      back.current = setTimeout(() => setConfirmed(false), 2000)
    }, duration)
  }
  const stop = () => { clearTimeout(timer.current); setHolding(false) }
  // Screen readers can only click, not hold: for them, two presses confirm.
  const [asked, setAsked] = useState(false)
  const tap = () => {
    if (confirmed) return
    if (!asked) { setAsked(true); return }
    setAsked(false); setConfirmed(true); onConfirm()
    back.current = setTimeout(() => setConfirmed(false), 2000)
  }
  useEffect(() => () => { clearTimeout(timer.current); clearTimeout(back.current) }, [])

  return (
    <>
      <style href="patina-hold-to-confirm" precedence="patina">{CSS}</style>
      <button
        type="button"
        className={`hold ${className ?? ""}`}
        data-holding={holding}
        data-done={confirmed}
        style={{ ["--d" as string]: `${duration}ms` }}
        onPointerDown={(e) => { if (e.button === 0) start() }}
        onClick={(e) => { if (e.detail === 0) tap() }}
        onBlur={() => { stop(); setAsked(false) }}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start() } }}
        onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); stop() } }}
        onContextMenu={(e) => e.preventDefault()}
        aria-label={typeof children === "string" ? `${children}. Hold to confirm` : undefined}
      >
        <span className="hold-fill" aria-hidden="true" />
        <span className="hold-face hold-label">{children}</span>
        <span className="hold-face hold-bin" aria-hidden="true"><Bin /></span>
        <span aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{confirmed ? done : asked ? again : ""}</span>
      </button>
    </>
  )
}
