import { useRef, useState } from "react"
import { BlurReveal } from "../../registry/blur-reveal"
import { ProximityType } from "../../registry/proximity-type"
import { ScrambleText } from "../../registry/scramble-text"
import { SplitFlap } from "../../registry/split-flap"
import { useTicker } from "./shared"

function Replay({ onClick }: { onClick: () => void }) {
  return <button type="button" className="chip" onClick={onClick}>Play again</button>
}

export function ProximityDemo() {
  return (
    <div className="demo stage type-stage">
      <ProximityType as="p" className="prox" text="Come closer" weight={[200, 800]} stretch={[75, 125]} radius={220} />
      <p className="hint">Move the pointer over the words.</p>
    </div>
  )
}

export function ScrambleDemo() {
  const [n, setN] = useState(0)
  return (
    <div className="demo stage">
      <p className="scramble-big" key={n}><ScrambleText text="Access granted" trigger="view" duration={1200} /></p>
      <ul className="scramble-list">
        {["Overview", "Deployments", "Settings"].map((t) => <li key={t}><ScrambleText text={t} trigger="hover" duration={500} /></li>)}
      </ul>
      <div className="row"><Replay onClick={() => setN((x) => x + 1)} /><span className="hint">Hover the menu words too.</span></div>
    </div>
  )
}

export function BlurDemo() {
  const [n, setN] = useState(0)
  const [mode, setMode] = useState<"scroll" | "enter">("scroll")
  return (
    <div className="demo stage">
      <div className="chips">
        <button type="button" className="chip" aria-pressed={mode === "scroll"} onClick={() => setMode("scroll")}>With the scroll</button>
        <button type="button" className="chip" aria-pressed={mode === "enter"} onClick={() => { setMode("enter"); setN((x) => x + 1) }}>When it arrives</button>
      </div>
      <BlurReveal key={`${mode}-${n}`} mode={mode} once={false} as="p" className="quote" text="Good motion is invisible. You only notice it when it's missing." />
      {mode === "scroll" ? <p className="hint">Scroll the page up and down: each word sharpens as you read.</p> : <div className="row"><Replay onClick={() => setN((x) => x + 1)} /></div>}
    </div>
  )
}

const BOARD = ["LISBON  09:40", "BERLIN  10:15", "KYOTO   11:05", "OAXACA  12:30", "TROMSO  13:50"]

export function FlapDemo() {
  const box = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  useTicker(box, 3200, () => setI((x) => (x + 1) % BOARD.length))
  return (
    <div ref={box} className="demo stage flap-stage">
      <span className="flap-label">Departures</span>
      <SplitFlap text={BOARD[i]} length={13} />
    </div>
  )
}
