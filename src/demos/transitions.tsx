import { useState } from "react"
import { BottomSheet } from "../../registry/bottom-sheet"
import { CommandPalette, type Command } from "../../registry/command-palette"
import { Accordion } from "../../registry/accordion"
import { ExpandCard } from "../../registry/expand-card"
import { PopDialog } from "../../registry/pop-dialog"
import { SlidingTabs } from "../../registry/sliding-tabs"
import { ThemeReveal } from "../../registry/theme-reveal"

export function ThemeDemo() {
  // Until the switch has been pressed once, it pulses and a note points at it.
  const [tried, setTried] = useState(false)
  return (
    <div className="demo stage theme-stage">
      {/* A small app, so there is something for the new theme to sweep over. */}
      <div className="mock">
        <div className="mock-top"><b>Orbit</b><span className="mock-pill">Pro</span>
          <span className="beacon" data-on={!tried} onClickCapture={() => setTried(true)}>
            <ThemeReveal className="mock-switch" />
            <span className="beacon-note" aria-hidden="true">Press me
              <svg viewBox="0 0 40 30" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4c12 1 24 6 31 19" /><path d="M27 21l7 3 1-8" /></svg>
            </span>
          </span>
        </div>
        <div className="mock-grid" aria-hidden="true">
          <div className="mock-card"><span>Visitors</span><b>24,318</b><svg viewBox="0 0 120 36" preserveAspectRatio="none"><path d="M0 30 L15 24 L30 27 L45 16 L60 19 L75 9 L90 13 L105 5 L120 8" /></svg></div>
          <div className="mock-card"><span>Sign-ups</span><b>1,204</b><svg viewBox="0 0 120 36" preserveAspectRatio="none"><path d="M0 28 L15 29 L30 22 L45 24 L60 15 L75 17 L90 10 L105 12 L120 4" /></svg></div>
          <div className="mock-card wide"><span>Team</span><div className="mock-people">{["#ff7a45", "#3b6cff", "#13b38b", "#b05cff"].map((c) => <i key={c} style={{ background: c }} />)}<em>+12</em></div></div>
        </div>
      </div>
      <p className="hint">Press the switch in the little app. The new theme grows out of it and covers the whole page, this one included.</p>
    </div>
  )
}

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>

const Plan = ({ price, per, note }: { price: string; per: string; note: string }) => (
  <div className="plan"><p className="price">{price}<span> {per}</span></p><p>{note}</p></div>
)

export function TabsDemo() {
  return (
    <div className="demo stage">
      <SlidingTabs
        tabs={[
          { id: "month", label: "Monthly", icon: <Icon d="M4 7h16v13H4zM4 11h16M9 3v4M15 3v4" />, content: <Plan price="€12" per="a month" note="Cancel any time." /> },
          { id: "year", label: "Yearly", icon: <Icon d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" />, content: <Plan price="€120" per="a year" note="Two months free." /> },
          { id: "life", label: "Forever", icon: <Icon d="M7.5 15.5c-2 0-3.5-1.6-3.5-3.5s1.5-3.5 3.5-3.5c3.5 0 5.5 7 9 7 2 0 3.5-1.6 3.5-3.5s-1.5-3.5-3.5-3.5c-3.5 0-5.5 7-9 7z" />, content: <Plan price="€290" per="once" note="Every update, for good." /> },
        ]}
      />
    </div>
  )
}

const CARDS = [
  { src: "/art/kirchner-visit.jpg", title: "The Visit", who: "Ernst Ludwig Kirchner, 1922", text: "Kirchner co-founded Die Brücke in Dresden in 1905. By the 1920s he lived in the Swiss Alps, and his colour got flatter and louder: whole figures in one blue, one red." },
  { src: "/art/serusier-pouldu.jpg", title: "Farmhouse at Le Pouldu", who: "Paul Sérusier, 1890", text: "Painted in Brittany, near where Gauguin was working. Sérusier took his lesson home to Paris, where it started the group of painters who called themselves the Nabis." },
  { src: "/art/finch-tulips.jpg", title: "Two Vases with Tulips", who: "Alfred William Finch, 1915", text: "Finch brought painting in coloured dots from Brussels to Finland, and made ceramics there too. Here the dots have loosened into short, quick strokes." },
]

export function ExpandDemo() {
  return (
    <div className="demo stage expand-grid">
      {CARDS.map((c) => (
        <ExpandCard key={c.src} label={c.title} preview={<img src={c.src} alt="" className="expand-pic" draggable={false} />}>
          <h4 className="expand-title">{c.title}</h4>
          <p className="expand-who">{c.who}</p>
          <p>{c.text}</p>
        </ExpandCard>
      ))}
    </div>
  )
}

export function AccordionDemo() {
  return (
    <div className="demo stage acc-stage">
      <Accordion
        items={[
          { id: "free", title: "Is it really free?", content: <><p>Yes. Use any piece in personal or commercial work.</p><p>Credit is welcome but not required.</p></> },
          { id: "tailwind", title: "Do I need Tailwind?", content: <><p>No. Every piece styles itself and only needs React.</p><p>It works next to Tailwind, CSS modules or plain CSS.</p></> },
          { id: "prompt", title: "What is the prompt for?", content: <><p>If you use another framework, or want your own take, paste it into an AI assistant.</p><p>It builds the same thing from scratch, and you can ask for changes in your own words.</p></> },
          { id: "motion", title: "What about people who turn motion off?", content: <><p>Every piece checks the reduced motion setting and drops the movement, keeping the result.</p></> },
        ]}
      />
    </div>
  )
}

export function PopDemo() {
  return (
    <div className="demo stage pop-stage">
      <PopDialog className="btn" trigger="Share this board" title="Share this board">
        <p>Anyone with the link can view it. They won't be able to change anything.</p>
        <p className="pop-link">board.app/s/plum-river-42</p>
      </PopDialog>
      <p className="hint">Close it with Done, Escape or a click outside, and watch where it goes.</p>
    </div>
  )
}

const COMMANDS: Command[] = [
  { id: "new", label: "New project", group: "Create", icon: "＋", hint: "⌘N" },
  { id: "invite", label: "Invite a teammate", group: "Create", icon: "✉", keywords: "people member add" },
  { id: "doc", label: "New document", group: "Create", icon: "✎" },
  { id: "dash", label: "Go to dashboard", group: "Go to", icon: "◧", hint: "G D" },
  { id: "billing", label: "Go to billing", group: "Go to", icon: "€", keywords: "invoice payment plan" },
  { id: "settings", label: "Open settings", group: "Go to", icon: "⚙", keywords: "preferences account", hint: "⌘," },
  { id: "theme", label: "Switch theme", group: "Actions", icon: "◐", keywords: "dark light mode" },
  { id: "logs", label: "Download activity log", group: "Actions", icon: "↓" },
  { id: "help", label: "Search the help centre", group: "Help", icon: "?" },
]

export function PaletteDemo() {
  const [open, setOpen] = useState(false)
  const [ran, setRan] = useState<string | null>(null)
  const mac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform)
  return (
    <div className="demo stage">
      <button type="button" className="palette-open" onClick={() => setOpen(true)}>
        <span>Search or run a command…</span><kbd>{mac ? "⌘" : "Ctrl"} K</kbd>
      </button>
      <p className="hint">{ran ? <>Ran <b>{ran}</b>. Open it again and try typing “gbil” or “dark”.</> : <>Press {mac ? "⌘K" : "Ctrl+K"} anywhere on this page, or click the bar.</>}</p>
      <CommandPalette commands={COMMANDS} open={open} onOpenChange={setOpen} onSelect={(c) => setRan(c.label)} />
    </div>
  )
}

export function SheetDemo() {
  const [open, setOpen] = useState(false)
  const [size, setSize] = useState("M")
  return (
    <div className="demo stage sheet-stage">
      <div className="phone">
        <div className="phone-screen">
          <div className="phone-app">
            <img src="/art/kirchner-bellevue.jpg" alt="" className="phone-pic" draggable={false} />
            <b>Dance Hall Bellevue</b>
            <span>Print, 50 × 70 cm · €48</span>
            <button type="button" className="btn" onClick={() => setOpen(true)}>Choose size</button>
          </div>
          <BottomSheet open={open} onOpenChange={setOpen} title="Choose a size" contained>
            <h4 className="sheet-title">Choose a size</h4>
            <div className="sizes">
              {["S", "M", "L", "XL"].map((s) => <button key={s} type="button" className="chip" aria-pressed={size === s} onClick={() => setSize(s)}>{s}</button>)}
            </div>
            <p className="sheet-note">Drag the panel up for the details, or flick it down to close.</p>
            {["Printed on 300 g matte paper.", "Ships rolled in a tube within 3 days.", "Free returns for 30 days."].map((t) => <p key={t} className="sheet-line">{t}</p>)}
            <button type="button" className="btn sheet-done" onClick={() => setOpen(false)}>Add {size} to basket</button>
          </BottomSheet>
        </div>
      </div>
    </div>
  )
}
