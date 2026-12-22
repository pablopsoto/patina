"use client"

import { useRef, useState } from "react"

const CSS = `
/* Tailwind and shadcn mark dark mode with a class: light-dark() needs to hear about it too. */
:where(.dark) { color-scheme: dark; }
.copy-btn { --ok: var(--copy-ok, #16a34a); position: relative; display: inline-flex; align-items: center; gap: .45em; padding: .45em .8em; border: 0; border-radius: 99px;
  background: var(--copy-bg, light-dark(#fff, #1b222b)); color: inherit; font: inherit; font-size: .9em; font-weight: 600; cursor: pointer;
  box-shadow: inset 0 0 0 1px light-dark(rgba(13,17,23,.12), rgba(255,255,255,.12)); transition: box-shadow .3s, color .3s, transform .2s cubic-bezier(.3,1.6,.5,1); }
.copy-btn:active { transform: scale(.94); }
.copy-btn[data-copied=true] { color: var(--ok); box-shadow: inset 0 0 0 1.5px var(--ok); }
/* A ring that pulses out once when the copy lands. */
.copy-btn::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: 0 0 0 0 var(--ok); opacity: 0; pointer-events: none; }
.copy-btn[data-copied=true]::after { animation: copy-ring .6s ease-out; }
@keyframes copy-ring { from { opacity: .45; box-shadow: 0 0 0 0 var(--ok); } to { opacity: 0; box-shadow: 0 0 0 10px var(--ok); } }
.copy-ico { width: 1.15em; height: 1.15em; overflow: visible; }
.copy-ico rect, .copy-ico path { transition: transform .35s cubic-bezier(.3, 1.3, .5, 1), opacity .25s, stroke-dashoffset .35s cubic-bezier(.4, 0, .2, 1) .12s; }
/* The back sheet slides onto the front one, both fold away, and a tick draws itself. */
.copy-btn[data-copied=true] .copy-back { transform: translate(4px, 4px); opacity: 0; }
.copy-btn[data-copied=true] .copy-front { transform: scale(.5); transform-origin: 14px 14px; opacity: 0; }
.copy-ico .copy-tick { stroke-dasharray: 20; stroke-dashoffset: 20; }
.copy-btn[data-copied=true] .copy-tick { stroke-dashoffset: 0; }
/* Both labels share one cell, so the button never changes width. */
.copy-labels { display: inline-grid; overflow: hidden; }
.copy-labels > span { grid-area: 1 / 1; transition: transform .4s cubic-bezier(.3, 1.3, .5, 1), opacity .25s; }
.copy-labels > span:last-child { transform: translateY(110%); opacity: 0; }
.copy-btn[data-copied=true] .copy-labels > span:first-child { transform: translateY(-110%); opacity: 0; }
.copy-btn[data-copied=true] .copy-labels > span:last-child { transform: none; opacity: 1; }
.copy-btn[data-icon-only=true] { padding: .5em; }
@media (prefers-reduced-motion: reduce) { .copy-btn *, .copy-btn::after { transition: none !important; animation: none !important; } }`

type Props = {
  text: string
  /** Visible label, and the accessible name. */
  label?: string
  doneLabel?: string
  /** Hide the label and show only the icon. */
  iconOnly?: boolean
  /** Called after the text is on the clipboard, for example to flash the field it came from. */
  onCopy?: () => void
  className?: string
}

/**
 * A copy button that answers: the two sheets of the icon slide together and fold into a tick,
 * "Copy" rolls up into "Copied" without the button changing width, and a ring pulses once.
 */
export function CopyButton({ text, label = "Copy", doneLabel = "Copied", iconOnly = false, onCopy, className }: Props) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  return (
    <>
      <style href="patina-copy-button" precedence="patina">{CSS}</style>
      <button
        type="button"
        className={`copy-btn ${className ?? ""}`}
        data-copied={copied}
        data-icon-only={iconOnly}
        aria-label={iconOnly ? (copied ? doneLabel : label) : undefined}
        onClick={async () => {
          try { await navigator.clipboard.writeText(text) } catch { return }
          setCopied(true)
          onCopy?.()
          clearTimeout(timer.current)
          timer.current = window.setTimeout(() => setCopied(false), 1600)
        }}
      >
        <svg className="copy-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect className="copy-back" x="4" y="4" width="12" height="12" rx="2.5" />
          <rect className="copy-front" x="8" y="8" width="12" height="12" rx="2.5" fill="var(--copy-bg, light-dark(#fff, #1b222b))" />
          <path className="copy-tick" d="M5 12.5l4.5 4.5L19 7.5" strokeWidth="2.4" />
        </svg>
        {!iconOnly && (
          <span className="copy-labels" aria-live="polite">
            <span aria-hidden={copied}>{label}</span>
            <span aria-hidden={!copied}>{doneLabel}</span>
          </span>
        )}
      </button>
    </>
  )
}
