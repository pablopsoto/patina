// The small live preview on each pack's tile on the home page: one real piece from the pack, running.
import { useRef, useState, type ReactNode } from "react"
import { BarRace, type Bar } from "../registry/bar-race"
import { Dock } from "../registry/dock"
import { GlassLens } from "../registry/glass-lens"
import { ScrollWords } from "../registry/scroll-words"
import { MeshGradient } from "../registry/mesh-gradient"
import { MorphButton } from "../registry/morph-button"
import { ScrambleText } from "../registry/scramble-text"
import { SlidingTabs } from "../registry/sliding-tabs"
import { SquishSwitch } from "../registry/squish-switch"
import { APPS } from "./dock-icons"
import { useTicker } from "./demos/shared"

const START: Bar[] = [
  { id: "web", label: "Web", value: 4200 },
  { id: "ios", label: "iOS", value: 3100 },
  { id: "android", label: "Android", value: 2600 },
  { id: "api", label: "API", value: 1500 },
]

function DataTile() {
  const box = useRef<HTMLDivElement>(null)
  const [bars, setBars] = useState(START)
  useTicker(box, 1400, () => setBars((bs) => bs.map((b) => ({ ...b, value: b.value + Math.floor(Math.random() * 900) }))))
  return <div ref={box} className="tile-pad"><BarRace bars={bars} /></div>
}

function MicroTile() {
  const [on, setOn] = useState(true)
  return (
    <div className="tile-pad tile-center">
      <SquishSwitch checked={on} onChange={setOn} label="Example switch" />
      <MorphButton className="btn" onAction={() => new Promise((r) => setTimeout(r, 1100))}>Save</MorphButton>
    </div>
  )
}

function TextTile() {
  return (
    <div className="tile-pad tile-center tile-type">
      <ScrambleText text="Hover to decode" trigger="hover" duration={700} />
    </div>
  )
}

/** The big first tile: the lens on its own, wandering over a painting until someone takes it. */
export function LensTile() {
  return <GlassLens src="/art/vangogh-farmhouse.jpg" alt="Farmhouse in Provence, Vincent van Gogh, 1888" size={210} drift className="fill" />
}

function CursorTile() {
  return <div className="tile-pad tile-dock"><Dock size={54} label="Example dock" items={APPS.slice(0, 5)} /></div>
}

function ScrollTile() {
  // The tile scrolls on its own, slowly, so the words light up without anyone touching it.
  const box = useRef<HTMLDivElement>(null)
  useTicker(box, 40, () => { const b = box.current; if (b) b.scrollTop = b.scrollTop >= b.scrollHeight - b.clientHeight - 1 ? 0 : b.scrollTop + 1 })
  return (
    <div ref={box} className="tile-scroll" aria-hidden="true">
      <div className="tile-scroll-pad" />
      <ScrollWords className="tile-words" text="Words that light up as you read down the page, one after another." />
      <div className="tile-scroll-pad" />
    </div>
  )
}

function TransitionsTile() {
  return (
    <div className="tile-pad tile-center">
      <SlidingTabs tabs={[{ id: "a", label: "Day", content: null }, { id: "b", label: "Week", content: null }, { id: "c", label: "Month", content: null }]} />
    </div>
  )
}

export const TILES: Record<string, () => ReactNode> = {
  data: () => <DataTile />,
  micro: () => <MicroTile />,
  text: () => <TextTile />,
  backgrounds: () => <MeshGradient className="fill" />,
  cursor: () => <CursorTile />,
  scroll: () => <ScrollTile />,
  transitions: () => <TransitionsTile />,
}
