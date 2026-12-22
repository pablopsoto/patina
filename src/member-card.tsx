// The metal member card: in the hero and in the Holo card demo.
import { HoloCard } from "../registry/holo-card"

// An engraved rosette, like the guilloché on banknotes: many thin ellipses turned around one centre.
const ROSETTE = Array.from({ length: 60 }, (_, i) => `<ellipse cx="200" cy="200" rx="190" ry="22" transform="rotate(${i * 3} 200 200)"/>`).join("")
const ROSETTE_URL = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="none" stroke="#000" stroke-width=".7">${ROSETTE}</svg>`)}")`

const Chip = () => (
  <svg className="pc-chip" viewBox="0 0 50 38" aria-hidden="true">
    <defs><linearGradient id="pc-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f6e3a1" /><stop offset=".5" stopColor="#c9a24a" /><stop offset="1" stopColor="#f2d98a" /></linearGradient></defs>
    <rect x=".5" y=".5" width="49" height="37" rx="7" fill="url(#pc-gold)" stroke="#9c7a2c" strokeWidth=".8" />
    <path d="M0 13h15M0 25h15M35 13h15M35 25h15M15 0v38M35 0v38M15 19h20M25 0v8M25 30v8" stroke="#8a6a24" strokeWidth=".9" fill="none" opacity=".7" />
    <rect x="15" y="8" width="20" height="22" rx="4" fill="none" stroke="#8a6a24" strokeWidth=".9" opacity=".7" />
  </svg>
)

export function MemberCard({ finish }: { finish: string }) {
  return (
    <HoloCard className="pc" data-finish={finish} max={12}>
      <div className="pc-face" data-holo="metal">
        <span className="pc-rosette" data-holo="etch" style={{ ["--etch-mask" as string]: ROSETTE_URL }} aria-hidden="true" />
        <div className="pc-row">
          <span className="pc-logo"><i /><i /><i />Patina</span>
          <span className="pc-tier">Member</span>
        </div>
        <div className="pc-mid">
          <Chip />
          <svg className="pc-wave" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M8 8.5a5 5 0 0 1 0 7M11.5 6a8.5 8.5 0 0 1 0 12M15 3.5a12 12 0 0 1 0 17" /></svg>
          <span className="pc-holo" data-holo="rainbow" aria-hidden="true"><i /><i /><i /></span>
        </div>
        <p className="pc-num">4821 0736 5519 0412</p>
        <div className="pc-row pc-bottom">
          <span><small>Member</small>Alex Rivera</span>
          <span><small>Since</small>03/24</span>
        </div>
      </div>
    </HoloCard>
  )
}
