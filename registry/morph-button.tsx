"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

type State = "idle" | "loading" | "done" | "error"

type Props = {
  /** What the button does. While the promise runs it shows the loading state; if it rejects, the error one. */
  onAction: () => Promise<unknown>
  children: ReactNode
  loading?: ReactNode
  done?: ReactNode
  error?: ReactNode
  /** How long the result stays before the button goes back to normal, in ms. */
  hold?: number
  className?: string
}

const CSS = `
.mb { position: relative; isolation: isolate; display: inline-grid; place-items: center; white-space: nowrap; overflow: visible; transition: transform .25s cubic-bezier(.3, 1.5, .5, 1); }
.mb:active:not([aria-disabled=true]) { transform: scale(.96); }
.mb[aria-disabled=true] { cursor: default; }
/* Every label sits in the same cell, so the button is always as wide as the longest one and nothing around it moves. */
.mb > .mb-label { grid-area: 1 / 1; display: inline-flex; align-items: center; gap: .6em; opacity: 0; transform: translateY(60%); filter: blur(3px); transition: opacity .28s ease, transform .38s cubic-bezier(.3, 1.2, .5, 1), filter .28s ease; }
.mb > .mb-label[data-was=true] { transform: translateY(-60%); }
.mb > .mb-label[data-on=true] { opacity: 1; transform: none; filter: none; }
/* Icons are sized to the capitals and sit on the same middle as the text. */
.mb svg { width: 1em; height: 1em; flex: none; }
.mb-spin { animation: mb-spin .7s linear infinite; }
.mb-label[data-on=true] .mb-tick { stroke-dasharray: 20; stroke-dashoffset: 20; animation: mb-draw .45s .15s cubic-bezier(.6, 0, .4, 1) forwards; }
/* Behind the label: a sheen while it works, and a wash of colour that grows from the middle with the result. */
.mb-skin { position: absolute; inset: 0; z-index: -1; border-radius: inherit; overflow: hidden; pointer-events: none; }
.mb-skin::before { content: ""; position: absolute; inset: 0; background: linear-gradient(100deg, transparent 30%, rgba(255,255,255,.35) 50%, transparent 70%); transform: translateX(-100%); }
.mb[data-state=loading] .mb-skin::before { animation: mb-sheen 1.1s ease-in-out infinite; }
.mb-skin::after { content: ""; position: absolute; left: 50%; top: 50%; width: 260%; aspect-ratio: 1; border-radius: 50%; translate: -50% -50%; scale: 0; opacity: 0; background: var(--mb-tone); transition: scale .55s cubic-bezier(.3, .9, .3, 1), opacity .2s; }
.mb[data-state=done] .mb-skin::after, .mb[data-state=error] .mb-skin::after { scale: 1; opacity: 1; }
/* Going back to normal, the colour fades out at the same pace as the label, instead of shrinking after it. */
.mb[data-state=idle] .mb-skin::after { transition: opacity .28s ease, scale 0s .3s; }
.mb[data-state=done] { --mb-tone: var(--mb-done, #12a150); color: #fff; }
.mb { transition: transform .25s cubic-bezier(.3, 1.5, .5, 1), color .28s ease; }
.mb[data-state=error] { --mb-tone: var(--mb-error, #e5484d); color: #fff; animation: mb-shake .45s; }
.mb-spark { position: absolute; left: 50%; top: 50%; width: 6px; height: 6px; margin: -3px; border-radius: 50%; background: var(--mb-done, #12a150); pointer-events: none; animation: mb-spark .7s cubic-bezier(.2, .8, .3, 1) forwards; }
@keyframes mb-spin { to { transform: rotate(1turn); } }
@keyframes mb-draw { to { stroke-dashoffset: 0; } }
@keyframes mb-sheen { to { transform: translateX(100%); } }
@keyframes mb-shake { 20% { translate: -5px 0; } 40% { translate: 5px 0; } 60% { translate: -3px 0; } 80% { translate: 2px 0; } }
@keyframes mb-spark { 0% { transform: translate(0, 0) scale(1); opacity: 1; } 100% { transform: translate(var(--x), var(--y)) scale(0); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .mb, .mb *, .mb *::before, .mb *::after { animation: none !important; transition: opacity .2s !important; } .mb > .mb-label { transform: none; filter: none; } .mb-tick { stroke-dashoffset: 0 !important; } .mb-spark { display: none; } }`

const Spinner = () => (
  <svg className="mb-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9" /></svg>
)
const Tick = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path className="mb-tick" d="M5 12.5l4.5 4.5L19 7.5" /></svg>
)
const Cross = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M12 7v6M12 17h.01" /></svg>
)

/**
 * A button that shows its own progress without changing size: the label rolls into a spinner with a sheen,
 * then into a drawn tick on a wash of green with a burst of sparks, or a red wash and a shake on failure.
 */
export function MorphButton({ onAction, children, loading = "Saving", done = "Saved", error = "Try again", hold = 1800, className }: Props) {
  const [state, setState] = useState<State>("idle")
  const [prev, setPrev] = useState<State>("idle")
  const [burst, setBurst] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const go = (next: State) => setState((s) => { setPrev(s); return next })
  const run = async () => {
    if (state === "loading" || state === "done") return
    clearTimeout(timer.current)
    go("loading")
    try { await onAction(); go("done"); setBurst((b) => b + 1) } catch { go("error") }
    timer.current = setTimeout(() => go("idle"), hold)
  }

  const labels: [State, ReactNode][] = [
    ["idle", children],
    ["loading", <><Spinner />{loading}</>],
    ["done", <><Tick />{done}</>],
    ["error", <><Cross />{error}</>],
  ]
  return (
    <>
      <style href="patina-morph-button" precedence="patina">{CSS}</style>
      <button type="button" className={`mb ${className ?? ""}`} data-state={state} onClick={run} aria-disabled={state === "loading"} aria-live="polite">
        <span className="mb-skin" aria-hidden="true" />
        {labels.map(([s, node]) => (
          <span key={s} className="mb-label" data-on={state === s} data-was={prev === s && state !== s} aria-hidden={state !== s}>{node}</span>
        ))}
        {state === "done" && Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2 + burst
          const r = 46 + (i % 3) * 14
          return <span key={`${burst}-${i}`} className="mb-spark" style={{ ["--x" as string]: `${Math.cos(a) * r * 1.6}px`, ["--y" as string]: `${Math.sin(a) * r * 0.8}px`, animationDelay: `${(i % 4) * 25}ms` }} />
        })}
      </button>
    </>
  )
}
