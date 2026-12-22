import { useState } from "react"
import { AsciiImage } from "../../registry/ascii-image"
import { HalftoneField } from "../../registry/halftone-field"
import { FilmGrain } from "../../registry/film-grain"
import { MeshGradient } from "../../registry/mesh-gradient"

type Swatch<T> = { name: string; value: T }

function Swatches<T>({ items, value, onChange }: { items: Swatch<T>[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="chips">
      {items.map((s) => <button key={s.name} type="button" className="chip" aria-pressed={s.value === value} onClick={() => onChange(s.value)}>{s.name}</button>)}
    </div>
  )
}

const INKS: Swatch<{ inks: [string] | [string, string]; paper: string }>[] = [
  { name: "Riso", value: { inks: ["#1d4ed8", "#ff4f8b"], paper: "#f4efe4" } },
  { name: "Sunset", value: { inks: ["#ff6a1a", "#6d28d9"], paper: "#fff4e0" } },
  { name: "Forest", value: { inks: ["#0f766e", "#f5b700"], paper: "#f1efe6" } },
  { name: "Mono", value: { inks: ["#111111"], paper: "#efece4" } },
]

export function HalftoneDemo() {
  const [ink, setInk] = useState(INKS[0].value)
  const [cell, setCell] = useState(12)
  return (
    <div className="demo bare">
      <div className="surface">
        <HalftoneField inks={ink.inks} paper={ink.paper} cell={cell} className="fill" />
        <p className="over tag" style={{ color: ink.inks[0], ["--tag-bg" as string]: ink.paper }}>Printed by light</p>
      </div>
      <div className="demo-bar">
        <Swatches items={INKS} value={ink} onChange={setInk} />
        <Swatches items={[{ name: "Fine", value: 8 }, { name: "Medium", value: 12 }, { name: "Bold", value: 20 }]} value={cell} onChange={setCell} />
      </div>
    </div>
  )
}

const MESHES: Swatch<[string, string, string, string]>[] = [
  { name: "Sunset", value: ["#ff6b3d", "#ffc94a", "#7b5cff", "#14b8a6"] },
  { name: "Lagoon", value: ["#0ea5e9", "#22d3ee", "#a7f3d0", "#1e3a8a"] },
  { name: "Orchid", value: ["#f472b6", "#c084fc", "#fde68a", "#312e81"] },
]

export function MeshDemo() {
  const [c, setC] = useState(MESHES[0].value)
  return (
    <div className="demo bare">
      <div className="surface">
        <MeshGradient colors={c} className="fill" />
        <p className="over light">Weekend sale</p>
      </div>
      <div className="demo-bar"><Swatches items={MESHES} value={c} onChange={setC} /></div>
    </div>
  )
}

export function GrainDemo() {
  const [split, setSplit] = useState(50)
  const [amount, setAmount] = useState(0.25)
  return (
    <div className="demo bare">
      <div className="surface grain-surface">
        {/* A painting with a dusk-coloured sky laid over its top: grain shows best on smooth tones like these. */}
        <img src="/art/thesleff-landscape.jpg" alt="Decorative Landscape, Ellen Thesleff, 1910" className="fill grain-pic" />
        <div className="fill grain-sky" />
        <p className="grain-title">Printed,<br />not rendered.</p>
        {/* The grain only covers the right side of the divider, so you can compare. */}
        <div className="grain-side" style={{ clipPath: `inset(0 0 0 ${split}%)` }}><FilmGrain opacity={amount} /></div>
        <div className="split-line" style={{ left: `${split}%` }} aria-hidden="true"><span>Without</span><span>With grain</span><i /></div>
        <input className="split-range" type="range" min={5} max={95} value={split} onChange={(e) => setSplit(Number(e.target.value))} aria-label="Move the divider" />
      </div>
      <div className="demo-bar">
        <Swatches items={[{ name: "Subtle", value: 0.14 }, { name: "Film", value: 0.25 }, { name: "Heavy", value: 0.45 }]} value={amount} onChange={setAmount} />
        <span>Drag the divider.</span>
      </div>
    </div>
  )
}

const PICS: Swatch<string>[] = [
  { name: "Dance hall", value: "/art/kirchner-bellevue.jpg" },
  { name: "Tulips", value: "/art/finch-tulips.jpg" },
  { name: "Farmhouse", value: "/art/vangogh-farmhouse.jpg" },
]

export function AsciiDemo() {
  const [src, setSrc] = useState(PICS[0].value)
  return (
    <div className="demo bare">
      <div className="surface ascii-surface">
        <AsciiImage src={src} className="fill" />
      </div>
      <div className="demo-bar"><Swatches items={PICS} value={src} onChange={setSrc} /><span>Hover to see the painting.</span></div>
    </div>
  )
}
