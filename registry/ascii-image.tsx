"use client"

import { useEffect, useRef } from "react"

type Props = {
  /** The image to turn into text. It must be on your domain or allow CORS. */
  src: string
  /** Describes the picture to people who can't see it. */
  alt?: string
  /** Characters from darkest to lightest. */
  ramp?: string
  /** Size of one character cell, in px. */
  cell?: number
  /** Show the characters in the image's own colours instead of one colour. */
  color?: boolean
  ink?: string
  background?: string
  /** Radius around the pointer where the real image shows through, in px. 0 turns it off. */
  reveal?: number
  className?: string
}

/**
 * Any image rebuilt out of characters, brightness picking the letter. Where the pointer goes,
 * the characters thin out and the real picture shows through, as if wiping a steamed-up window.
 */
export function AsciiImage({ src, alt = "A picture drawn in text characters", ramp = " .:-=+*#%@", cell = 10, color = true, ink = "#e9e4d8", background = "#0f0f10", reveal = 110, className }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = canvas.current, ctx = c?.getContext("2d")
    if (!c || !ctx) return
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.src = src
    const sample = document.createElement("canvas"), sctx = sample.getContext("2d", { willReadFrequently: true })!
    let data: Uint8ClampedArray | null = null, cols = 0, rows = 0, raf = 0
    let px = -1e4, py = -1e4, ex = -1e4, ey = -1e4
    const dpr = Math.min(devicePixelRatio, 2)

    const layout = () => {
      if (!img.complete || !img.naturalWidth) return
      c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr
      cols = Math.floor(c.clientWidth / (cell * 0.62)); rows = Math.floor(c.clientHeight / cell)
      sample.width = cols; sample.height = rows
      // Cover the box, like object-fit: cover.
      const s = Math.max(cols * 0.62 / img.naturalWidth, rows / img.naturalHeight)
      const w = img.naturalWidth * s / 0.62, h = img.naturalHeight * s
      sctx.drawImage(img, (cols - w) / 2, (rows - h) / 2, w, h)
      data = sctx.getImageData(0, 0, cols, rows).data
      draw()
    }
    const draw = () => {
      if (!data) return
      ex += (px - ex) * 0.2; ey += (py - ey) * 0.2
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = background; ctx.fillRect(0, 0, c.clientWidth, c.clientHeight)
      // A faint, dark copy of the picture behind the characters, so the colour holds together.
      {
        const s = Math.max(c.clientWidth / img.naturalWidth, c.clientHeight / img.naturalHeight)
        ctx.globalAlpha = 0.16
        ctx.drawImage(img, (c.clientWidth - img.naturalWidth * s) / 2, (c.clientHeight - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s)
        ctx.globalAlpha = 1
      }
      // The real picture, only inside the pointer's circle.
      if (reveal && ex > -1e3) {
        ctx.save(); ctx.beginPath(); ctx.arc(ex, ey, reveal, 0, Math.PI * 2); ctx.clip()
        const s = Math.max(c.clientWidth / img.naturalWidth, c.clientHeight / img.naturalHeight)
        ctx.globalAlpha = 0.9
        ctx.drawImage(img, (c.clientWidth - img.naturalWidth * s) / 2, (c.clientHeight - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s)
        ctx.restore(); ctx.globalAlpha = 1
      }
      ctx.font = `600 ${cell}px ui-monospace, "JetBrains Mono", monospace`
      ctx.textBaseline = "top"
      const cw = cell * 0.62
      // Stretch the image's own range to the whole ramp, so dark paintings don't come out as dots.
      let lo = 1, hi = 0
      for (let i = 0; i < data.length; i += 4) { const l = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255; if (l < lo) lo = l; if (l > hi) hi = l }
      const span = Math.max(0.05, hi - lo)
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2]
        const lum = ((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 - lo) / span
        const cx = x * cw, cy = y * cell
        const near = reveal ? Math.max(0, 1 - Math.hypot(cx - ex, cy - ey) / reveal) : 0
        if (near > 0.55) continue
        const ch = ramp[Math.min(ramp.length - 1, Math.floor(lum * ramp.length * 0.999))]
        if (ch === " ") continue
        ctx.globalAlpha = 1 - near
        // Push colours away from grey and lift the darks, so characters glow on the dark background.
        const gray = 0.3 * r + 0.59 * g + 0.11 * b
        const lift = (v: number) => Math.max(0, Math.min(255, Math.round(60 + (gray + (v - gray) * 1.6) * 0.85)))
        ctx.fillStyle = color ? `rgb(${lift(r)},${lift(g)},${lift(b)})` : ink
        ctx.fillText(ch, cx, cy)
      }
      ctx.globalAlpha = 1
      if (Math.abs(px - ex) + Math.abs(py - ey) > 0.5) raf = requestAnimationFrame(draw)
    }
    const move = (e: PointerEvent) => { const r = c.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; if (ex < -1e3) { ex = px; ey = py } cancelAnimationFrame(raf); raf = requestAnimationFrame(draw) }
    const leave = () => { px = py = ex = ey = -1e4; cancelAnimationFrame(raf); raf = requestAnimationFrame(draw) }
    img.onload = layout
    const ro = new ResizeObserver(layout); ro.observe(c)
    c.addEventListener("pointermove", move)
    c.addEventListener("pointerleave", leave)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); c.removeEventListener("pointermove", move); c.removeEventListener("pointerleave", leave) }
  }, [src, ramp, cell, color, ink, background, reveal])

  return <canvas ref={canvas} role="img" aria-label={alt} className={className} style={{ display: "block", width: "100%", height: "100%" }} />
}
