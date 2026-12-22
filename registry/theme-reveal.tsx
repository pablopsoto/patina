"use client"

import { useEffect, useId, useState, type MouseEvent, type CSSProperties } from "react"
import { flushSync } from "react-dom"

type Props = {
  /** Called with the new theme. <html> already gets data-theme, the "dark" class that Tailwind and shadcn use, and color-scheme. */
  onChange?: (dark: boolean) => void
  className?: string
}

const KEY = "theme"

/**
 * A light/dark switch where the new theme spreads out from the button in a growing circle
 * and swallows the page. Uses the View Transitions API, and just switches in browsers without it.
 * The sun's rays tuck in as it turns into a moon.
 */
export function ThemeReveal({ onChange, className }: Props) {
  const [dark, setDark] = useState(false)
  const moon = `moon-${useId().replace(/[^\w-]/g, "")}`

  useEffect(() => {
    let saved: string | null = null
    try { saved = localStorage.getItem(KEY) } catch { /* storage can be blocked */ }
    const d = saved === "dark" || saved === "light" ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches
    setDark(d)
    apply(d)
    // Several switches on one page stay in step: each follows <html>, whoever changed it.
    const html = document.documentElement
    const mo = new MutationObserver(() => setDark(html.dataset.theme === "dark"))
    mo.observe(html, { attributes: true, attributeFilter: ["data-theme"] })
    return () => mo.disconnect()
  }, [])

  const apply = (d: boolean) => {
    document.documentElement.dataset.theme = d ? "dark" : "light"
    document.documentElement.classList.toggle("dark", d)
    document.documentElement.style.colorScheme = d ? "dark" : "light"
    onChange?.(d)
  }

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const next = !dark
    try { localStorage.setItem(KEY, next ? "dark" : "light") } catch { /* it just won't be remembered */ }
    const swap = () => flushSync(() => { setDark(next); apply(next) })
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }
    if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return swap()
    const r = e.currentTarget.getBoundingClientRect()
    const x = r.left + r.width / 2, y = r.top + r.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    doc.startViewTransition(swap).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(.6, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" },
      )
    })
  }

  const ease = "transform .5s cubic-bezier(.3, 1.4, .5, 1), opacity .3s"
  return (
    <button type="button" className={className} onClick={toggle} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      style={{ border: 0, background: "none", color: "inherit", padding: 8, borderRadius: 99, cursor: "pointer", display: "grid", placeItems: "center" }}>
      <style>{`::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }`}</style>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"
        style={{ transform: dark ? "rotate(-40deg)" : "none", transition: ease }}>
        <mask id={moon}>
          <rect width="24" height="24" fill="#fff" />
          <circle r="7" fill="#000" style={{ cx: dark ? 16 : 30, cy: dark ? 7 : 0, transition: "cx .5s, cy .5s" } as CSSProperties} />
        </mask>
        <circle cx="12" cy="12" fill="currentColor" stroke="none" mask={`url(#${moon})`} style={{ r: dark ? 8 : 5, transition: "r .5s cubic-bezier(.3, 1.4, .5, 1)" } as CSSProperties} />
        <g style={{ transformOrigin: "12px 12px", transform: dark ? "scale(.4) rotate(45deg)" : "none", opacity: dark ? 0 : 1, transition: ease }}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="12" y1="1.5" x2="12" y2="3.5" transform={`rotate(${a} 12 12)`} />
          ))}
        </g>
      </svg>
    </button>
  )
}
