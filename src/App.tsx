import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react"
import { PACKS, type Entry, type Pack } from "../registry/catalog"
import { ThemeReveal } from "../registry/theme-reveal"
import { DEMOS } from "./demos"
import { propsOf } from "./props"
import { Hero } from "./hero"
import { LensTile, TILES } from "./tiles"

// The source of every piece, loaded only when someone opens Props or Code.
const SOURCE = import.meta.glob<string>("../registry/*.{ts,tsx}", { query: "?raw", import: "default" })
const loaded = new Map<string, string>()
function useCode(files: string[], want: boolean) {
  const [, redraw] = useState(0)
  useEffect(() => {
    if (!want) return
    const missing = files.filter((f) => !loaded.has(f))
    if (missing.length) Promise.all(missing.map(async (f) => loaded.set(f, await SOURCE[`../registry/${f}`]()))).then(() => redraw((n) => n + 1))
  }, [files, want])
  return (file: string) => loaded.get(file) ?? ""
}

// ---- A tiny router: "/" is the collection, "/<pack>/" is a pack, "#<piece>" scrolls to a piece.
const packFrom = (path: string) => PACKS.find((p) => path.replace(/\/+$/, "") === `/${p.id}`)
function usePath() {
  const [path, setPath] = useState(location.pathname)
  useEffect(() => {
    const on = () => setPath(location.pathname)
    addEventListener("popstate", on)
    return () => removeEventListener("popstate", on)
  }, [])
  return path
}
function go(e: MouseEvent<HTMLAnchorElement>) {
  const a = e.currentTarget
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || a.origin !== location.origin) return
  e.preventDefault()
  if (a.pathname + a.hash === location.pathname + location.hash) return
  history.pushState(null, "", a.pathname + a.hash)
  dispatchEvent(new PopStateEvent("popstate"))
  requestAnimationFrame(() => {
    const target = a.hash && document.getElementById(a.hash.slice(1))
    if (target) target.scrollIntoView()
    else scrollTo({ top: 0 })
  })
}
const Link = ({ href, children, ...rest }: { href: string; children: ReactNode; className?: string; "aria-current"?: "page"; "data-pack"?: string }) => (
  <a href={href} onClick={go} {...rest}>{children}</a>
)

function Copy({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className="copy"
      onClick={async () => {
        try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1600) } catch { /* the text is on screen to select */ }
      }}
    >
      {done ? "Copied" : label}
    </button>
  )
}

type Tab = "install" | "props"
const TABS: [Tab, string][] = [["install", "Install"], ["props", "Props"]]

/** Prompt copies straight to the clipboard: the label rolls to a tick, and a note rises from the pill. */
function PromptButton({ text }: { text: string }) {
  const [done, setDone] = useState(0)
  return (
    <>
      <button
        type="button"
        className="prompt-btn"
        data-done={done > 0}
        aria-label={done ? "Prompt copied" : "Copy the prompt"}
        onClick={async () => {
          try { await navigator.clipboard.writeText(text) } catch { /* nothing to show if the clipboard is blocked */ }
          const id = Date.now(); setDone(id); setTimeout(() => setDone((d) => (d === id ? 0 : d)), 2200)
        }}
      >
        <span className="roll" aria-hidden="true">
          <span>Prompt</span>
          <span><svg viewBox="0 0 16 16"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" /></svg>Copied</span>
        </span>
      </button>
      {done > 0 && <span key={done} className="prompt-note" role="status">Prompt copied. Paste it into Claude, ChatGPT or Cursor.</span>}
    </>
  )
}

/**
 * One piece, framed as a window of glass. The demo sits in the window; a pill floats across its lower
 * edge with the three ways to take it. Code turns the window round to the source, at the same size.
 */
function Work({ e }: { e: Entry }) {
  const [tab, setTab] = useState<Tab | null>(null)
  const [side, setSide] = useState<"front" | "back">("front")
  const [three, setThree] = useState(false)
  const [file, setFile] = useState(e.files[0])
  const code = useCode(e.files, tab === "props" || side === "back")
  const command = `npx shadcn@latest add ${location.origin}/r/${e.name}.json`
  const turn = () => {
    // 3D is on only for the turn and while the back shows: a perspective would trap fixed toasts and cursors.
    setThree(true)
    requestAnimationFrame(() => requestAnimationFrame(() => setSide((s) => (s === "front" ? "back" : "front"))))
  }
  return (
    <div className="work">
      <div className="ring">
        <div className="turn" data-side={side} data-3d={three ? "" : undefined}
          onTransitionEnd={(ev) => { if (ev.target === ev.currentTarget.firstChild && side === "front") setThree(false) }}>
          <div className="turn-in">
            <div className="face front" inert={side === "back" ? true : undefined}>
              <div className="pane">
                <div className="titlebar" aria-hidden="true"><i /><i /><i /><em>{e.files[0]}</em></div>
                <div className="stage-wrap">{DEMOS[e.name]()}</div>
              </div>
            </div>
            <div className="face back" inert={side === "front" ? true : undefined}>
              <div className="back-bar">
                <div className="files">
                  {e.files.map((f) => <button key={f} type="button" aria-pressed={file === f} onClick={() => setFile(f)}>{f}</button>)}
                </div>
                <Copy text={code(file)} label={`Copy ${file}`} />
              </div>
              <pre tabIndex={0}><code>{code(file)}</code></pre>
            </div>
          </div>
        </div>
      </div>
      <div className="pill" role="toolbar" aria-label={`Get the ${e.title}`}>
        {TABS.map(([t, label]) => (
          <button key={t} type="button" aria-pressed={tab === t} aria-controls={`${e.name}-panel`} onClick={() => setTab(tab === t ? null : t)}>{label}</button>
        ))}
        <PromptButton text={e.prompt} />
        <button type="button" className="code-btn" aria-pressed={side === "back"} onClick={turn}>{side === "back" ? "Preview" : "</> Code"}</button>
        <span className="sep" aria-hidden="true" />
        <Copy text={command} label="Copy install" />
      </div>
      <div className="drawer2" data-open={tab !== null} id={`${e.name}-panel`}>
        <div>
          <div className="panel">
            {tab === "install" && (
              <>
                <p>In a project with React 19 and shadcn/ui, run:</p>
                <div className="cmd"><code>{command}</code><Copy text={command} /></div>
                <p>It adds {e.files.map((f, i) => <span key={f}>{i ? (i === e.files.length - 1 ? " and " : ", ") : ""}<code>{f}</code></span>)} to <code>components/patina</code>. No other packages, and no Tailwind needed. Without shadcn, copy the same files from Code.</p>
              </>
            )}
            {tab === "props" && (() => {
              const props = propsOf(code(e.files[0]))
              return props.length ? (
                <div className="props-wrap">
                  <table className="props">
                    <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>What it does</th></tr></thead>
                    <tbody>
                      {props.map((p) => (
                        <tr key={p.name}>
                          <td><code>{p.name}</code>{!p.optional && <span className="req" title="Required">required</span>}</td>
                          <td><code>{p.type}</code></td>
                          <td>{p.fallback ? <code>{p.fallback}</code> : "—"}</td>
                          <td>{p.doc || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p>This piece takes the usual props of the element it renders. See Code.</p>
            })()}
          </div>
        </div>
      </div>
    </div>
  )
}

function Header({ pack }: { pack?: Pack }) {
  // On small screens the packs scroll sideways: bring the current one into view.
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>(".packnav"), a = nav?.querySelector<HTMLElement>("[aria-current=page]")
    if (nav && a) nav.scrollLeft = a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2
  }, [pack])
  const [stuck, setStuck] = useState(false)
  const nav = useRef<HTMLElement>(null)
  // One indicator slides to the current pack instead of each link switching its own background.
  useLayoutEffect(() => {
    const n = nav.current, ind = n?.querySelector<HTMLElement>(".nav-ind")
    if (!n || !ind) return
    const place = () => {
      const cur = n.querySelector<HTMLElement>("[aria-current=page]")
      if (!cur) { ind.style.opacity = "0"; return }
      ind.style.opacity = "1"
      ind.style.width = `${cur.offsetWidth}px`
      ind.style.transform = `translateX(${cur.offsetLeft}px)`
    }
    if (!ind.dataset.ready) { ind.style.transition = "none"; place(); ind.offsetWidth; ind.style.transition = ""; ind.dataset.ready = "1" }
    else place()
    const ro = new ResizeObserver(place)
    ro.observe(n)
    n.addEventListener("scroll", place, { passive: true })
    return () => { ro.disconnect(); n.removeEventListener("scroll", place) }
  }, [pack])
  useEffect(() => {
    const on = () => setStuck(scrollY > 8)
    on(); addEventListener("scroll", on, { passive: true })
    return () => removeEventListener("scroll", on)
  }, [])
  return (
    <header className="top" data-stuck={stuck} data-nav="liquid">
      <Link href="/" className="logo"><i /><i /><i />Patina</Link>
      <nav aria-label="Packs" className="packnav" ref={nav} data-style="liquid">
        <span className="nav-ind" aria-hidden="true" />
        {PACKS.map((p) => <Link key={p.id} href={`/${p.id}/`} data-pack={p.id} aria-current={p === pack ? "page" : undefined}>{p.title}</Link>)}
      </nav>
      <div className="top-end">
        <GitHubLink />
        <ThemeReveal className="theme" />
      </div>
    </header>
  )
}

const REPO = "pablopsoto/patina"

/** A plain link to the repository. A star count can come later, once there are stars to show. */
function GitHubLink() {
  return (
    <a className="gh" href={`https://github.com/${REPO}`} target="_blank" rel="noopener" aria-label="Patina on GitHub">
      <svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" /></svg>
      <span>GitHub</span>
    </a>
  )
}

function Home() {
  return (
    <>
      <Hero go={go} />
      <section id="packs" className="tiles-wrap" aria-labelledby="packs-title">
        <h2 id="packs-title" className="tiles-title">Seven packs</h2>
        <div className="tiles">
          <article className="tile tile--lens">
            <div className="tile-preview"><LensTile /></div>
            <div className="tile-text">
              <h3><Link href="/cursor/#glass-lens">Glass lens</Link></h3>
              <p>A lens that magnifies whatever is under it and bends the edges like real glass. Move over the painting.</p>
              <p className="count">In Cursor and hover</p>
            </div>
          </article>
          {PACKS.map((p) => (
            <article key={p.id} className={`tile tile--${p.id}`} data-pack={p.id}>
              <div className="tile-preview">{TILES[p.id]()}</div>
              <div className="tile-text">
                <h3><Link href={`/${p.id}/`}>{p.title}</Link></h3>
                <p>{p.line}</p>
                <p className="count">{p.entries.length} pieces</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}

// One background for the whole site: soft blobs of colour, blurred, drifting and turning slowly.
function Aura() {
  return <div className="aura" aria-hidden="true"><i /><i /><i /><i /><i /></div>
}

function PackPage({ pack }: { pack: Pack }) {
  const i = PACKS.indexOf(pack)
  const next = PACKS[(i + 1) % PACKS.length]
  useEffect(() => { document.title = `${pack.title}, free React components. Patina` }, [pack])
  // A link straight to a piece (/micro/#code-input): the demos load after the page and push things down,
  // so hold the piece in place until they have settled or the visitor scrolls.
  useEffect(() => {
    const target = location.hash && document.getElementById(location.hash.slice(1))
    if (!target) return
    const hold = () => target.scrollIntoView({ behavior: "instant" })
    const ro = new ResizeObserver(hold)
    const stop = () => { ro.disconnect(); clearTimeout(t); for (const e of ["wheel", "touchstart", "keydown", "pointerdown"]) removeEventListener(e, stop) }
    const t = setTimeout(stop, 2500)
    for (const e of ["wheel", "touchstart", "keydown", "pointerdown"]) addEventListener(e, stop, { passive: true })
    ro.observe(target.parentElement!)
    hold()
    return stop
  }, [pack])
  return (
    <div className="pack" data-pack={pack.id}>
      <section className="pack-head">
        <p className="pack-count">Pack {i + 1} of {PACKS.length}, {pack.entries.length} pieces</p>
        <h1>{pack.title}</h1>
        <p className="pack-line">{pack.line}</p>
        <nav aria-label={`Pieces in ${pack.title}`} className="jump">
          {pack.entries.map((e) => <a key={e.name} href={`#${e.name}`} className="chip">{e.title}</a>)}
        </nav>
      </section>
      <main>
        {pack.entries.map((e, n) => (
          <section key={e.name} id={e.name} className="piece" aria-labelledby={`${e.name}-title`}>
            <div className="about">
              <span className="piece-n" aria-hidden="true">{String(n + 1).padStart(2, "0")}</span>
              <h2 id={`${e.name}-title`}>{e.title}</h2>
              <p>{e.pitch}</p>
              <h3>Good for</h3>
              <ul className="uses">{e.uses.map((u) => <li key={u}>{u}</li>)}</ul>
            </div>
            <Work e={e} />
          </section>
        ))}
      </main>
      <Link href={`/${next.id}/`} className="next">
        <span>Next pack</span>
        <b>{next.title}</b>
        <span>{next.line}</span>
      </Link>
    </div>
  )
}

function NotFound() {
  return (
    <section className="pack-head">
      <h1>Nothing here</h1>
      <p>This address doesn't match any pack. <Link href="/">See all packs</Link>.</p>
    </section>
  )
}

export function App() {
  const path = usePath()
  const pack = packFrom(path)
  const home = path === "/" || path === "/index.html"
  useEffect(() => { if (home) document.title = "Patina, free React components that move well" }, [home])
  return (
    <>
      <Aura />
      <Header pack={pack} />
      {home ? <Home /> : pack ? <PackPage key={pack.id} pack={pack} /> : <NotFound />}
      <footer className="foot">
        <p className="foot-mark" aria-hidden="true"><i /><i /><i />Patina</p>
        <p>Made by <a href="https://pablopsoto.dev" target="_blank" rel="noopener"><b>Pablo Pérez</b> — @pablopsoto</a>. Free and open source under the <a href="https://github.com/pablopsoto/patina/blob/main/LICENSE" target="_blank" rel="noopener">MIT licence</a>, on <a href="https://github.com/pablopsoto/patina" target="_blank" rel="noopener">GitHub</a>.</p>
        <p className="credit">Paintings in the demos are public domain, from the open collections of the <a href="https://www.nga.gov/open-access-images.html" target="_blank" rel="noopener">National Gallery of Art</a> and the <a href="https://www.kansallisgalleria.fi/en" target="_blank" rel="noopener">Finnish National Gallery</a>. More on <a href="https://open-wall.pablopsoto.dev" target="_blank" rel="noopener">Open Wall</a>.</p>
      </footer>
    </>
  )
}
