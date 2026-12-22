"use client"

import { useEffect, useRef, type ReactNode } from "react"

type Props = {
  /** The text on the button that opens it. */
  trigger: ReactNode
  title: string
  children: ReactNode
  /** The button that closes it. */
  closeLabel?: string
  /** More buttons, before the closing one: "Copy link", "Delete"… */
  actions?: ReactNode
  className?: string
}

const CSS = `/* Tailwind and shadcn mark dark mode with a class: light-dark() needs to hear about it too. */
:where(.dark) { color-scheme: dark; }
.patina-pop::backdrop { background: rgba(8,10,14,.45); backdrop-filter: blur(3px); }`

/**
 * A dialog that is born from its button: the button itself stretches, keeping its colour and rounded shape,
 * and turns into the dialog, whose content fades in as it lands. Closing folds it back into the button.
 * Uses the native <dialog>, so focus trapping, Escape and the backdrop come for free.
 */
export function PopDialog({ trigger, title, children, closeLabel = "Done", actions, className }: Props) {
  const btn = useRef<HTMLButtonElement>(null)
  const dlg = useRef<HTMLDialogElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches

  /** Keyframes that start with the dialog cut down to exactly the button: same place, size, corners and colour. */
  const morph = () => {
    const b = btn.current!.getBoundingClientRect(), d = dlg.current!.getBoundingClientRect()
    const bs = getComputedStyle(btn.current!), ds = getComputedStyle(dlg.current!)
    const x = b.left + b.width / 2 - (d.left + d.width / 2), y = b.top + b.height / 2 - (d.top + d.height / 2)
    const iy = Math.max(0, (d.height - b.height) / 2), ix = Math.max(0, (d.width - b.width) / 2)
    return [
      { transform: `translate(${x}px, ${y}px)`, clipPath: `inset(${iy}px ${ix}px round ${bs.borderTopLeftRadius})`, backgroundColor: bs.backgroundColor },
      { transform: "none", clipPath: `inset(0px 0px round ${ds.borderTopLeftRadius})`, backgroundColor: ds.backgroundColor },
    ]
  }

  const open = () => {
    const d = dlg.current!
    if (busy.current) return
    d.showModal()
    if (calm()) return
    busy.current = true
    const frames = morph()
    btn.current!.style.visibility = "hidden"
    d.animate(frames, { duration: 620, easing: "cubic-bezier(.3, 1.15, .35, 1)" }).finished.then(() => { busy.current = false })
    body.current!.animate([{ opacity: 0, transform: "translateY(8px)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 300, delay: 260, fill: "backwards", easing: "ease-out" })
  }

  const close = async () => {
    const d = dlg.current!
    if (!d.open || busy.current) return
    if (!calm()) {
      busy.current = true
      await body.current!.animate([{ opacity: 1 }, { opacity: 0, filter: "blur(3px)" }], { duration: 130, fill: "forwards", easing: "ease-in" }).finished
      await d.animate(morph().reverse(), { duration: 380, easing: "cubic-bezier(.5, 0, .2, 1)", fill: "forwards" }).finished
      d.getAnimations().forEach((a) => a.cancel()); body.current!.getAnimations().forEach((a) => a.cancel())
      busy.current = false
    }
    btn.current!.style.visibility = ""
    d.close()
    btn.current!.focus()
  }

  useEffect(() => {
    const d = dlg.current!
    // Escape: play the closing animation instead of vanishing.
    const cancel = (e: Event) => { e.preventDefault(); close() }
    const click = (e: MouseEvent) => { if (e.target === d) close() }
    // Browsers let a second Escape close it at once: whatever happens, the button comes back.
    const closed = () => { busy.current = false; btn.current!.style.visibility = ""; d.getAnimations().forEach((a) => a.cancel()) }
    d.addEventListener("cancel", cancel); d.addEventListener("click", click); d.addEventListener("close", closed)
    return () => { d.removeEventListener("close", closed); d.removeEventListener("cancel", cancel); d.removeEventListener("click", click) }
  }, [])

  return (
    <>
      <button ref={btn} type="button" className={className} onClick={open} aria-haspopup="dialog">{trigger}</button>
      <dialog
        ref={dlg}
        aria-label={title}
        className="patina-pop"
        style={{ border: 0, padding: 0, margin: "auto", textAlign: "left", overflow: "visible", borderRadius: 22, width: "min(440px, calc(100vw - 32px))", background: "var(--pop-bg, light-dark(#fff, #1b222b))", color: "var(--pop-fg, light-dark(#0d1117, #eef1f4))", boxShadow: "0 30px 80px rgba(0,0,0,.3)" }}
      >
        <style href="patina-pop-dialog" precedence="patina">{CSS}</style>
        <div ref={body} style={{ padding: "22px 24px 20px" }}>
          <h2 style={{ margin: "0 0 8px", fontSize: 20 }}>{title}</h2>
          {children}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 20 }}>
            {actions}
            <button type="button" onClick={close} autoFocus style={{ font: "inherit", fontWeight: 600, padding: "9px 16px", borderRadius: 10, border: 0, background: "var(--pop-fg, light-dark(#0d1117, #eef1f4))", color: "var(--pop-bg, light-dark(#fff, #1b222b))", cursor: "pointer" }}>{closeLabel}</button>
          </div>
        </div>
      </dialog>
    </>
  )
}
