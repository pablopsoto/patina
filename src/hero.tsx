// The home page's opening: the headline beside a little pile of real pieces, all working.
import { useRef, useState, type MouseEvent } from "react"
import { CATALOG } from "../registry/catalog"
import { MorphButton } from "../registry/morph-button"
import { ProximityType } from "../registry/proximity-type"
import { SlidingTabs } from "../registry/sliding-tabs"
import { SplitFlap } from "../registry/split-flap"
import { SquishSwitch } from "../registry/squish-switch"
import { useTicker } from "./demos/shared"
import { MemberCard } from "./member-card"

const WORDS = ["PATINA", "MOTION", "REACT", "COPY", "PASTE"]

function Flap() {
  const box = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  useTicker(box, 2600, () => setI((x) => (x + 1) % WORDS.length))
  return <div ref={box} className="h-flap"><SplitFlap text={WORDS[i]} length={6} speed={45} /></div>
}

export function Hero({ go }: { go: (e: MouseEvent<HTMLAnchorElement>) => void }) {
  const [on, setOn] = useState(true)
  return (
    <section className="hero">
      <div className="hero-copy">
        <h1 aria-label="React components that move">
          <ProximityType text="React" weight={[420, 800]} stretch={[75, 112]} radius={240} />
          <ProximityType text="components" weight={[420, 800]} stretch={[75, 112]} radius={240} />
          <ProximityType text="that move." weight={[420, 800]} stretch={[75, 112]} radius={240} />
        </h1>
        <p>{CATALOG.length} free pieces for the moments people notice: buttons that answer, cards that shine, lists that settle. Install one with a command, copy its file, or take the prompt and have an AI build your own.</p>
        <div className="hero-cta">
          <a className="go" href="#packs" onClick={go}>Browse the packs</a>
          <span className="hero-note"><span className="on-mouse">Move the pointer over the headline</span><span className="on-touch">The headline ripples by itself on touch screens</span></span>
        </div>
      </div>
      <div className="hero-pile" aria-label="A few of the components, working">
        <Flap />
        <div className="h-card"><MemberCard finish="titanium" /></div>
        <div className="h-row">
          <div className="h-chip h-tabs"><SlidingTabs tabs={[{ id: "a", label: "Day", content: null }, { id: "b", label: "Week", content: null }, { id: "c", label: "Year", content: null }]} /></div>
          <div className="h-btn"><MorphButton className="btn" onAction={() => new Promise((r) => setTimeout(r, 1200))}>Publish</MorphButton></div>
          <div className="h-chip h-switch"><SquishSwitch checked={on} onChange={setOn} label="Example switch" /></div>
        </div>
      </div>
    </section>
  )
}
