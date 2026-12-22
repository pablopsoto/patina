"use client"

import { rgb, ShaderCanvas } from "./shader-canvas"

const FRAGMENT = /* glsl */ `
uniform vec3 u_ink; uniform vec3 u_ink2; uniform float u_two; uniform vec3 u_paper; uniform float u_cell; uniform float u_speed;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }

// The tone at a point: slow folded smoke, swelling around the pointer.
float field(vec2 uv, float t, float seed) {
  vec2 q = vec2(fbm(uv * 1.4 + t * 0.10 + seed), fbm(uv * 1.4 - t * 0.08 + 4.0 + seed));
  float v = fbm(uv * 1.1 + q * 1.6 + vec2(t * 0.04, 0.0));
  vec2 pt = u_pointer * vec2(u_res.x / u_res.y, 1.0);
  v += 0.45 * exp(-5.0 * distance(uv, pt));
  return smoothstep(0.28, 0.9, v);
}

// One halftone screen: a grid of round dots at an angle, each sized by the tone at its centre.
float screen(vec2 px, float angle, float seed, float t) {
  float c = cos(angle), s = sin(angle);
  vec2 r = mat2(c, -s, s, c) * px;
  vec2 id = floor(r / u_cell) + 0.5;
  vec2 centre = mat2(c, s, -s, c) * (id * u_cell);
  float tone = field(centre / u_res.y, t, seed);
  float radius = sqrt(tone) * u_cell * 0.62;
  float d = length(r - id * u_cell);
  return 1.0 - smoothstep(radius - 0.8, radius + 0.8, d);
}

void main() {
  vec2 px = gl_FragCoord.xy;
  float t = u_time * u_speed;
  float a = screen(px, 0.52, 0.0, t);
  // A second ink on its own angle, a hair out of register, like a risograph.
  float b = u_two * screen(px + vec2(1.5, -1.0), 1.31, 7.3, t * 0.9);
  // Inks multiply where they overlap, as they would on paper.
  vec3 col = u_paper * mix(vec3(1.0), u_ink, a) * mix(vec3(1.0), u_ink2, b);
  gl_FragColor = vec4(col, 1.0);
}`

type Props = {
  /** One or two ink colours. With two, they overprint like a risograph. */
  inks?: [string] | [string, string]
  paper?: string
  /** Distance between dots, in CSS px. */
  cell?: number
  speed?: number
  className?: string
}

/**
 * Drifting smoke printed as halftone dots, the way newspapers and risographs print tones.
 * Each dot grows with the tone under it, and the dots near the pointer swell.
 * With two inks, each gets its own screen angle and they multiply where they overlap.
 * Place it inside an element with position: relative; it fills it.
 */
export function HalftoneField({ inks = ["#1d4ed8", "#ff4f8b"], paper = "#f4efe4", cell = 12, speed = 1, className }: Props) {
  const dpr = typeof window === "undefined" ? 1 : Math.min(devicePixelRatio, 2)
  return (
    <ShaderCanvas
      className={className}
      fragment={FRAGMENT}
      uniforms={() => ({ u_ink: rgb(inks[0]), u_ink2: rgb(inks[1] ?? "#ffffff"), u_two: inks[1] ? 1 : 0, u_paper: rgb(paper), u_cell: cell * dpr, u_speed: speed })}
    />
  )
}
