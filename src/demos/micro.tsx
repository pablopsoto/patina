import { useRef, useState } from "react"
import { CodeInput } from "../../registry/code-input"
import { CopyButton } from "../../registry/copy-button"
import { HoldToConfirm } from "../../registry/hold-to-confirm"
import { LivePill, type PillNotice } from "../../registry/live-pill"
import { MorphButton } from "../../registry/morph-button"
import { ScrubNumber } from "../../registry/scrub-number"
import { SquishSwitch } from "../../registry/squish-switch"
import { toast, Toaster } from "../../registry/toast-stack"
import { useTicker } from "./shared"

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function MorphDemo() {
  const sends = useRef(0)
  return (
    <div className="demo stage">
      <div className="row">
        <MorphButton className="btn" onAction={() => wait(1300)}>Save changes</MorphButton>
        <MorphButton className="btn ghost" loading="Sending" done="Sent" error="Retry"
          onAction={async () => { await wait(1100); if (++sends.current % 2) throw new Error("offline") }}>
          Send invoice
        </MorphButton>
      </div>
      <p className="hint">The second one fails every other time, to show the error.</p>
    </div>
  )
}

export function ToastDemo() {
  return (
    <div className="demo stage tall toasts">
      <div className="row center">
        <button className="btn" onClick={() => toast("Changes saved", { text: "Your profile is up to date.", tone: "success" })}>Save</button>
        <button className="btn ghost" onClick={() => toast("Export ready", { text: "report-december.csv, 2.4 MB" })}>Export</button>
        <button className="btn ghost" onClick={() => toast("Payment failed", { text: "The card was declined. Try another one.", tone: "error" })}>Pay</button>
      </div>
      <p className="hint center">Press a few times, hover the stack to fan it out, and drag one sideways.</p>
      <Toaster contained position="center" />
    </div>
  )
}

export function HoldDemo() {
  const [gone, setGone] = useState(0)
  return (
    <div className="demo stage">
      <div className="row">
        <HoldToConfirm className="btn danger" onConfirm={() => setGone((g) => g + 1)}>Delete project</HoldToConfirm>
      </div>
      <p className="hint">{gone ? `Deleted ${gone} ${gone === 1 ? "time" : "times"}. Nothing real was harmed.` : "Press and hold. Let go early to cancel."}</p>
    </div>
  )
}

function CopyField({ name, shown, value }: { name: string; shown: string; value: string }) {
  const [flash, setFlash] = useState(0)
  return (
    <div className="field" data-flash={flash > 0 ? flash % 2 : undefined}>
      {flash > 0 && <i className="field-sweep" key={flash} aria-hidden="true" />}
      <span>{name}</span>
      <code>{shown}</code>
      <CopyButton text={value} onCopy={() => setFlash((f) => f + 1)} />
    </div>
  )
}

export function CopyDemo() {
  return (
    <div className="demo stage center-stage">
      <div className="fields">
        <CopyField name="API key" shown="sk_live_51Hc9xR2eZvKYlo2C" value="sk_live_51Hc9xR2eZvKYlo2C" />
        <CopyField name="Invite link" shown="tally.app/join/7Qm-plum" value="https://tally.app/join/7Qm-plum" />
      </div>
      <div className="row">
        <span className="hint">Icon only:</span>
        <CopyButton text="npm i patina" iconOnly label="Copy the install command" />
      </div>
    </div>
  )
}

export function ScrubDemo() {
  const [size, setSize] = useState(96)
  const [radius, setRadius] = useState(24)
  const [turn, setTurn] = useState(12)
  const [alpha, setAlpha] = useState(0.9)
  return (
    <div className="demo stage scrub-demo">
      <div className="fields">
        <ScrubNumber label="Size" value={size} onChange={setSize} min={24} max={160} unit="px" />
        <ScrubNumber label="Radius" value={radius} onChange={setRadius} min={0} max={80} unit="px" />
        <ScrubNumber label="Rotate" value={turn} onChange={setTurn} min={-180} max={180} unit="°" />
        <ScrubNumber label="Opacity" value={alpha} onChange={setAlpha} min={0} max={1} step={0.01} />
      </div>
      <div className="shape-box" aria-hidden="true">
        <div className="shape" style={{ width: size, height: size, borderRadius: radius, transform: `rotate(${turn}deg)`, opacity: alpha }} />
      </div>
      <p className="hint">Drag a label left or right. Hold Shift to go faster, Alt to go finer.</p>
    </div>
  )
}

export function SwitchDemo() {
  const [a, setA] = useState(true)
  const [b, setB] = useState(false)
  const [c, setC] = useState(true)
  return (
    <div className="demo stage">
      <div className="settings">
        <label><span>Email me when someone replies</span><SquishSwitch checked={a} onChange={setA} label="Email me when someone replies" /></label>
        <label><span>Weekly summary</span><SquishSwitch checked={b} onChange={setB} label="Weekly summary" /></label>
        <label><span>Show my status</span><SquishSwitch checked={c} onChange={setC} label="Show my status" /></label>
      </div>
      <p className="hint">Press and hold one to feel it stretch.</p>
    </div>
  )
}

export function CodeDemo() {
  const [n, setN] = useState(0)
  return (
    <div className="demo stage">
      <CodeInput key={n} className="code-demo" onComplete={(code) => new Promise((r) => setTimeout(() => r(code === "246810"), 1100))} />
      <p className="hint">Type any six digits to see it fail, then <b>246810</b> to see it pass.</p>
      <div className="row"><button type="button" className="chip" onClick={() => setN((x) => x + 1)}>Start again</button></div>
    </div>
  )
}

// ---- Live pill: an upload, a call and a song, all made up
const Glyph = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="currentColor"><path d={d} /></svg>
const Bars = () => <span className="lp-bars" aria-hidden="true"><i /><i /><i /><i /></span>
type Scene = "upload" | "call" | "song" | "rest"
export function PillDemo() {
  const box = useRef<HTMLDivElement>(null)
  const [scene, setScene] = useState<Scene>("rest")
  const [done, setDone] = useState(0)
  const [auto, setAuto] = useState(true)
  const [playing, setPlaying] = useState(true)
  const show = (s: Scene) => { setDone(0); setPlaying(true); setScene(s) }
  // It runs by itself until someone presses a button.
  useTicker(box, 3600, () => show(({ rest: "upload", upload: "call", call: "song", song: "rest" } as const)[scene]), !auto)
  useTicker(box, 220, () => setDone((d) => Math.min(1, d + 0.09)), scene !== "upload" || done >= 1)
  const pick = (s: Scene) => { setAuto(false); show(s) }
  const notice: PillNotice | null =
    scene === "upload" ? (done < 1
      ? { id: "upload", title: "Uploading", text: "trip-to-lisbon.mov", progress: done, icon: <Glyph d="M12 4l6 6.500h-4V17h-4v-6.500H6zM6 19h12v2H6z" /> }
      : { id: "uploaded", title: "Video uploaded", tone: "success" })
    : scene === "call" ? {
        id: "call", title: "Nora Vidal", text: "Incoming call", icon: <span className="lp-face">NV</span>,
        end: <><button type="button" className="lp-key no" aria-label="Decline" onClick={() => pick("rest")}><Glyph d="M12 9c-3.5 0-6.5.8-8.6 2.3-.9.6-1.2 1.7-.9 2.700l.5 1.600c.3.9 1.2 1.4 2.1 1.200l2.6-.6c.8-.2 1.4-.9 1.4-1.700v-1.300a12 12 0 0 1 5.8 0v1.300c0 .8.6 1.5 1.4 1.700l2.6.6c.9.2 1.8-.3 2.1-1.200l.5-1.600c.3-1 0-2.1-.9-2.700C18.5 9.8 15.5 9 12 9z" /></button>
          <button type="button" className="lp-key yes" aria-label="Accept" onClick={() => pick("rest")}><Glyph d="M7.2 3.500l2.2 3.800c.4.7.3 1.5-.3 2.100L7.8 10.700a13 13 0 0 0 5.5 5.500l1.3-1.300c.6-.6 1.4-.7 2.1-.3l3.8 2.200c.7.4 1 1.2.8 2l-.4 1.300c-.3.9-1.1 1.5-2 1.500C10.7 21.2 2.8 13.3 2.4 5.100c0-.9.6-1.7 1.5-2l1.3-.4c.8-.2 1.6.1 2 .8z" /></button></>,
      }
    : scene === "song" ? {
        id: "song", title: "Slow Tide", text: "The Paper Lanterns", icon: <img src="/art/serusier-pouldu.jpg" alt="" className="lp-cover" />, end: playing ? <Bars /> : undefined,
        details: <div className="lp-player"><div className="lp-time"><i /></div><button type="button" className="lp-play" onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button></div>,
      }
    : null
  return (
    <div ref={box} className="demo stage pill-stage">
      <LivePill contained notice={notice} idle={<><i className="lp-on" />All quiet</>} />
      <div className="row">
        <button className="btn" onClick={() => pick("upload")}>Upload a file</button>
        <button className="btn ghost" onClick={() => pick("call")}>Get a call</button>
        <button className="btn ghost" onClick={() => pick("song")}>Play a song</button>
      </div>
      <p className="hint">Press the pill while the song plays: it opens.</p>
    </div>
  )
}
