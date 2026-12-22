"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { useFlip, usePresence } from "./use-flip"

export type Column<T> = {
  key: keyof T & string
  header: string
  /** How to show the value. Defaults to the value itself. */
  cell?: (row: T) => ReactNode
  align?: "left" | "right"
  /** Set to false for columns that can't be sorted. */
  sortable?: boolean
}

type Props<T> = {
  rows: T[]
  columns: Column<T>[]
  /** A stable id for each row: it's how a row is followed when it moves. */
  rowKey: (row: T) => string
  /** Only rows that pass are shown. Those that stop passing fade out. */
  filter?: (row: T) => boolean
  initialSort?: { key: keyof T & string; dir: "asc" | "desc" }
  className?: string
}

const CSS = `.patina-leaving { animation: patina-leave .26s ease forwards; pointer-events: none }
@keyframes patina-leave { to { opacity: 0; transform: translateX(12px) } }
@media (prefers-reduced-motion: reduce) { .patina-leaving { animation: none; opacity: 0 } }`

/** Numbers and dates by value, the rest as text, with "item 2" before "item 10". */
const compare = (x: unknown, y: unknown) =>
  (typeof x === "number" && typeof y === "number") || (x instanceof Date && y instanceof Date) ? Number(x) - Number(y) : String(x).localeCompare(String(y), undefined, { numeric: true })

/**
 * A table whose rows slide to their new place when you sort it, fade out when filtered,
 * and briefly light up the cells whose value changed.
 */
export function AnimatedTable<T>({ rows, columns, rowKey, filter, initialSort, className }: Props<T>) {
  const [sort, setSort] = useState(initialSort)
  const visible = rows.filter((r) => !filter || filter(r))
  if (sort) {
    const { key, dir } = sort
    visible.sort((a, b) => {
      const x = a[key], y = b[key]
      // Empty cells go last, whichever way it is sorted.
      if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1
      const c = compare(x, y)
      return dir === "asc" ? c : -c
    })
  }
  const shown = usePresence(visible, rowKey)
  const body = useFlip<HTMLTableSectionElement>([shown.map((s) => rowKey(s.item) + (s.leaving ? "-" : "")).join()])

  // Cells that changed since the last render get a short highlight.
  const values = useRef(new Map<string, unknown>())
  const fade = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [changed, setChanged] = useState<Set<string>>(new Set())
  useEffect(() => {
    const now = new Set<string>()
    for (const r of rows) for (const c of columns) {
      const id = `${rowKey(r)}:${c.key}`
      if (values.current.has(id) && values.current.get(id) !== r[c.key]) now.add(id)
      values.current.set(id, r[c.key])
    }
    if (!now.size) return
    setChanged(now)
    clearTimeout(fade.current)
    fade.current = setTimeout(() => setChanged(new Set()), 900)
  }, [rows, columns, rowKey])
  useEffect(() => () => clearTimeout(fade.current), [])

  const toggle = (key: keyof T & string) =>
    setSort((s) => (s?.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: typeof rows[0]?.[key] === "number" ? "desc" : "asc" }))

  return (
    <>
    <style href="patina-animated-table" precedence="patina">{CSS}</style>
    <table className={className} style={{ width: "100%", borderCollapse: "collapse", fontVariantNumeric: "tabular-nums" }}>
      <thead>
        <tr>
          {columns.map((c) => {
            const on = sort?.key === c.key
            return (
              <th key={c.key} aria-sort={on ? (sort!.dir === "asc" ? "ascending" : "descending") : undefined} style={{ textAlign: c.align ?? "left", padding: 0, fontWeight: 600, borderBottom: "1px solid var(--patina-line, rgba(127,127,127,.3))" }}>
                {c.sortable === false ? (
                  <span style={{ display: "block", padding: "0.6em 0.8em" }}>{c.header}</span>
                ) : (
                  <button type="button" onClick={() => toggle(c.key)} style={{ all: "unset", cursor: "pointer", display: "flex", gap: "0.35em", justifyContent: c.align === "right" ? "flex-end" : "flex-start", alignItems: "center", width: "100%", boxSizing: "border-box", padding: "0.6em 0.8em" }}>
                    {c.header}
                    <span aria-hidden="true" style={{ opacity: on ? 1 : 0.25, fontSize: "0.75em" }}>{on && sort!.dir === "asc" ? "▲" : "▼"}</span>
                  </button>
                )}
              </th>
            )
          })}
        </tr>
      </thead>
      <tbody ref={body}>
        {shown.map(({ item, leaving }) => {
          const k = rowKey(item)
          return (
            <tr key={k} data-flip={leaving ? undefined : k} className={leaving ? "patina-leaving" : undefined} style={{ position: "relative", background: "var(--patina-surface, transparent)" }}>
              {columns.map((c) => (
                <td
                  key={c.key}
                  style={{
                    textAlign: c.align ?? "left",
                    padding: "0.55em 0.8em",
                    borderBottom: "1px solid var(--patina-line, rgba(127,127,127,.18))",
                    transition: "background-color .9s ease",
                    backgroundColor: changed.has(`${k}:${c.key}`) ? "var(--patina-flash, rgba(255, 214, 10, .45))" : "transparent",
                  }}
                >
                  {c.cell ? c.cell(item) : String(item[c.key] ?? "")}
                </td>
              ))}
            </tr>
          )
        })}
      </tbody>
    </table>
    </>
  )
}
