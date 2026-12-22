/** The element that scrolls `el`: its nearest scrollable ancestor, or the page. */
export function scrollParent(el: Element | null): HTMLElement | Window {
  for (let p = el?.parentElement; p; p = p.parentElement) {
    const { overflowY } = getComputedStyle(p)
    if (/(auto|scroll|overlay)/.test(overflowY)) return p
  }
  return window
}

/** Where `el` sits in its scroller's view: 0 when its top meets the bottom edge, 1 when its bottom meets the top edge. */
export function progressThrough(el: Element, root: HTMLElement | Window) {
  const r = el.getBoundingClientRect()
  const top = root instanceof Window ? 0 : root.getBoundingClientRect().top
  const height = root instanceof Window ? innerHeight : root.clientHeight
  return clamp((top + height - r.top) / (height + r.height))
}

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
