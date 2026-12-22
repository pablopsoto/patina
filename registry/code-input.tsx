"use client"

import { useRef, useState } from "react"

type Props = {
  /** Number of digits. */
  length?: number
  /** Called when every box is filled. Resolve true if the code is right, false to shake and clear. */
  onComplete: (code: string) => Promise<boolean> | boolean
  /** Accessible name of the field. */
  label?: string
  /** Shown under the boxes once the code is right. */
  doneLabel?: string
  className?: string
}

type State = "idle" | "checking" | "right" | "wrong"

const SPRING = "cubic-bezier(.3, 1.5, .5, 1)"
const CSS = `
/* Tailwind and shadcn mark dark mode with a class: light-dark() needs to hear about it too. */
:where(.dark) { color-scheme: dark; }
.code { --ok: var(--code-ok, #22c55e); --bad: var(--code-bad, #e5484d); --accent: var(--code-accent, #6d5dfc); position: relative; display: inline-flex; gap: 10px; }
/* One real input lies over the boxes: it takes typing, pasting and the phone's one-time-code suggestion. */
.code input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; border: 0; font-size: 16px; letter-spacing: 3em; caret-color: transparent; cursor: text; }
.code-box { position: relative; display: grid; place-items: center; width: 52px; height: 64px; border-radius: 14px; font: 650 28px/1 ui-monospace, "JetBrains Mono", monospace;
  background: var(--code-bg, light-dark(#fff, #1b222b)); box-shadow: inset 0 0 0 1.5px light-dark(rgba(13,17,23,.14), rgba(255,255,255,.14)); transition: box-shadow .3s, background .3s, color .3s, border-radius .45s, transform .3s ${SPRING}; }
.code-box[data-here=true] { box-shadow: inset 0 0 0 2px var(--accent), 0 0 0 4px color-mix(in srgb, var(--accent) 18%, transparent); }
/* The blinking caret in the empty box you're on. */
.code-box[data-here=true]:empty::after { content: ""; width: 2px; height: 28px; border-radius: 2px; background: var(--accent); animation: code-blink 1s steps(2) infinite; }
@keyframes code-blink { 50% { opacity: 0; } }
/* A digit drops into its box. */
.code-box > span { display: block; animation: code-drop .35s ${SPRING}; }
@keyframes code-drop { from { transform: translateY(-60%) scale(.6); opacity: 0; filter: blur(4px); } }
/* Checking: a wave runs along the boxes. */
.code[data-state=checking] .code-box { animation: code-wave .9s ease-in-out infinite; animation-delay: calc(var(--i) * 90ms); }
@keyframes code-wave { 30% { transform: translateY(-6px); } 60% { transform: none; } }
/* Right: the boxes pop green one after another, glow, close ranks into one bar, and a band of light runs across. */
.code[data-state=right] { gap: 3px; transition: gap .45s calc(var(--n) * 60ms + .2s) cubic-bezier(.3, 1.3, .5, 1); }
.code[data-state=right] .code-box { background: var(--ok); color: #fff; text-shadow: 0 1px 0 rgba(0,0,0,.15);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.45), inset 0 -10px 18px -10px rgba(0,0,0,.18), 0 10px 28px -8px color-mix(in srgb, var(--ok) 80%, transparent), 0 0 0 4px color-mix(in srgb, var(--ok) 22%, transparent);
  transition-delay: calc(var(--i) * 60ms); animation: code-pop .5s calc(var(--i) * 60ms) cubic-bezier(.3, 1.6, .5, 1) both; }
.code[data-state=right] .code-box { border-radius: 6px; }
.code[data-state=right] .code-box:first-of-type { border-radius: 14px 6px 6px 14px; }
.code[data-state=right] .code-box:last-of-type { border-radius: 6px 14px 14px 6px; }
.code-shine { position: absolute; z-index: 1; inset: 0; border-radius: 14px; pointer-events: none; overflow: hidden; opacity: 0; }
.code[data-state=right] .code-shine { opacity: 1; }
.code-shine::after { content: ""; position: absolute; top: 0; bottom: 0; width: 40%; left: -40%; background: linear-gradient(100deg, transparent, rgba(255,255,255,.75), transparent); }
.code[data-state=right] .code-shine::after { animation: code-shine .7s calc(var(--n) * 60ms + .45s) ease-in-out forwards; }
.code-ok { position: absolute; left: 50%; top: calc(100% + 14px); translate: -50% 0; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; font: 650 14px/1 system-ui, sans-serif; color: var(--ok); opacity: 0; transform: translateY(-6px); pointer-events: none; }
.code-ok svg { width: 18px; height: 18px; }
.code-ok path { stroke-dasharray: 20; stroke-dashoffset: 20; }
.code[data-state=right] .code-ok { opacity: 1; transform: none; transition: opacity .3s calc(var(--n) * 60ms + .5s), transform .4s calc(var(--n) * 60ms + .5s) cubic-bezier(.3, 1.5, .5, 1); }
.code[data-state=right] .code-ok path { animation: code-tick .4s calc(var(--n) * 60ms + .7s) ease-out forwards; }
@keyframes code-pop { 0% { transform: scale(1); } 45% { transform: scale(1.14) translateY(-4px); } 100% { transform: scale(1); } }
@keyframes code-shine { to { left: 110%; } }
@keyframes code-tick { to { stroke-dashoffset: 0; } }
/* Wrong: red edges, a shake, and the digits fall out. */
.code[data-state=wrong] { animation: code-shake .45s cubic-bezier(.36,.07,.19,.97); }
.code[data-state=wrong] .code-box { box-shadow: inset 0 0 0 2px var(--bad); }
.code[data-state=wrong] .code-box > span { animation: code-fall .5s ease-in forwards; animation-delay: calc(var(--i) * 40ms + .25s); }
@keyframes code-shake { 20%, 60% { transform: translateX(-8px); } 40%, 80% { transform: translateX(8px); } }
@keyframes code-fall { to { transform: translateY(80%) rotate(calc(var(--i) * 9deg - 20deg)); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .code *, .code { animation: none !important; transition: none !important; } }
@media (max-width: 420px) { .code-box { width: 42px; height: 54px; font-size: 24px; } .code { gap: 6px; } }`

/**
 * A verification code field: digits drop into their boxes, a wave runs along them while the code
 * is checked, and they turn green one by one when it's right, or shake and fall out when it's wrong.
 * Paste and the phone's code suggestion fill every box at once.
 */
export function CodeInput({ length = 6, onComplete, label = "Verification code", doneLabel = "Verified", className }: Props) {
  const [value, setValue] = useState("")
  const [state, setState] = useState<State>("idle")
  const [focused, setFocused] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const change = async (raw: string) => {
    if (state === "checking" || state === "right") return
    const v = raw.replace(/\D/g, "").slice(0, length)
    setValue(v)
    if (state === "wrong") setState("idle")
    if (v.length === length) {
      setState("checking")
      // A check that throws (no network, say) counts as wrong, so the field never stays stuck.
      let ok = false
      try { ok = await onComplete(v) } catch { /* shown as wrong */ }
      setState(ok ? "right" : "wrong")
      if (!ok) setTimeout(() => { setValue(""); setState("idle"); input.current?.focus() }, 900)
    }
  }

  return (
    <>
      <style href="patina-code-input" precedence="patina">{CSS}</style>
      <div className={`code ${className ?? ""}`} data-state={state} role="group" aria-label={label} style={{ ["--n" as string]: length }}>
        <span className="code-shine" aria-hidden="true" />
        {Array.from({ length }, (_, i) => (
          <div key={i} className="code-box" data-here={focused && state === "idle" && i === Math.min(value.length, length - 1)} style={{ ["--i" as string]: i }} aria-hidden="true">
            {value[i] && <span key={`${i}-${value[i]}`}>{value[i]}</span>}
          </div>
        ))}
        <input
          ref={input}
          value={value}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label={label}
          aria-invalid={state === "wrong"}
          maxLength={length}
          readOnly={state === "checking" || state === "right"}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => change(e.target.value)}
        />
        <span className="code-ok" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{doneLabel}</span>
        <span aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>
          {state === "checking" ? "Checking the code" : state === "right" ? "Code accepted" : state === "wrong" ? "That code is wrong. Try again." : ""}
        </span>
      </div>
    </>
  )
}
