"use client"

import { useEffect, useRef, useState, type ElementType } from "react"
import { clamp, scrollParent } from "./scroll-parent"

type Props = {
  text: string
  /** Reveal word by word or letter by letter. */
  by?: "word" | "letter"
  /** Delay between one piece and the next, in ms. */
  stagger?: number
  as?: ElementType
  /** Play only the first time. With false, it plays again every time it comes back into view. */
  once?: boolean
  /** "enter" plays once it is on screen; "scroll" ties each word to the scroll, so it sharpens as you read down and blurs again going back. */
  mode?: "enter" | "scroll"
  className?: string
}

const CSS = `
.blur-reveal [data-b] { display: inline-block; white-space: pre; opacity: 0; filter: blur(10px); transform: translateY(.35em); transition: opacity .7s, filter .8s, transform .8s cubic-bezier(.2, .8, .2, 1); }
.blur-reveal[data-on=true] [data-b] { opacity: 1; filter: blur(0); transform: none; }
/* Scroll mode: every word reads its own progress, --p, from 0 (blurred) to 1 (sharp). */
.blur-reveal[data-mode=scroll] [data-b] { transition: none; opacity: calc(.12 + var(--p, 0) * .88); filter: blur(calc((1 - var(--p, 0)) * 8px)); transform: translateY(calc((1 - var(--p, 0)) * .3em)) rotateX(calc((1 - var(--p, 0)) * 50deg)); transform-origin: 50% 100%; }
@media (prefers-reduced-motion: reduce) { .blur-reveal [data-b] { transition: opacity .4s; filter: none; transform: none; } }`

/** A headline that comes into focus: each word (or letter) sharpens out of a blur, one after another. */
export function BlurReveal({ text, by = "word", stagger, as: Tag = "span", once = true, mode = "enter", className }: Props) {
  const el = useRef<HTMLElement>(null)
  const [on, setOn] = useState(false)
  const gap = stagger ?? (by === "word" ? 70 : 22)

  useEffect(() => {
    const e = el.current
    if (!e || mode !== "scroll") return
    const words = Array.from(e.querySelectorAll<HTMLElement>("[data-b]"))
    const root = scrollParent(e)
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
    let raf = 0
    const draw = () => {
      raf = 0
      const r = e.getBoundingClientRect()
      const top = root instanceof Window ? 0 : root.getBoundingClientRect().top
      const h = root instanceof Window ? innerHeight : root.clientHeight
      // 0 when the text's top is at 90% of the view, 1 when its bottom reaches 45%.
      const p = clamp((top + h * 0.9 - r.top) / (h * 0.45 + r.height))
      const soft = 3
      words.forEach((w, i) => w.style.setProperty("--p", calm ? "1" : String(clamp((p * (words.length + soft) - i) / soft))))
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(draw) }
    draw()
    root.addEventListener("scroll", on, { passive: true })
    addEventListener("resize", on)
    return () => { cancelAnimationFrame(raf); root.removeEventListener("scroll", on); removeEventListener("resize", on) }
  }, [mode, text, by])

  useEffect(() => {
    if (!el.current || mode === "scroll") return
    // Wait until it is properly on screen, above the bottom quarter, so people are looking when it plays.
    // Text at the very end of the page can never get that high: there, being on screen is enough.
    const root = scrollParent(el.current), page = root instanceof Window ? document.documentElement : root
    const below = page.scrollHeight - page.scrollTop - (el.current.getBoundingClientRect().bottom - (root instanceof Window ? 0 : root.getBoundingClientRect().top))
    const low = below < page.clientHeight * 0.25
    const tall = el.current.offsetHeight > page.clientHeight * 0.6
    const o = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setOn(true); if (once) o.disconnect() }
      else if (!once && e.boundingClientRect.top > 0) setOn(false)
    }, { threshold: tall ? 0.2 : 0.9, rootMargin: low ? "0px" : "0px 0px -25% 0px" })
    o.observe(el.current)
    return () => o.disconnect()
  }, [once, mode])

  let n = 0
  return (
    <>
      <style href="patina-blur-reveal" precedence="patina">{CSS}</style>
      <Tag ref={el} className={`blur-reveal ${className ?? ""}`} data-on={on} data-mode={mode} style={mode === "scroll" ? { perspective: "600px" } : undefined}>
        {/* The whole sentence for screen readers and search; the pieces are only for the eyes. */}
        <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{text}</span>
        {text.split(/(\s+)/).map((w, i) =>
          !w.trim() ? w : (
            // Letters stay together, so a word never breaks across two lines.
            <span key={i} aria-hidden="true" style={{ display: "inline-block", whiteSpace: "nowrap" }}>
              {(by === "word" ? [w] : [...w]).map((p, k) => <span key={k} data-b="" style={{ transitionDelay: `${n++ * gap}ms` }}>{p}</span>)}
            </span>
          ),
        )}
      </Tag>
    </>
  )
}
