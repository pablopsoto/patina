"use client"

type Props = {
  /** 0 to 1. Around 0.2 is felt more than seen; 0.5 looks like fast film. */
  opacity?: number
  /** Bigger numbers give finer grain. */
  frequency?: number
  /** Move the grain like film running through a projector. */
  animated?: boolean
  /** Cover the whole window instead of the nearest positioned parent. */
  fixed?: boolean
}

const CSS = `
.grain { pointer-events: none; inset: -50%; width: 200%; height: 200%; z-index: 1; mix-blend-mode: overlay; }
.grain[data-animated=true] { animation: grain-shift 0.9s steps(6) infinite; }
@keyframes grain-shift { 0% { transform: translate(0, 0) } 20% { transform: translate(-8%, 4%) } 40% { transform: translate(6%, -10%) } 60% { transform: translate(-12%, -4%) } 80% { transform: translate(10%, 8%) } 100% { transform: translate(-4%, 12%) } }
@media (prefers-reduced-motion: reduce) { .grain { animation: none !important; } }`

/**
 * Film grain over anything: an SVG noise texture blended on top, optionally jittering like a projector.
 * It costs almost nothing: no canvas and no JavaScript once it's on the page.
 * Put it inside an element with position: relative and overflow: hidden, or pass `fixed`.
 */
export function FilmGrain({ opacity = 0.3, frequency = 0.75, animated = true, fixed = false }: Props) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${frequency}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/><feComponentTransfer><feFuncR type='linear' slope='2.4' intercept='-.7'/><feFuncG type='linear' slope='2.4' intercept='-.7'/><feFuncB type='linear' slope='2.4' intercept='-.7'/><feFuncA type='linear' slope='0' intercept='1'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`
  return (
    <>
      <style href="patina-film-grain" precedence="patina">{CSS}</style>
      <span
        aria-hidden="true"
        className="grain"
        data-animated={animated}
        style={{ position: fixed ? "fixed" : "absolute", opacity, backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")` }}
      />
    </>
  )
}
