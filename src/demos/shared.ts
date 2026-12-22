// Small things the demos, the hero and the home tiles share. Kept apart so the home page doesn't load every demo.
import { useEffect, useRef, useState, type RefObject } from "react"

export const ART = ["vangogh-self", "kirchner-bellevue", "gauguin-self", "finch-tulips", "serusier-pouldu", "thesleff-landscape", "kirchner-visit"].map((n) => `/art/${n}.jpg`)

/** Runs `tick` every `ms` while the demo is on screen and not paused. */
export function useTicker(box: RefObject<HTMLElement | null>, ms: number, tick: () => void, paused = false) {
  const [seen, setSeen] = useState(false)
  const latest = useRef(tick)
  latest.current = tick
  useEffect(() => {
    const el = box.current
    if (!el) return
    const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.2 })
    o.observe(el)
    return () => o.disconnect()
  }, [box])
  useEffect(() => {
    if (!seen || paused) return
    const t = setInterval(() => !document.hidden && latest.current(), ms)
    return () => clearInterval(t)
  }, [seen, paused, ms])
}
