"use client"

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { useFlip } from "./use-flip"

export type Command = {
  id: string
  label: string
  /** Heading it is listed under. */
  group?: string
  /** Extra words it should match, like "settings" for "Preferences". */
  keywords?: string
  /** Shown on the right, like a shortcut. */
  hint?: ReactNode
  icon?: ReactNode
}

type Props = {
  commands: Command[]
  onSelect: (command: Command) => void
  /** Opens with ⌘ or Ctrl plus this key. */
  hotkey?: string
  placeholder?: string
  /** Open it from your own button: pass open and onOpenChange. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

const EASE = "cubic-bezier(.2, .9, .25, 1)"
const CSS = `
/* Tailwind and shadcn mark dark mode with a class: light-dark() needs to hear about it too. */
:where(.dark) { color-scheme: dark; }
.cmdk { padding: 0; border: 0; background: transparent; max-width: none; max-height: none; width: 100%; height: 100%; margin: 0; overflow: visible; }
.cmdk::backdrop { background: rgba(10, 12, 18, .28); backdrop-filter: blur(3px); }
.cmdk[open] { display: grid; justify-items: center; align-items: start; padding-top: min(18vh, 160px); }
.cmdk-box { width: min(620px, calc(100vw - 24px)); border-radius: 18px; overflow: hidden; color: var(--cmdk-fg, light-dark(#0d1117, #eef1f4));
  background: var(--cmdk-bg, light-dark(rgba(255,255,255,.92), rgba(22,27,34,.92))); backdrop-filter: blur(18px) saturate(1.6);
  box-shadow: 0 30px 80px -20px rgba(10, 12, 30, .5), 0 0 0 1px light-dark(rgba(13,17,23,.08), rgba(255,255,255,.08)); font: inherit; text-align: left; }
.cmdk-search { display: flex; align-items: center; gap: 10px; padding: 16px 18px; border-bottom: 1px solid light-dark(rgba(13,17,23,.08), rgba(255,255,255,.08)); }
.cmdk-search svg { width: 18px; height: 18px; opacity: .5; flex: none; }
.cmdk-search input { all: unset; flex: 1; font-size: 17px; min-width: 0; }
.cmdk-search kbd { font: 600 11px/1 ui-monospace, monospace; padding: 4px 6px; border-radius: 6px; opacity: .55; box-shadow: inset 0 0 0 1px currentColor; }
.cmdk-list { position: relative; max-height: min(52vh, 380px); overflow-y: auto; padding: 8px; scroll-padding: 8px; }
.cmdk-group { font-size: 12px; font-weight: 600; opacity: .5; padding: 10px 10px 4px; }
.cmdk-item { position: relative; z-index: 1; display: flex; align-items: center; gap: 12px; width: 100%; padding: 10px 12px; border-radius: 10px; cursor: pointer; font-size: 15px; }
.cmdk-item i { display: inline-grid; place-items: center; width: 28px; height: 28px; border-radius: 8px; font-style: normal; flex: none; background: light-dark(rgba(13,17,23,.06), rgba(255,255,255,.08)); }
.cmdk-item b { font-weight: 700; color: var(--cmdk-match, light-dark(#4f46e5, #a5b4fc)); }
.cmdk-hint { margin-left: auto; font-size: 12px; opacity: .55; }
/* One highlight slides to the active row instead of each row lighting up on its own. */
.cmdk-glow { position: absolute; left: 8px; right: 8px; top: 0; height: 0; border-radius: 10px; z-index: 0; background: var(--cmdk-active, light-dark(rgba(79,70,229,.1), rgba(165,180,252,.14)));
  transition: transform .28s ${EASE}, height .28s ${EASE}; }
.cmdk-empty { padding: 28px 12px; text-align: center; opacity: .6; }
@media (prefers-reduced-motion: reduce) { .cmdk-glow { transition: none; } }`

/** Scores a label against the query: every letter must appear in order; runs of letters and word starts score higher. */
function score(text: string, q: string): [number, number[]] | null {
  if (!q) return [0, []]
  const t = text.toLowerCase(), hits: number[] = []
  let at = 0, s = 0
  for (const ch of q.toLowerCase()) {
    const i = t.indexOf(ch, at)
    if (i < 0) return null
    s += i === at ? 3 : 1
    if (i === 0 || t[i - 1] === " ") s += 4
    hits.push(i)
    at = i + 1
  }
  return [s - t.length * 0.02, hits]
}

function Marked({ text, hits }: { text: string; hits: number[] }) {
  if (!hits.length) return <>{text}</>
  const set = new Set(hits)
  return <>{[...text].map((c, i) => (set.has(i) ? <b key={i}>{c}</b> : c))}</>
}

/**
 * A command menu that opens with ⌘K: it drops in from the top, the results re-sort as you type and
 * slide to their new places, the letters you typed light up, and one highlight glides to the active row.
 * Arrow keys move, Enter runs, Escape closes. Built on <dialog>, so focus and Escape come for free.
 */
export function CommandPalette({ commands, onSelect, hotkey = "k", placeholder = "Type a command or search…", open: controlled, onOpenChange, className }: Props) {
  const [own, setOwn] = useState(false)
  const open = controlled ?? own
  const setOpen = (v: boolean) => { setOwn(v); onOpenChange?.(v) }
  const [q, setQ] = useState("")
  const [active, setActive] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const wanted = useRef(open)
  wanted.current = open
  const box = useRef<HTMLDivElement>(null)
  const glow = useRef<HTMLDivElement>(null)

  const results = useMemo(() => {
    return commands
      .map((c) => ({ c, s: score(c.label, q) ?? (c.keywords && score(c.keywords, q) ? [score(c.keywords, q)![0] - 5, []] as [number, number[]] : null) }))
      .filter((r): r is { c: Command; s: [number, number[]] } => r.s !== null)
      .sort((a, b) => (q ? b.s[0] - a.s[0] : 0))
  }, [commands, q])
  const list = useFlip<HTMLDivElement>([results.map((r) => r.c.id).join()], { duration: 320 })

  // ⌘K / Ctrl+K anywhere on the page.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === hotkey) { e.preventDefault(); setOpen(!open) }
    }
    addEventListener("keydown", key)
    return () => removeEventListener("keydown", key)
  })

  // Open and close the dialog with a drop-in and a fade-out.
  useEffect(() => {
    const d = dialog.current, b = box.current
    if (!d || !b) return
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
    if (open && !d.open) {
      setQ(""); setActive(0)
      d.showModal()
      if (!calm) b.animate([{ opacity: 0, transform: "translateY(-14px) scale(.97)", filter: "blur(6px)" }, { opacity: 1, transform: "none", filter: "none" }], { duration: 320, easing: EASE })
    } else if (!open && d.open) {
      if (calm) { d.close(); return }
      b.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-8px) scale(.98)" }], { duration: 160, easing: "ease-in" }).finished.then(() => { if (!wanted.current) d.close() })
    }
  }, [open])

  // The highlight follows the active row.
  useLayoutEffect(() => {
    const row = list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`), g = glow.current
    if (!g) return
    if (!row) { g.style.height = "0px"; return }
    g.style.transform = `translateY(${row.offsetTop}px)`
    g.style.height = `${row.offsetHeight}px`
    row.scrollIntoView({ block: "nearest" })
  }, [active, results, list])

  const run = (c?: Command) => { if (!c) return; setOpen(false); onSelect(c) }
  let n = -1
  const groups = q ? [{ name: "", rows: results }] : [...new Set(results.map((r) => r.c.group ?? ""))].map((g) => ({ name: g, rows: results.filter((r) => (r.c.group ?? "") === g) }))
  const flat = groups.flatMap((g) => g.rows)

  return (
    <>
      <style href="patina-command-palette" precedence="patina">{CSS}</style>
      <dialog ref={dialog} className={`cmdk ${className ?? ""}`} onCancel={(e) => { e.preventDefault(); setOpen(false) }} onClose={() => open && setOpen(false)} onClick={(e) => e.target === dialog.current && setOpen(false)} aria-label="Command menu">
        <div ref={box} className="cmdk-box">
          <label className="cmdk-search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input
              autoFocus
              value={q}
              placeholder={placeholder}
              role="combobox"
              aria-expanded="true"
              aria-controls="cmdk-list"
              aria-activedescendant={flat[active] ? `cmdk-${flat[active].c.id}` : undefined}
              onChange={(e) => { setQ(e.target.value); setActive(0) }}
              onKeyDown={(e) => {
                // Enter while composing (Japanese, Chinese…) picks a character, not a command.
                if (e.nativeEvent.isComposing) return
                if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(flat.length - 1, a + 1)) }
                if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)) }
                if (e.key === "Enter") { e.preventDefault(); run(flat[active]?.c) }
              }}
            />
            <kbd>esc</kbd>
          </label>
          <div className="cmdk-list" id="cmdk-list" role="listbox" ref={list}>
            <div ref={glow} className="cmdk-glow" aria-hidden="true" />
            {flat.length === 0 && <p className="cmdk-empty">Nothing matches “{q}”. Try fewer letters.</p>}
            {groups.map((g) => [
              g.name && g.rows.length ? <div key={`g-${g.name}`} data-flip={`g-${g.name}`} className="cmdk-group">{g.name}</div> : null,
              ...g.rows.map(({ c, s }) => {
                const i = ++n
                return (
                  <div key={c.id} id={`cmdk-${c.id}`} data-flip={c.id} data-i={i} role="option" aria-selected={i === active} className="cmdk-item" onPointerMove={() => setActive(i)} onClick={() => run(c)}>
                    {c.icon && <i aria-hidden="true">{c.icon}</i>}
                    <span><Marked text={c.label} hits={s[1]} /></span>
                    {c.hint && <span className="cmdk-hint">{c.hint}</span>}
                  </div>
                )
              }),
            ])}
          </div>
        </div>
      </dialog>
    </>
  )
}
