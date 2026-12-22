import { GlassLens } from "../../registry/glass-lens"
import { Magnetic, MagneticCursor } from "../../registry/magnetic"
import { SpotlightCard } from "../../registry/spotlight-card"
import { useState } from "react"
import { CompareSlider } from "../../registry/compare-slider"
import { Dock } from "../../registry/dock"
import { APPS } from "../dock-icons"
import { MemberCard } from "../member-card"

import { ART } from "./shared"
export { ART }

export function SpotlightDemo() {
  const plans = [
    ["Hobby", "€0", "For side projects. One seat, three apps.", 200],
    ["Team", "€24", "Unlimited apps, shared previews and roles.", 245],
    ["Studio", "€90", "Single sign-on, audit log, priority help.", 300],
  ] as const
  return (
    <div className="demo stage spot-grid">
      {plans.map(([name, price, text, hue]) => (
        <SpotlightCard key={name} className="spot-plan" hue={hue}>
          <h4>{name}</h4>
          <p className="price">{price}<span> a month</span></p>
          <p>{text}</p>
        </SpotlightCard>
      ))}
      <p className="hint spot-hint">Move between the cards: the edges light up before you reach them.</p>
    </div>
  )
}

export function LensDemo() {
  return (
    <div className="demo bare">
      <GlassLens src="/art/vangogh-farmhouse.jpg" alt="Farmhouse in Provence, Vincent van Gogh, 1888" className="surface lens-surface" />
      <div className="demo-bar"><span>Move over the painting.</span></div>
    </div>
  )
}

export function MagneticDemo() {
  return (
    <MagneticCursor className="demo stage magnet-stage">
      <nav className="magnet-nav" aria-label="Example">
        {["Work", "About", "Journal"].map((t) => <a key={t} href="#magnetic" data-snap="" onClick={(e) => e.preventDefault()}>{t}</a>)}
      </nav>
      <Magnetic><button className="btn big-btn"><span>Start free trial</span></button></Magnetic>
      <div className="row">
        {["GitHub", "Threads", "Mail"].map((t) => (
          <Magnetic key={t} strength={0.45} reach={40}><button className="btn round"><span>{t}</span></button></Magnetic>
        ))}
      </div>
      <p className="hint">The cursor hugs whatever it's over, and the buttons lean toward it.</p>
    </MagneticCursor>
  )
}

type Finish = "titanium" | "graphite" | "champagne"

export function HoloDemo() {
  const [finish, setFinish] = useState<Finish>("titanium")
  return (
    <div className="demo stage holo-stage">
      <MemberCard key={finish} finish={finish} />
      <div className="chips">
        {(["titanium", "graphite", "champagne"] as Finish[]).map((f) => (
          <button key={f} type="button" className="chip" aria-pressed={finish === f} onClick={() => setFinish(f)}>{f[0].toUpperCase() + f.slice(1)}</button>
        ))}
      </div>
      <p className="hint">Tilt the card: the metal, the engraving, the hologram and the raised number each catch the light on their own.</p>
    </div>
  )
}

export function DockDemo() {
  const [open, setOpen] = useState<string[]>(["files", "music"])
  return (
    <div className="demo stage dock-stage">
      <Dock size={60} label="Example dock" items={APPS.map(({ id, label, icon }) => ({
        id, label, active: open.includes(id),
        onSelect: () => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id])),
        icon,
      }))} />
      <p className="hint">Slide along the dock, then press an icon to open or close it.</p>
    </div>
  )
}

export function CompareDemo() {
  return (
    <div className="demo bare">
      <CompareSlider className="surface compare-surface" beforeLabel="Old varnish" afterLabel="Cleaned" label="Compare the painting before and after cleaning"
        before={<img src="/art/kirchner-bellevue.jpg" alt="The same painting, dull and yellowed" className="aged" draggable={false} />}
        after={<img src="/art/kirchner-bellevue.jpg" alt="Bellevue Clinic, Ernst Ludwig Kirchner" draggable={false} />} />
      <div className="demo-bar"><span>Drag anywhere on the picture. The old varnish is a CSS filter.</span></div>
    </div>
  )
}
