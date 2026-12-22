"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { useFlip } from "./use-flip"

export type FeedItem = {
  id: string
  content: ReactNode
  time?: ReactNode
  /** Items in a row with the same group stack into one card, like notifications. */
  group?: string
}

type Props = {
  /** Newest first. */
  items: FeedItem[]
  /** How many rows to keep on screen. A stack counts as one. */
  limit?: number
  /** How long a new or grown row stays highlighted, in ms. */
  glow?: number
  /** What a stack says, given its group and how many it holds. */
  summary?: (group: string, count: number) => ReactNode
  /** Read new items aloud to screen readers. Off by default: busy feeds get noisy. */
  announce?: boolean
  className?: string
}

const CSS = `
/* Tailwind and shadcn mark dark mode with a class: light-dark() needs to hear about it too. */
:where(.dark) { color-scheme: dark; }
.feed { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.feed-row { position: relative; border-radius: 12px; background: var(--patina-row, rgba(127,127,127,.08)); transition: background-color 1.2s ease; }
.feed-row[data-fresh=true] { background: var(--patina-flash, rgba(255, 214, 10, .4)); transition: none; }
/* A stack: two cards peek out underneath, like a pile of notifications. */
.feed-row[data-stack=true]::before, .feed-row[data-stack=true]::after { content: ""; position: absolute; left: 10px; right: 10px; bottom: -5px; height: 12px; border-radius: 0 0 12px 12px; background: inherit; filter: brightness(.96); z-index: -1; transition: transform .4s cubic-bezier(.3,1.3,.5,1); }
.feed-row[data-stack=true]::after { left: 20px; right: 20px; bottom: -10px; filter: brightness(.92); z-index: -2; }
.feed-row[data-open=true]::before, .feed-row[data-open=true]::after { transform: scaleY(0); }
.feed-head { all: unset; box-sizing: border-box; width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 1em; padding: .7em .9em; cursor: default; }
.feed-row[data-stack=true] .feed-head { cursor: pointer; }
.feed-head:focus-visible { outline: 2px solid currentColor; outline-offset: -2px; border-radius: 12px; }
.feed-count { display: inline-grid; place-items: center; min-width: 1.6em; height: 1.6em; padding: 0 .4em; border-radius: 99px; background: currentColor; font-size: .8em; font-weight: 700; margin-left: .5em; }
.feed-count > span { color: var(--feed-count-fg, light-dark(#fff, #0d1117)); }
.feed-count[data-bump] { animation: feed-bump .45s cubic-bezier(.3,1.8,.5,1); }
@keyframes feed-bump { 40% { transform: scale(1.35); } }
.feed-more { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .4s cubic-bezier(.3,1.2,.4,1); }
.feed-row[data-open=true] .feed-more { grid-template-rows: 1fr; }
.feed-more > div { overflow: hidden; }
.feed-more ul { list-style: none; margin: 0; padding: 0 .9em .7em 2.6em; display: grid; gap: .35em; font-size: .92em; opacity: .85; }
.feed-time { flex: none; font-size: .85em; opacity: .6; font-variant-numeric: tabular-nums; }
@media (prefers-reduced-motion: reduce) { .feed *, .feed-row { animation: none !important; transition: none !important; } }`

type Row = { key: string; group?: string; items: FeedItem[] }

/** Consecutive items of the same group become one row. The key follows the oldest item, so a stack keeps its place as it grows. */
function rowsOf(items: FeedItem[]): Row[] {
  const rows: Row[] = []
  for (const it of items) {
    const last = rows[rows.length - 1]
    if (last && it.group && last.group === it.group) last.items.push(it)
    else rows.push({ key: it.id, group: it.group, items: [it] })
  }
  for (const r of rows) r.key = r.items[r.items.length - 1].id
  return rows
}

/**
 * A list of events where new ones arrive at the top and push the rest down smoothly, glowing
 * for a moment. Events of the same kind in a row stack into one card with a count that bumps,
 * and a click fans the stack open.
 */
export function LiveFeed({ items, limit = 6, glow = 1600, summary, announce = false, className }: Props) {
  const rows = rowsOf(items).slice(0, limit)
  const list = useFlip<HTMLUListElement>([rows.map((r) => `${r.key}:${r.items.length}`).join()])
  const sizes = useRef(new Map<string, number>())
  const [fresh, setFresh] = useState<Set<string>>(new Set())
  const [open, setOpen] = useState<Set<string>>(new Set())
  const first = useRef(true)

  useEffect(() => {
    // A row is fresh when it is new or has just grown.
    const now = rows.filter((r) => (sizes.current.get(r.key) ?? 0) < r.items.length).map((r) => r.key)
    rows.forEach((r) => sizes.current.set(r.key, r.items.length))
    if (first.current) { first.current = false; return }
    if (!now.length) return
    setFresh((f) => new Set([...f, ...now]))
    setTimeout(() => setFresh((f) => new Set([...f].filter((k) => !now.includes(k)))), glow)
  })

  return (
    <>
      <style href="patina-live-feed" precedence="patina">{CSS}</style>
      <ul ref={list} aria-live={announce ? "polite" : undefined} className={`feed ${className ?? ""}`}>
        {rows.map((r) => {
          const Head = r.items.length > 1 ? "button" : "div"
        const top = r.items[0], n = r.items.length, stack = n > 1, on = open.has(r.key)
          return (
            <li key={r.key} data-flip={r.key} className="feed-row" data-fresh={fresh.has(r.key)} data-stack={stack} data-open={stack && on}>
              <Head
                className="feed-head"
                {...(stack && { type: "button" as const, "aria-expanded": on })}
                onClick={!stack ? undefined : () => setOpen((o) => { const x = new Set(o); if (x.has(r.key)) x.delete(r.key); else x.add(r.key); return x })}
              >
                <span style={{ minWidth: 0, display: "flex", alignItems: "center" }}>
                  {stack && summary ? summary(r.group!, n) : top.content}
                  {stack && <span className="feed-count" key={n} data-bump=""><span>{n}</span></span>}
                </span>
                {top.time && <span className="feed-time">{top.time}</span>}
              </Head>
              {stack && (
                <div className="feed-more" inert={!on}>
                  <div><ul>{r.items.map((i) => <li key={i.id}>{i.content}</li>)}</ul></div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}
