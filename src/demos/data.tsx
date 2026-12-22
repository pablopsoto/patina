// The live examples on the page. The data is made up; the components are the real ones people install.
import { useRef, useState, type ReactNode } from "react"
import { useTicker } from "./shared"
export { useTicker }
import { AnimatedTable, type Column } from "../../registry/animated-table"
import { BarRace, type Bar } from "../../registry/bar-race"
import { Leaderboard, type LeaderboardRow } from "../../registry/leaderboard"
import { LiveFeed, type FeedItem } from "../../registry/live-feed"
import { SortableList } from "../../registry/sortable-list"
import { MorphChart, type ChartPoint } from "../../registry/morph-chart"
import { NumberTicker } from "../../registry/number-ticker"

const pick = <T,>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)]
const between = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))


export function Pause({ paused, onChange }: { paused: boolean; onChange: (p: boolean) => void }) {
  return (
    <button type="button" className="chip" aria-pressed={paused} onClick={() => onChange(!paused)}>
      {paused ? "Play" : "Pause"} updates
    </button>
  )
}

// ---- Leaderboard: a week of pull requests merged, made up
const Avatar = ({ name, hue }: { name: string; hue: number }) => (
  <span className="avatar" data-hue={hue} aria-hidden="true">
    {name.split(" ").map((w) => w[0]).join("")}
  </span>
)
const PEOPLE: [string, string][] = [["Amara Okafor", "Lagos"], ["Jonas Berg", "Oslo"], ["Lucía Romero", "Valencia"], ["Kenji Watanabe", "Osaka"], ["Priya Nair", "Bengaluru"], ["Tom Becker", "Leipzig"], ["Sofia Rossi", "Turin"], ["Diego Alves", "Porto"]]
export function LeaderboardDemo({ big = false, children }: { big?: boolean; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const [rows, setRows] = useState<LeaderboardRow[]>(() => PEOPLE.map(([name, city], i) => ({ id: name, name, detail: city, avatar: <Avatar name={name} hue={i * 47} />, score: 1200 - i * 90 + between(0, 60) })))
  useTicker(box, 1500, () => setRows((rs) => rs.map((r) => (Math.random() < 0.45 ? { ...r, score: r.score + between(20, 160) } : r))), paused)
  return (
    <div ref={box} className={big ? "demo big" : "demo"}>
      <div className="demo-bar"><span>Points this week · sample data</span><Pause paused={paused} onChange={setPaused} /></div>
      <Leaderboard rows={rows} limit={big ? 6 : 8} />
      {children}
    </div>
  )
}

// ---- Table: open-source repositories, made up
type Repo = { id: string; name: string; language: string; stars: number; issues: number; week: number }
const REPOS: Repo[] = [
  ["quiet-grid", "TypeScript"], ["tidepool", "Rust"], ["papercut", "Go"], ["moss", "Python"], ["lantern-db", "Rust"], ["hush", "TypeScript"], ["orchard", "Python"], ["nimbus-ui", "TypeScript"],
].map(([name, language], i) => ({ id: name, name, language, stars: 4200 - i * 410 + between(0, 300), issues: between(4, 90), week: between(-40, 220) }))
const MORE: [string, string][] = [["brightline", "Go"], ["fernwood", "Kotlin"], ["saltmarsh", "Rust"], ["kite", "Swift"]]
const COLUMNS: Column<Repo>[] = [
  { key: "name", header: "Repository", cell: (r) => <b>{r.name}</b> },
  { key: "language", header: "Language" },
  { key: "stars", header: "Stars", align: "right", cell: (r) => r.stars.toLocaleString("en") },
  { key: "issues", header: "Open issues", align: "right" },
  { key: "week", header: "This week", align: "right", cell: (r) => <span style={{ color: r.week >= 0 ? "var(--up)" : "var(--down)" }}>{r.week >= 0 ? "+" : "−"}{Math.abs(r.week)}</span> },
]
export function TableDemo() {
  const box = useRef<HTMLDivElement>(null)
  const [rows, setRows] = useState(REPOS)
  const [q, setQ] = useState("")
  const [live, setLive] = useState(true)
  const nudge = () => setRows((rs) => rs.map((r) => (Math.random() < 0.4 ? { ...r, stars: r.stars + between(40, 700), week: r.week + between(-30, 120), issues: Math.max(0, r.issues + between(-3, 3)) } : r)))
  useTicker(box, 1800, nudge, !live)
  const left = MORE.filter(([n]) => !rows.some((r) => r.id === n))
  const query = q.trim().toLowerCase()
  return (
    <div ref={box} className="demo">
      <div className="demo-bar">
        <label className="search"><span className="sr">Filter</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by name or language" /></label>
        <span className="chips">
          <Pause paused={!live} onChange={(p) => setLive(!p)} />
          <button type="button" className="chip" disabled={!left.length} onClick={() => { const [name, language] = left[0]; setRows((rs) => [...rs, { id: name, name, language, stars: between(800, 5200), issues: between(2, 40), week: between(0, 400) }]) }}>Add a row</button>
        </span>
      </div>
      <p className="hint">Click a column to sort it.</p>
      <div className="scroll">
        <AnimatedTable rows={rows} columns={COLUMNS} rowKey={(r) => r.id} initialSort={{ key: "stars", dir: "desc" }} filter={query ? (r) => `${r.name} ${r.language}`.toLowerCase().includes(query) : undefined} />
      </div>
    </div>
  )
}

// ---- Bar race: visitors by country, made up
const COUNTRIES = ["🇧🇷 Brazil", "🇮🇳 India", "🇺🇸 United States", "🇩🇪 Germany", "🇯🇵 Japan", "🇳🇬 Nigeria", "🇪🇸 Spain", "🇲🇽 Mexico", "🇮🇩 Indonesia", "🇫🇷 France"]
export function BarDemo() {
  const box = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const [bars, setBars] = useState<Bar[]>(() => COUNTRIES.map((c, i) => ({ id: c, label: c, value: 900 - i * 70 + between(0, 80) })))
  useTicker(box, 1300, () => setBars((bs) => bs.map((b) => ({ ...b, value: Math.max(50, b.value + between(-60, 140)) }))), paused)
  return (
    <div ref={box} className="demo">
      <div className="demo-bar"><span>Visitors right now · sample data</span><Pause paused={paused} onChange={setPaused} /></div>
      <BarRace bars={bars} limit={7} size={26} />
    </div>
  )
}

// ---- Number ticker
export function TickerDemo() {
  const [revenue, setRevenue] = useState(48210.5)
  const [users, setUsers] = useState(18342)
  const [rate, setRate] = useState(0.034)
  return (
    <div className="demo">
      <div className="kpis">
        <div><span>Revenue today</span><NumberTicker className="kpi" value={revenue} format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }} locale="en-IE" /></div>
        <div><span>Active users</span><NumberTicker className="kpi" value={users} locale="en" /></div>
        <div><span>Conversion</span><NumberTicker className="kpi" value={rate} format={{ style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }} locale="en" /></div>
      </div>
      <div className="chips">
        <button type="button" className="chip" onClick={() => { setRevenue((v) => v + between(40, 900)); setUsers((v) => v + between(3, 60)) }}>New sale</button>
        <button type="button" className="chip" onClick={() => { setRevenue((v) => v * (1.4 + Math.random())); setUsers((v) => v * 3 + between(0, 999)) }}>Big day</button>
        <button type="button" className="chip" onClick={() => setRate(between(10, 90) / 1000)}>Change conversion</button>
      </div>
    </div>
  )
}

// ---- Live feed: things that happen in a small online shop, made up
const CITIES = ["Lisbon", "Nairobi", "Seoul", "Denver", "Kraków", "Lima", "Hanoi", "Bristol", "Accra", "Montreal"]
const KINDS = {
  order: ["€", 150, "New order"],
  signup: ["+", 215, "Sign-up"],
  refund: ["↩", 10, "Refund"],
  review: ["★", 45, "Review"],
} as const
type Kind = keyof typeof KINDS
const badge = (k: Kind, body: ReactNode) => {
  const [icon, hue] = KINDS[k]
  return <span className="event"><i style={{ background: `hsl(${hue} 90% 92%)`, color: `hsl(${hue} 70% 35%)` }} aria-hidden="true">{icon}</i><span>{body}</span></span>
}
const EVENT = (): [Kind, ReactNode] => {
  const city = pick(CITIES)
  // Orders come in bursts, the way they do after a newsletter goes out.
  const k = pick<Kind>(["order", "order", "order", "signup", "refund", "review"])
  const body = {
    order: <><b>New order</b> from {city} · €{between(12, 240)}</>,
    signup: <><b>Sign-up</b> from {city}</>,
    refund: <><b>Refund</b> requested · order #{between(1040, 1990)}</>,
    review: <><b>Review</b> · {"★".repeat(between(3, 5))} from {city}</>,
  }[k]
  return [k, badge(k, body)]
}
export function FeedDemo() {
  const box = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const n = useRef(0)
  const make = (): FeedItem => { const [group, content] = EVENT(); return { id: String(n.current++), group, content, time: new Date().toLocaleTimeString("en-GB") } }
  const [items, setItems] = useState<FeedItem[]>(() => Array.from({ length: 6 }, make))
  useTicker(box, 1700, () => setItems((xs) => [make(), ...xs].slice(0, 30)), paused)
  return (
    <div ref={box} className="demo">
      <div className="demo-bar"><span>Shop activity, sample data. Click a stack to open it.</span><Pause paused={paused} onChange={setPaused} /></div>
      <LiveFeed items={items} limit={6} summary={(g, count) => badge(g as Kind, <><b>{count} {KINDS[g as Kind][2].toLowerCase()}s</b> in a row</>)} />
    </div>
  )
}

const TASKS = [
  ["Ship the pricing page", "Design", "#ff7a45"],
  ["Answer the 12 support emails", "Support", "#3b6cff"],
  ["Review Ana's pull request", "Code", "#13b38b"],
  ["Book the team offsite", "Team", "#b05cff"],
  ["Write the changelog", "Writing", "#ffbf1f"],
] as const

export function SortDemo() {
  const [order, setOrder] = useState<string[]>(TASKS.map((t) => t[0]))
  return (
    <div className="demo stage sort-stage">
      <div className="sort-wrap">
        <SortableList
          items={TASKS.map(([t, tag, c]) => ({ id: t, label: t, content: <span className="task"><span>{t}</span><em style={{ background: `color-mix(in srgb, ${c} 18%, transparent)`, color: c }}>{tag}</em></span> }))}
          onReorder={setOrder}
        />
      </div>
      <p className="hint">Drag by the dots, or tab to them and use Space and the arrow keys. First up: <b>{order[0]}</b>.</p>
    </div>
  )
}

// ---- Morphing chart: a shop's sales over three periods, made up
const EUR: Intl.NumberFormatOptions = { style: "currency", currency: "EUR", maximumFractionDigits: 0 }
const points = (labels: string[], values: number[]): ChartPoint[] => labels.map((label, i) => ({ label, value: values[i] }))
const PERIODS: Record<string, ChartPoint[]> = {
  Day: points(Array.from({ length: 12 }, (_, i) => `${String(i * 2).padStart(2, "0")}:00`), [40, 22, 12, 30, 140, 310, 420, 365, 290, 380, 505, 260]),
  Week: points(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], [1840, 2120, 1960, 2480, 3310, 4020, 2774]),
  Month: points(Array.from({ length: 30 }, (_, i) => `${i + 1} Nov`), Array.from({ length: 30 }, (_, i) => Math.round(2100 + i * 34 + Math.sin(i * 0.9) * 620 + Math.cos(i * 2.3) * 240))),
  Year: points(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], [41200, 38600, 47900, 52400, 49800, 61300, 72800, 68100, 57400, 63900, 81200, 96500]),
}
export function ChartDemo() {
  const [period, setPeriod] = useState("Week")
  return (
    <div className="demo">
      <div className="demo-bar">
        <span>Sample data. Slide along the line.</span>
        <div className="chips">{Object.keys(PERIODS).map((p) => <button key={p} type="button" className="chip" aria-pressed={p === period} onClick={() => setPeriod(p)}>{p}</button>)}</div>
      </div>
      <MorphChart points={PERIODS[period]} label="Sales" format={EUR} locale="en-IE" />
    </div>
  )
}
