"use client"

import { useEffect, useRef, type CSSProperties } from "react"

export type Uniforms = Record<string, number | number[]>

type Props = {
  /** A WebGL fragment shader. It gets `u_res` (px), `u_time` (s) and `u_pointer` (0–1, eased) for free. */
  fragment: string
  /** Extra uniforms, read every frame, so they can change without re-creating anything. */
  uniforms?: () => Uniforms
  /** Pixels per CSS pixel. Lower is cheaper and softer. */
  resolution?: number
  className?: string
  style?: CSSProperties
}

const VERTEX = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }"

/**
 * The shared base of the shader backgrounds: a canvas that fills its parent and runs a fragment shader.
 * It pauses when it's off screen or the tab is hidden, and draws a single still frame for reduced motion.
 */
export function ShaderCanvas({ fragment, uniforms, resolution, className, style }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const extra = useRef(uniforms)
  extra.current = uniforms

  useEffect(() => {
    const c = canvas.current
    const gl = c?.getContext("webgl", { antialias: false, premultipliedAlpha: false })
    if (!c || !gl || gl.isContextLost()) return
    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error("Shader didn't compile:", gl.getShaderInfoLog(s))
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `precision highp float;\nuniform vec2 u_res; uniform float u_time; uniform vec2 u_pointer;\n${fragment}`))
    gl.linkProgram(prog); gl.useProgram(prog)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const at = gl.getAttribLocation(prog, "p")
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
    const loc = new Map<string, WebGLUniformLocation | null>()
    const set = (name: string, v: number | number[]) => {
      if (!loc.has(name)) loc.set(name, gl.getUniformLocation(prog, name))
      const l = loc.get(name)
      if (!l) return
      if (typeof v === "number") gl.uniform1f(l, v)
      else if (v.length === 2) gl.uniform2fv(l, v)
      else if (v.length === 3) gl.uniform3fv(l, v)
      else if (v.length === 4) gl.uniform4fv(l, v)
      else gl.uniform3fv(l, v) // a list of colours, three numbers each
    }

    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
    const dpr = resolution ?? Math.min(devicePixelRatio, 2)
    let seen = true, raf = 0
    const pointer = [0.5, 0.5], target = [0.5, 0.5]
    const size = () => { c.width = Math.max(1, Math.round(c.clientWidth * dpr)); c.height = Math.max(1, Math.round(c.clientHeight * dpr)); gl.viewport(0, 0, c.width, c.height) }
    const start = performance.now()
    const draw = (now: number) => {
      pointer[0] += (target[0] - pointer[0]) * 0.06; pointer[1] += (target[1] - pointer[1]) * 0.06
      set("u_res", [c.width, c.height]); set("u_time", calm ? 8 : (now - start) / 1000); set("u_pointer", pointer)
      for (const [k, v] of Object.entries(extra.current?.() ?? {})) set(k, v)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (!calm && seen && !document.hidden) raf = requestAnimationFrame(draw)
    }
    const kick = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw) }
    const ro = new ResizeObserver(() => { size(); kick() }); ro.observe(c)
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) kick() }); io.observe(c)
    const move = (e: PointerEvent) => { const r = c.getBoundingClientRect(); target[0] = (e.clientX - r.left) / r.width; target[1] = 1 - (e.clientY - r.top) / r.height; if (calm) kick() }
    const vis = () => { if (!document.hidden) kick() }
    window.addEventListener("pointermove", move, { passive: true })
    document.addEventListener("visibilitychange", vis)
    size(); kick()
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener("pointermove", move); document.removeEventListener("visibilitychange", vis); gl.deleteProgram(prog); gl.deleteBuffer(buffer) }
  }, [fragment, resolution])

  return <canvas ref={canvas} aria-hidden="true" className={className} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", ...style }} />
}

/** "#ff8800" → [1, 0.53, 0], for passing colours as uniforms. */
export const rgb = (hex: string) => {
  const h = hex.length < 6 ? hex.replace(/[^#]/g, "$&$&") : hex // "#f80" is short for "#ff8800"
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
}
