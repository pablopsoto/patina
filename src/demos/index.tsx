import { lazy, Suspense, type ComponentType, type ReactNode } from "react"

// Each pack's demos live in their own file and load only when that pack is opened.
const packs = {
  backgrounds: () => import("./backgrounds"),
  cursor: () => import("./cursor"),
  data: () => import("./data"),
  micro: () => import("./micro"),
  scroll: () => import("./scroll"),
  text: () => import("./text"),
  transitions: () => import("./transitions"),
} as const

const WHERE: Record<string, [keyof typeof packs, string]> = {
  "morph-chart": ["data", "ChartDemo"], leaderboard: ["data", "LeaderboardDemo"], "animated-table": ["data", "TableDemo"], "bar-race": ["data", "BarDemo"], "number-ticker": ["data", "TickerDemo"], "live-feed": ["data", "FeedDemo"], "sortable-list": ["data", "SortDemo"],
  "live-pill": ["micro", "PillDemo"], "morph-button": ["micro", "MorphDemo"], "toast-stack": ["micro", "ToastDemo"], "hold-to-confirm": ["micro", "HoldDemo"], "copy-button": ["micro", "CopyDemo"], "scrub-number": ["micro", "ScrubDemo"], "squish-switch": ["micro", "SwitchDemo"], "code-input": ["micro", "CodeDemo"],
  "proximity-type": ["text", "ProximityDemo"], "scramble-text": ["text", "ScrambleDemo"], "blur-reveal": ["text", "BlurDemo"], "split-flap": ["text", "FlapDemo"],
  "halftone-field": ["backgrounds", "HalftoneDemo"], "mesh-gradient": ["backgrounds", "MeshDemo"], "film-grain": ["backgrounds", "GrainDemo"], "ascii-image": ["backgrounds", "AsciiDemo"],
  "spotlight-card": ["cursor", "SpotlightDemo"], "glass-lens": ["cursor", "LensDemo"], magnetic: ["cursor", "MagneticDemo"], "holo-card": ["cursor", "HoloDemo"], dock: ["cursor", "DockDemo"], "compare-slider": ["cursor", "CompareDemo"],
  "scroll-words": ["scroll", "WordsDemo"], "stacking-cards": ["scroll", "StackDemo"], "horizontal-scroll": ["scroll", "HorizontalDemo"], "reading-progress": ["scroll", "ProgressDemo"],
  "theme-reveal": ["transitions", "ThemeDemo"], "sliding-tabs": ["transitions", "TabsDemo"], "expand-card": ["transitions", "ExpandDemo"], accordion: ["transitions", "AccordionDemo"], "pop-dialog": ["transitions", "PopDemo"], "command-palette": ["transitions", "PaletteDemo"], "bottom-sheet": ["transitions", "SheetDemo"],
}

const cache = new Map<string, ComponentType>()
function demo(name: string) {
  if (!cache.has(name)) {
    const [pack, exp] = WHERE[name]
    cache.set(name, lazy(() => packs[pack]().then((m) => ({ default: (m as unknown as Record<string, ComponentType>)[exp] }))))
  }
  return cache.get(name)!
}

/** The live example for each piece, by its catalog name. */
export const DEMOS: Record<string, () => ReactNode> = Object.fromEntries(
  Object.keys(WHERE).map((name) => [name, () => { const D = demo(name); return <Suspense fallback={<div className="demo stage demo-wait" />}><D /></Suspense> }]),
)
