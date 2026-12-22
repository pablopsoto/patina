"use client"

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"

type Props = {
  /** What shows in the grid. */
  preview: ReactNode
  /** What shows once open, below the same preview. */
  children: ReactNode
  label: string
  className?: string
}

const CSS = `
/* Tailwind and shadcn mark dark mode with a class: light-dark() needs to hear about it too. */
:where(.dark) { color-scheme: dark; }
.expand-card { all: unset; display: block; cursor: pointer; border-radius: 28px; overflow: hidden; }
.expand-card:focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
.expand-dialog { position: fixed; inset: 0; box-sizing: border-box; width: 100%; height: 100%; max-width: none; max-height: none; margin: 0; padding: 4vmin; border: 0; background: none; overflow: hidden; }
.expand-dialog[open] { display: grid; place-items: center; }
.expand-dialog::backdrop { background: none; }`

/**
 * A card that grows out of its place in the grid into a full panel, and shrinks back into the same spot
 * when closed. Built on FLIP and the native <dialog>, so it works in every browser. Escape or the backdrop closes it.
 */
export function ExpandCard({ preview, children, label, className }: Props) {
  const [open, setOpen] = useState(false)
  const card = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const shade = useRef<HTMLDivElement>(null)
  const closing = useRef(false)

  /**
   * Grow the sheet out of the card. It scales evenly (so the picture never stretches) and a clip hides
   * whatever the card doesn't have, so at the start the sheet looks exactly like the card.
   */
  const flip = (reverse: boolean) => {
    const a = card.current!.getBoundingClientRect(), b = sheet.current!.getBoundingClientRect()
    const s = a.width / b.width
    const hidden = Math.max(0, b.height - a.height / s)
    const frames: Keyframe[] = [
      { transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${s})`, clipPath: `inset(0 0 ${hidden}px 0 round ${28 / s}px)`, boxShadow: "0 0 0 rgba(0,0,0,0)" },
      { transform: "none", clipPath: "inset(0 0 0 0 round 20px)", boxShadow: "0 30px 80px rgba(0,0,0,.35)" },
    ]
    return sheet.current!.animate(reverse ? frames.reverse() : frames, { duration: reverse ? 420 : 560, easing: reverse ? "cubic-bezier(.4, 0, .2, 1)" : "cubic-bezier(.2, .9, .1, 1)", fill: "both" })
  }

  useLayoutEffect(() => {
    if (!open || !sheet.current || !card.current) return
    // A native modal: it keeps the keyboard inside, makes the page behind inert and sits above everything.
    if (!dialog.current!.open) dialog.current!.showModal()
    sheet.current.focus()
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    sheet.current.style.transformOrigin = "0 0"
    flip(false)
    sheet.current.querySelectorAll<HTMLElement>("[data-body], [data-close]").forEach((el) =>
      el.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 280, delay: 240, fill: "both", easing: "ease-out" }),
    )
    shade.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: "both" })
  }, [open])

  const close = async () => {
    if (closing.current || !sheet.current || !card.current) return
    closing.current = true
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // The text leaves first, then the sheet folds back into the card.
      const out = Array.from(sheet.current.querySelectorAll<HTMLElement>("[data-body], [data-close]")).map((el) =>
        el.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(6px)" }], { duration: 140, fill: "forwards", easing: "ease-in" }).finished,
      )
      sheet.current.scrollTop = 0
      await Promise.all(out)
      shade.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: "both" })
      await flip(true).finished
    }
    closing.current = false
    setOpen(false)
  }

  // Back in the grid, the keyboard returns to the card that was opened.
  const was = useRef(false)
  useEffect(() => {
    if (was.current && !open) card.current?.focus({ preventScroll: true })
    was.current = open
  }, [open])

  return (
    <>
      <style href="patina-expand-card" precedence="patina">{CSS}</style>
      <button ref={card} type="button" className={`expand-card ${className ?? ""}`} aria-haspopup="dialog" aria-label={label} onClick={() => setOpen(true)} style={{ visibility: open ? "hidden" : undefined }}>
        {preview}
      </button>
      {/* The open sheet is portalled to <body>, so no transformed or filtered parent can trap it under other content. */}
      {open && createPortal(
        <dialog ref={dialog} className="expand-dialog" aria-label={label}
          onCancel={(e) => { e.preventDefault(); close() }}
          onClose={() => { closing.current = false; setOpen(false) }}>
          <div ref={shade} onClick={close} style={{ position: "absolute", inset: 0, background: "rgba(8,10,14,.55)", backdropFilter: "blur(6px)" }} />
          <div ref={sheet} tabIndex={-1}
            style={{ position: "relative", width: "min(760px, 100%)", maxHeight: "92vh", overflow: "auto", borderRadius: 20, background: "var(--expand-bg, light-dark(#fff, #161b22))", color: "var(--expand-fg, light-dark(#0d1117, #eef1f4))", outline: "none", boxShadow: "0 30px 80px rgba(0,0,0,.35)", willChange: "transform, clip-path" }}>
            {preview}
            <div data-body="" style={{ padding: "20px 24px 28px" }}>{children}</div>
            <button type="button" data-close="" onClick={close} aria-label="Close" style={{ position: "absolute", top: 12, right: 12, width: 36, height: 36, border: 0, borderRadius: 99, background: "rgba(0,0,0,.55)", color: "#fff", font: "600 18px/1 system-ui", cursor: "pointer" }}>×</button>
          </div>
        </dialog>,
        document.body,
      )}
    </>
  )
}
