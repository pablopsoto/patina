"use client"

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react"

type Toast = { id: number; title: ReactNode; text?: ReactNode; tone?: "default" | "success" | "error"; icon?: ReactNode }

// ---- A tiny store, so `toast()` can be called from anywhere, not only from components.
let toasts: Toast[] = []
let next = 1
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
export function toast(title: ReactNode, options: Omit<Toast, "id" | "title"> = {}) {
  toasts = [{ id: next++, title, ...options }, ...toasts].slice(0, 12)
  emit()
}
const dismiss = (id: number) => { toasts = toasts.filter((t) => t.id !== id); emit() }
const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l) }

const CSS = `
/* Tailwind and shadcn mark dark mode with a class: light-dark() needs to hear about it too. */
:where(.dark) { color-scheme: dark; }
.toaster { position: fixed; right: 20px; bottom: 20px; width: min(360px, calc(100% - 40px)); z-index: 50; list-style: none; margin: 0; padding: 0; }
.toaster.contained { position: absolute; }
.toaster[data-pos=center] { right: auto; left: 50%; translate: -50% 0; }
.toast { --tone: var(--toast-default, #6366f1); position: absolute; right: 0; bottom: 0; width: 100%; box-sizing: border-box; display: grid; grid-template-columns: auto 1fr; gap: 12px; align-items: start;
  text-align: left; padding: 14px 40px 16px 14px; border-radius: 16px; overflow: hidden; background: var(--toast-bg, light-dark(#fff, #1b222b)); color: var(--toast-fg, light-dark(#0d1117, #eef1f4));
  box-shadow: inset 0 2px 0 color-mix(in srgb, var(--tone) 70%, transparent), 0 0 0 1px light-dark(rgba(13,17,23,.06), rgba(255,255,255,.1)), 0 1px 2px rgba(13,17,23,.06), 0 16px 32px -12px rgba(13,17,23,.28);
  transition: transform .45s cubic-bezier(.2, .8, .2, 1), opacity .4s, filter .45s; touch-action: pan-y; cursor: grab; user-select: none; }
.toast[data-tone=success] { --tone: var(--toast-success, #16a34a); }
.toast[data-tone=error] { --tone: var(--toast-error, #e5484d); }
/* A badge in the tone's colour, with a soft halo of it behind the corner of the card. */
.toast::before { content: ""; position: absolute; left: -40px; top: -40px; width: 120px; height: 120px; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--tone) 16%, transparent), transparent); pointer-events: none; }
.toast-icon { position: relative; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 10px; background: var(--tone); color: #fff; box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 4px 10px -4px var(--tone); }
.toast-icon svg { width: 17px; height: 17px; }
.toast.enter .toast-icon { animation: toast-pop .5s .12s cubic-bezier(.3, 1.6, .5, 1) both; }
.toast-body { position: relative; min-width: 0; padding-top: 1px; }
.toast b { display: block; font-weight: 650; } .toast p { margin: 2px 0 0; font-size: .9em; opacity: .65; }
/* Time left, as a hairline that runs out. It stops while the stack is open. */
.toast-time { position: absolute; left: 0; bottom: 0; height: 2px; width: 100%; background: var(--tone); opacity: .55; transform-origin: left; animation: toast-time var(--life) linear forwards; }
.toaster[data-open=true] .toast-time { animation-play-state: paused; }
.toast-x { position: absolute; top: 10px; right: 10px; width: 24px; height: 24px; display: grid; place-items: center; border: 0; border-radius: 8px; background: none; color: inherit; opacity: 0; cursor: pointer; transition: opacity .2s, background .2s; }
.toast-x:hover { background: rgba(127,127,127,.15); }
.toast:hover .toast-x, .toast-x:focus-visible { opacity: .6; }
/* In the closed pile, the cards behind are shaded layers: their content hides so only their edges show. */
.toast[data-behind=true] { filter: brightness(var(--shade, .97)); }
.toast[data-behind=true] > :not(.toast-time) { opacity: 0; transition: opacity .2s; }
.toast > * { transition: opacity .3s .1s; }
.toast.enter { animation: toast-in .5s cubic-bezier(.2, .9, .2, 1.1); }
@keyframes toast-in { from { transform: translateY(110%) scale(.9); opacity: 0; } }
@keyframes toast-pop { from { transform: scale(.4) rotate(-20deg); opacity: 0; } }
@keyframes toast-time { to { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) { .toast { transition: opacity .2s; } .toast.enter, .toast.enter .toast-icon { animation: none; } }`

/**
 * Toasts that pile up as a neat stack and fan out into a list when you hover them.
 * Each one can be swiped away, and they wait while the pointer is over them.
 * Put <Toaster /> once in your app and call toast("Saved") anywhere.
 */
type Props = {
  /** How long each notice stays, in ms. Hovering the stack pauses every clock. */
  duration?: number
  /** How many notices show in the pile before older ones hide behind. */
  visible?: number
  /** Sit inside the nearest positioned parent instead of the window. */
  contained?: boolean
  /** Bottom right, or bottom centre. Call toast(title, { text, tone }) from anywhere to add one. */
  position?: "right" | "center"
}

export function Toaster({ duration = 4500, visible = 3, contained = false, position = "right" }: Props) {
  const list = useSyncExternalStore(subscribe, () => toasts, () => toasts)
  const [open, setOpen] = useState(false)
  const heights = useRef(new Map<number, number>())
  const [, remeasure] = useState(0)

  // Each toast has its own clock, so a new one never restarts the others. Opening the stack stops them all.
  const left = useRef(new Map<number, number>())
  useEffect(() => {
    if (open) return
    const from = performance.now()
    const timers = list.map((t) => {
      if (!left.current.has(t.id)) left.current.set(t.id, duration)
      return setTimeout(() => dismiss(t.id), left.current.get(t.id))
    })
    return () => {
      timers.forEach(clearTimeout)
      const spent = performance.now() - from
      for (const [id, ms] of left.current) {
        if (toasts.some((t) => t.id === id)) left.current.set(id, Math.max(0, ms - spent))
        else { left.current.delete(id); heights.current.delete(id) }
      }
    }
  }, [list, open, duration])

  useLayoutEffect(() => {
    let changed = false
    document.querySelectorAll<HTMLElement>("[data-toast]").forEach((el) => {
      const id = Number(el.dataset.toast), h = el.offsetHeight
      if (heights.current.get(id) !== h) { heights.current.set(id, h); changed = true }
    })
    if (changed) remeasure((n) => n + 1)
  }, [list])

  let offset = 0
  return (
    <>
      <style href="patina-toast-stack" precedence="patina">{CSS}</style>
      <ol className={`toaster${contained ? " contained" : ""}`} data-pos={position} data-open={open} aria-live="polite" onPointerEnter={() => setOpen(true)} onPointerLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
        {list.map((t, i) => {
          const y = open ? -offset : -i * 12
          offset += (heights.current.get(t.id) ?? 64) + 10
          const scale = open ? 1 : Math.max(0, 1 - i * 0.05)
          const hidden = i >= visible
          return (
            <Item key={t.id} t={t} life={duration} behind={!open && i > 0} style={{ transform: `translateY(${y}px) scale(${scale})`, opacity: hidden ? 0 : 1, zIndex: 100 - i, pointerEvents: hidden ? "none" : undefined, transformOrigin: "50% 100%" }} />
          )
        })}
      </ol>
    </>
  )
}

const ICONS = {
  default: <path d="M12 16V8M12 16l-3.5-3.5M12 16l3.5-3.5M6 19h12" />,
  success: <path d="M5.5 12.5l4 4 9-9" />,
  error: <path d="M12 5v8.5M12 18.5h.01" />,
}

function Item({ t, style, life, behind }: { t: Toast; style: CSSProperties; life: number; behind: boolean }) {
  const el = useRef<HTMLLIElement>(null)
  const start = useRef<number | null>(null)
  const [dx, setDx] = useState(0)
  const [born] = useState(true)
  return (
    <li
      ref={el}
      data-toast={t.id}
      data-tone={t.tone ?? "default"}
      data-behind={behind}
      className={`toast${born ? " enter" : ""}`}
      style={{ ...style, ["--life" as string]: `${life}ms`, transform: `${style.transform} translateX(${dx}px)`, opacity: dx ? Math.max(0, 1 - Math.abs(dx) / 220) : style.opacity, transition: start.current === null ? undefined : "none" }}
      onPointerDown={(e) => { start.current = e.clientX; el.current?.setPointerCapture(e.pointerId) }}
      onPointerMove={(e) => { if (start.current !== null) setDx(e.clientX - start.current) }}
      onPointerUp={() => { start.current = null; if (Math.abs(dx) > 90) dismiss(t.id); else setDx(0) }}
      onPointerCancel={() => { start.current = null; setDx(0) }}
      onAnimationEnd={(e) => e.currentTarget.classList.remove("enter")}
    >
      <span className="toast-icon" aria-hidden="true">
        {t.icon ?? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">{ICONS[t.tone ?? "default"]}</svg>}
      </span>
      <span className="toast-body">
        <b>{t.title}</b>
        {t.text && <p>{t.text}</p>}
      </span>
      <button type="button" className="toast-x" aria-label="Dismiss" onPointerDown={(e) => e.stopPropagation()} onClick={() => dismiss(t.id)}>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      <span className="toast-time" key={life} aria-hidden="true" />
    </li>
  )
}
