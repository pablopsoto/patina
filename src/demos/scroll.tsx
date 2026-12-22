import { useRef } from "react"
import { HorizontalScroll } from "../../registry/horizontal-scroll"
import { ReadingProgress } from "../../registry/reading-progress"
import { ScrollWords } from "../../registry/scroll-words"
import { StackingCards } from "../../registry/stacking-cards"
import { ART } from "./shared"

// These demos run on the page's own scroll, like they would on a real site: no box to scroll inside.
const HEADER = 76

export function WordsDemo() {
  return (
    <div className="demo stage page-scroll words-stage">
      <p className="hint">Keep scrolling the page: the words light up as you read down.</p>
      <ScrollWords className="words" text="We build tools for people who make things. Small teams, long projects, and the quiet satisfaction of something that works the same way every time you open it." />
    </div>
  )
}

const STEPS = [
  ["Connect", "Point it at your database. Nothing is copied.", "#ffd60a"],
  ["Ask", "Write a question in plain words or SQL.", "#8fd3ff"],
  ["Share", "Send a live link that keeps itself up to date.", "#b8f5c8"],
  ["Watch", "Get told when a number moves more than usual.", "#ffb3a7"],
]

export function StackDemo() {
  return (
    <div className="demo stage page-scroll">
      <p className="hint">Scroll the page: each card slides over the last and the deck piles up.</p>
      <StackingCards top={HEADER + 16} peek={12}>
        {STEPS.map(([t, d, c], i) => (
          <div key={t} className="stack-card" style={{ background: c }}>
            <span>{i + 1}</span>
            <h4>{t}</h4>
            <p>{d}</p>
          </div>
        ))}
      </StackingCards>
      <div className="tail short" />
    </div>
  )
}

export function HorizontalDemo() {
  return (
    <div className="demo page-scroll hz">
      <p className="hint hz-hint">Scroll inside the box: the row pins and slides sideways.</p>
      {/* Its own scroll box, so the demo stays a normal size. On a site you would let the page drive it. */}
      <div className="hz-box" tabIndex={0} role="region" aria-label="Horizontal scroll demo">
      <HorizontalScroll panel="min(64%, 340px)" gap={16}>
        {ART.slice(0, 6).map((src) => <img key={src} src={src} alt="" className="hz-pic" draggable={false} />)}
      </HorizontalScroll>
      </div>
    </div>
  )
}

const ARTICLE = [
  "Van Gogh painted more than thirty self-portraits, most of them in two years in Paris, because a model cost money and a mirror did not.",
  "The one in this collection was painted in 1889 in Saint-Rémy. The background swirls in the same blue as the jacket, so the head seems to float.",
  "Look at where the strokes change direction. Around the face they follow the form; behind it they turn into a current that carries the eye round.",
  "That is the same job motion does in an interface. A movement says where something came from and where your attention should go next.",
  "Used badly, it is decoration: things that bounce because they can. Used well, nobody notices it, they just never feel lost.",
  "A progress bar like the one above is the smallest version of that idea. It answers one question, how much is left, without being asked.",
  "It measures the article, not the page, so the footer and the comments below don't count towards your reading time.",
]

export function ProgressDemo() {
  const article = useRef<HTMLElement>(null)
  return (
    <div className="demo stage page-scroll">
      <ReadingProgress target={article} top={HEADER - 14} />
      <article ref={article} className="article">
        <h4>Why the background swirls</h4>
        {ARTICLE.map((t) => <p key={t}>{t}</p>)}
      </article>
    </div>
  )
}
