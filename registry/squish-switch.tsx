"use client"

import { useState } from "react"

// A spring, written as a CSS easing: it overshoots a little and settles.
const SPRING = "linear(0, 0.009, 0.035 2.1%, 0.141 4.4%, 0.723 12.9%, 0.938 16.7%, 1.017 19.4%, 1.067, 1.099 24.3%, 1.108 26%, 1.104, 1.088 30.5%, 1.03 37.7%, 1.007 42.3%, 0.993 47.3%, 0.991 55.9%, 1)"

const CSS = `
.squish { --w: 3.4em; --h: 1.9em; --pad: .2em; --k: calc(var(--h) - 2 * var(--pad)); position: relative; isolation: isolate; width: var(--w); height: var(--h); padding: 0; border: 0; border-radius: 99px; background: var(--squish-off, #c9d1d9); cursor: pointer; -webkit-tap-highlight-color: transparent; flex: none; }
/* The "on" colour floods out of the knob in a circle, instead of the whole track fading. */
.squish::before { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; background: var(--squish-on, #12a150); clip-path: circle(0 at calc(var(--pad) + var(--k) / 2) 50%); transition: clip-path .5s cubic-bezier(.4, 0, .2, 1); }
.squish[aria-checked=true]::before { clip-path: circle(150% at calc(var(--w) - var(--pad) - var(--k) / 2) 50%); }
.squish i { position: absolute; top: var(--pad); left: var(--pad); height: var(--k); width: var(--k); border-radius: 99px; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25), 0 4px 10px -4px rgba(0,0,0,.3); transition: left .6s ${SPRING}, width .25s cubic-bezier(.2, .8, .2, 1); }
.squish[aria-checked=true] i { left: calc(var(--w) - var(--h) + var(--pad)); }
/* Pressed, the knob stretches toward where it's going, like a finger squashing it. */
.squish:active i { width: calc(var(--k) + .55em); }
.squish[aria-checked=true]:active i { left: calc(var(--w) - var(--h) + var(--pad) - .55em); }
/* Two bars inside the knob: a cross when off, they swing into a tick when on. */
.squish b { position: absolute; left: 50%; top: 50%; height: .14em; border-radius: 1em; background: var(--squish-off-icon, #8b96a3); transition: transform .5s ${SPRING}, width .4s ${SPRING}, background-color .3s; }
.squish b:first-of-type { width: .72em; transform: translate(-50%, -50%) rotate(45deg); }
.squish b:last-of-type { width: .72em; transform: translate(-50%, -50%) rotate(-45deg); }
.squish[aria-checked=true] b { background: var(--squish-on, #12a150); }
.squish[aria-checked=true] b:first-of-type { width: .34em; transform: translate(-95%, 10%) rotate(45deg); }
.squish[aria-checked=true] b:last-of-type { width: .62em; transform: translate(-28%, -40%) rotate(-50deg); }
/* Landing: the knob squashes against the end, and a ring and drops splash out from the knob. */
/* Two copies of the same squash, swapped on every flip, so it plays again each time. */
.squish[data-landed="1"] i { animation: squish-land-a .42s .1s cubic-bezier(.3, 1.4, .5, 1); }
.squish[data-landed="0"] i { animation: squish-land-b .42s .1s cubic-bezier(.3, 1.4, .5, 1); }
@keyframes squish-land-a { 0% { transform: none; } 35% { transform: scale(.82, 1.12); } 100% { transform: none; } }
@keyframes squish-land-b { 0% { transform: none; } 35% { transform: scale(.82, 1.12); } 100% { transform: none; } }
.squish-splash { position: absolute; top: 50%; width: 0; height: 0; pointer-events: none; }
/* Centred on the knob where it comes to rest. */
.squish-splash[data-side=on] { left: calc(var(--w) - var(--pad) - var(--k) / 2); }
.squish-splash[data-side=off] { left: calc(var(--pad) + var(--k) / 2); }
.squish-splash s { position: absolute; left: -.18em; top: -.18em; width: .36em; height: .36em; border-radius: 50%; background: var(--c); opacity: 0;
  animation: squish-drop .55s calc(.1s + var(--d)) cubic-bezier(.2, .7, .3, 1) forwards; }
.squish-splash::before { content: ""; position: absolute; left: -.9em; top: -.9em; width: 1.8em; height: 1.8em; border-radius: 50%; border: .12em solid var(--c); opacity: 0; animation: squish-ring .5s .1s ease-out forwards; }
@keyframes squish-drop { 0% { opacity: 1; transform: translate(0, 0) scale(1); } 100% { opacity: 0; transform: translate(var(--x), var(--y)) scale(.3); } }
@keyframes squish-ring { 0% { opacity: .55; transform: scale(.3); } 100% { opacity: 0; transform: scale(1.25); } }
@media (prefers-reduced-motion: reduce) { .squish i, .squish b, .squish::before { transition: none; } .squish[data-landed] i { animation: none; } .squish-splash { display: none; } }`

/**
 * A switch with some give: the knob squashes while pressed and springs across with a little overshoot,
 * the colour floods out from under it, and the cross inside swings into a tick.
 */
type Props = {
  checked: boolean
  onChange: (checked: boolean) => void
  /** The accessible name, read by screen readers. Not shown. */
  label: string
  className?: string
}

// Seven drops thrown outward in a fan from the end the knob lands on.
const DROPS = Array.from({ length: 7 }, (_, i) => {
  const a = (-70 + i * (140 / 6)) * (Math.PI / 180)
  const r = 1.2 + (i % 3) * 0.35
  return { a, r, d: (i % 3) * 18 }
})

export function SquishSwitch({ checked, onChange, label, className }: Props) {
  const [flips, setFlips] = useState(0)
  const side = checked ? "on" : "off"
  return (
    <>
      <style href="patina-squish-switch" precedence="patina">{CSS}</style>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`squish ${className ?? ""}`} data-landed={flips ? flips % 2 : undefined}
        onClick={() => { setFlips((n) => n + 1); onChange(!checked) }}>
        <i><b /><b /></i>
        {flips > 0 && (
          <span key={flips} className="squish-splash" data-side={side} aria-hidden="true" style={{ ["--c" as string]: checked ? "var(--squish-on, #12a150)" : "var(--squish-off, #c9d1d9)" }}>
            {DROPS.map(({ a, r, d }, i) => {
              const dir = checked ? 1 : -1
              return <s key={i} style={{ ["--x" as string]: `${Math.cos(a) * r * dir}em`, ["--y" as string]: `${Math.sin(a) * r}em`, ["--d" as string]: `${d}ms` }} />
            })}
          </span>
        )}
      </button>
    </>
  )
}
