"use client"

import { useId, useState, type ReactNode } from "react"

type Item = { id: string; title: string; content: ReactNode }

type Props = {
  items: Item[]
  /** Let more than one panel stay open. */
  multiple?: boolean
  className?: string
}

const EASE = "cubic-bezier(.3, 1.2, .4, 1)"
const CSS = `
/* Tailwind and shadcn mark dark mode with a class: light-dark() needs to hear about it too. */
:where(.dark) { color-scheme: dark; }
.acc { display: grid; gap: 0; transition: gap .4s ${EASE}; }
.acc-item { border-radius: 16px; transition: background .35s, box-shadow .35s, margin .45s ${EASE}, padding .45s ${EASE}; padding: 0 2px; box-shadow: 0 1px 0 var(--patina-line, rgba(127,127,127,.25)); }
/* The open panel lifts off the list into a card, and pushes its neighbours away a little. */
.acc-item[data-open=true] { background: var(--acc-card, light-dark(#fff, #1b222b)); padding: 0 18px; margin: 8px -16px; box-shadow: 0 1px 2px light-dark(rgba(13,17,23,.08), rgba(0,0,0,.4)), 0 18px 40px -22px light-dark(rgba(13,17,23,.4), rgba(0,0,0,.7)), inset 0 0 0 1px light-dark(rgba(13,17,23,.06), rgba(255,255,255,.08)); }
.acc-btn { all: unset; box-sizing: border-box; width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 18px 0; cursor: pointer; font: inherit; font-weight: 600; }
.acc-btn:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; border-radius: 6px; }
/* Plus to minus, with the icon in a circle that fills when open. */
.acc-ico { position: relative; width: 28px; height: 28px; flex: none; border-radius: 50%; box-shadow: inset 0 0 0 1.5px currentColor; transition: background .3s, color .3s, transform .45s ${EASE}; }
.acc-ico::before, .acc-ico::after { content: ""; position: absolute; left: 8px; right: 8px; top: 13px; height: 2px; border-radius: 2px; background: currentColor; transition: transform .4s ${EASE}; }
.acc-ico::after { transform: rotate(90deg); }
.acc-item[data-open=true] .acc-ico { background: var(--acc-ink, currentColor); transform: rotate(180deg); }
.acc-item[data-open=true] .acc-ico::before, .acc-item[data-open=true] .acc-ico::after { background: var(--acc-card, light-dark(#fff, #1b222b)); }
.acc-item[data-open=true] .acc-ico::after { transform: rotate(0deg); }
/* Height opens with the grid trick, so nothing is measured. */
.acc-panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .45s ${EASE}; }
.acc-item[data-open=true] .acc-panel { grid-template-rows: 1fr; }
.acc-panel > div { overflow: hidden; }
.acc-body { padding: 0 0 20px; }
/* Each block inside rises in after the one before it. */
.acc-body > * { opacity: 0; transform: translateY(-6px); filter: blur(2px); transition: opacity .25s, transform .4s ${EASE}, filter .3s; }
.acc-item[data-open=true] .acc-body > * { opacity: 1; transform: none; filter: none; }
${Array.from({ length: 6 }, (_, i) => `.acc-item[data-open=true] .acc-body > :nth-child(${i + 1}) { transition-delay: ${80 + i * 60}ms; }`).join("\n")}
.acc-body > * + * { margin-top: .6em; }
@media (prefers-reduced-motion: reduce) { .acc *, .acc-item { transition-duration: 0s !important; transition-delay: 0s !important; } }`

/**
 * An accordion where the open panel lifts off the list into a card: it opens to its real height
 * with a soft spring, the plus turns into a minus, and the blocks inside rise in one after another.
 */
export function Accordion({ items, multiple = false, className }: Props) {
  const [open, setOpen] = useState<string[]>([])
  const uid = useId()
  const toggle = (id: string) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : multiple ? [...o, id] : [id]))

  return (
    <>
      <style href="patina-accordion" precedence="patina">{CSS}</style>
      <div className={`acc ${className ?? ""}`}>
        {items.map((it) => {
          const on = open.includes(it.id)
          return (
            <div key={it.id} className="acc-item" data-open={on}>
              <h3 style={{ margin: 0, font: "inherit" }}>
                <button type="button" id={`${uid}-${it.id}-h`} className="acc-btn" aria-expanded={on} aria-controls={`${uid}-${it.id}`} onClick={() => toggle(it.id)}>
                  {it.title}
                  <span className="acc-ico" aria-hidden="true" />
                </button>
              </h3>
              <div id={`${uid}-${it.id}`} role="region" aria-labelledby={`${uid}-${it.id}-h`} inert={!on} className="acc-panel">
                <div><div className="acc-body">{it.content}</div></div>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
