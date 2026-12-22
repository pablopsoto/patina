"use client"

import { rgb, ShaderCanvas } from "./shader-canvas"

const FRAGMENT = /* glsl */ `
uniform vec3 u_c0; uniform vec3 u_c1; uniform vec3 u_c2; uniform vec3 u_c3; uniform float u_speed; uniform float u_grain;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  float t = u_time * u_speed * 0.18;
  // Bend the space a little, so the blends are never perfect circles.
  vec2 w = uv + 0.12 * vec2(noise(uv * 2.5 + t), noise(uv * 2.5 - t + 7.0)) - 0.06;
  w.x *= aspect;
  // Four colours on slow orbits; the pointer nudges the first one.
  vec2 p0 = vec2(0.25 + 0.15 * sin(t * 1.3), 0.3 + 0.2 * cos(t)) + (u_pointer - 0.5) * 0.25;
  vec2 p1 = vec2(0.8 + 0.12 * cos(t * 0.9), 0.25 + 0.18 * sin(t * 1.1));
  vec2 p2 = vec2(0.7 + 0.16 * sin(t * 0.7 + 2.0), 0.8 + 0.12 * cos(t * 1.4));
  vec2 p3 = vec2(0.2 + 0.14 * cos(t * 1.2 + 1.0), 0.78 + 0.15 * sin(t * 0.8));
  vec2 s = vec2(aspect, 1.0);
  float w0 = 1.0 / pow(distance(w, p0 * s) + 0.02, 2.4);
  float w1 = 1.0 / pow(distance(w, p1 * s) + 0.02, 2.4);
  float w2 = 1.0 / pow(distance(w, p2 * s) + 0.02, 2.4);
  float w3 = 1.0 / pow(distance(w, p3 * s) + 0.02, 2.4);
  vec3 col = (u_c0 * w0 + u_c1 * w1 + u_c2 * w2 + u_c3 * w3) / (w0 + w1 + w2 + w3);
  // A touch of grain keeps big gradients from banding.
  col += (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * u_grain;
  gl_FragColor = vec4(col, 1.0);
}`

type Props = {
  /** Four colours. */
  colors?: [string, string, string, string]
  speed?: number
  /** 0 for none, 0.04 is subtle. */
  grain?: number
  className?: string
}

/**
 * A soft gradient of four colours that drift around each other, slowly, with grain to stop banding.
 * The first colour leans toward the pointer. Place it inside an element with position: relative.
 */
export function MeshGradient({ colors = ["#ff6b3d", "#ffc94a", "#7b5cff", "#14b8a6"], speed = 1, grain = 0.04, className }: Props) {
  return (
    <ShaderCanvas
      className={className}
      fragment={FRAGMENT}
      resolution={0.75}
      uniforms={() => ({ u_c0: rgb(colors[0]), u_c1: rgb(colors[1]), u_c2: rgb(colors[2]), u_c3: rgb(colors[3]), u_speed: speed, u_grain: grain })}
    />
  )
}
