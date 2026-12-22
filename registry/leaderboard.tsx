"use client"

import { useRef, type ReactNode } from "react"
import { NumberTicker } from "./number-ticker"
import { useFlip } from "./use-flip"

export type LeaderboardRow = { id: string; name: ReactNode; score: number; detail?: ReactNode; avatar?: ReactNode }

const CSS = `
/* Tailwind and shadcn mark dark mode with a class: light-dark() needs to hear about it too. */
:where(.dark) { color-scheme: dark; }
.lb { --lb-line: light-dark(rgba(13,17,23,.08), rgba(255,255,255,.08)); --lb-soft: light-dark(rgba(13,17,23,.45), rgba(255,255,255,.45)); }
.lb > li { position: relative; border-bottom: 1px solid var(--lb-line); }
.lb > li:last-child { border-bottom: 0; }
.lb-rank { font-variant-numeric: tabular-nums; font-size: .85em; font-weight: 600; color: var(--lb-soft); text-align: right; }
.lb > li:first-child .lb-rank { color: inherit; }
.lb-score { font-weight: 600; letter-spacing: -.01em; }
.lb-move { font-size: .78em; font-weight: 600; text-align: right; color: var(--lb-soft); font-variant-numeric: tabular-nums; }
.lb-move[data-dir=up] { color: inherit; }
/* When a score goes up, a quiet wash passes over the row and the number lights up for a moment. */
.lb-glow { position: absolute; inset: 0 -.6em; border-radius: 10px; pointer-events: none; background: light-dark(rgba(13,17,23,.045), rgba(255,255,255,.06)); animation: lb-glow 1.2s ease-out forwards; }
@keyframes lb-glow { from { opacity: 1; } to { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .lb-glow { animation-duration: .01s; } }`

type Props = {
  rows: LeaderboardRow[]
  /** Highest first unless you say otherwise. */
  order?: "desc" | "asc"
  /** How many rows to show. The rest still count for the ranking. */
  limit?: number
  format?: Intl.NumberFormatOptions
  className?: string
}

/**
 * A ranking that updates live. When a row overtakes another it slides past it,
 * its score rolls to the new value, and an arrow says how many places it moved.
 */
export function Leaderboard({ rows, order = "desc", limit, format, className }: Props) {
  const sorted = [...rows].sort((a, b) => (order === "desc" ? b.score - a.score : a.score - b.score)).slice(0, limit)
  // Places moved since the order last changed. They stay on screen until it changes again.
  const key = sorted.map((r) => r.id).join()
  const memory = useRef({ key: "", ranks: new Map<string, number>(), moves: new Map<string, number>() })
  if (memory.current.key !== key) {
    const before = memory.current.ranks
    memory.current = {
      key,
      ranks: new Map(sorted.map((r, i) => [r.id, i])),
      moves: new Map(sorted.map((r, i) => [r.id, before.has(r.id) ? before.get(r.id)! - i : 0])),
    }
  }
  const moves = memory.current.moves
  const list = useFlip<HTMLOListElement>([key])
  // How many times each row's score has gone up: a new number restarts its glow.
  const bumps = useRef(new Map<string, { score: number; n: number }>())
  for (const r of sorted) {
    const b = bumps.current.get(r.id)
    if (!b) bumps.current.set(r.id, { score: r.score, n: 0 })
    else if (r.score > b.score) bumps.current.set(r.id, { score: r.score, n: b.n + 1 })
    else b.score = r.score
  }

  return (
    <>
      <style href="patina-leaderboard" precedence="patina">{CSS}</style>
      <ol ref={list} className={`lb ${className ?? ""}`} style={{ listStyle: "none", margin: 0, padding: 0, display: "grid" }}>
        {sorted.map((r, i) => {
          const moved = moves.get(r.id) ?? 0
          return (
            <li
              key={r.id}
              data-flip={r.id}
              style={{ display: "grid", gridTemplateColumns: `1.4em ${sorted.some((x) => x.avatar) ? "auto " : ""}1fr auto 2.4em`, alignItems: "center", gap: "0.9em", padding: "0.7em 0.2em" }}
            >
              {(bumps.current.get(r.id)?.n ?? 0) > 0 && <span key={bumps.current.get(r.id)!.n} className="lb-glow" aria-hidden="true" />}
              <span className="lb-rank">{i + 1}</span>
              {sorted.some((x) => x.avatar) && <span style={{ display: "flex", position: "relative" }}>{r.avatar}</span>}
              <span style={{ minWidth: 0, position: "relative" }}>
                <span style={{ display: "block", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.name}</span>
                {r.detail && <span style={{ display: "block", fontSize: "0.85em", opacity: 0.55 }}>{r.detail}</span>}
              </span>
              <NumberTicker value={r.score} format={format} className="lb-score" />
              <span className="lb-move" data-dir={moved > 0 ? "up" : moved < 0 ? "down" : undefined} role={moved ? "img" : undefined} aria-label={moved ? `${moved > 0 ? "Up" : "Down"} ${Math.abs(moved)}` : undefined}>
                {moved > 0 ? `↑${moved}` : moved < 0 ? `↓${-moved}` : ""}
              </span>
            </li>
          )
        })}
      </ol>
    </>
  )
}
