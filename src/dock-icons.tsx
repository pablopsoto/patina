// The icons in the dock, on the home page and in its demo: a white shape on a coloured tile.
const SHAPES: [string, string, string, string, string][] = [
  ["files", "Files", "#5cc4ff", "#1573e6", "M10 19a3 3 0 0 1 3-3h6l3 3.5h13a3 3 0 0 1 3 3V33a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z"],
  ["mail", "Mail", "#7d8bff", "#4338ca", "M11 14h26a3 3 0 0 1 2.4 1.2L24 26.5 8.6 15.200A3 3 0 0 1 11 14zM8 18.800l16 11.7 16-11.700V31a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z"],
  ["notes", "Notes", "#ffd95a", "#f59e0b", "M15 10h18a3 3 0 0 1 3 3v15l-9 10H15a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3zm2.5 7.500v3h13v-3zm0 6.500v3h9v-3z"],
  ["music", "Music", "#ff7a9a", "#e11d48", "M19 13.5 36 10v20.500a4.5 4.5 0 1 1-3-4.200V17l-11 2.300v14.200a4.5 4.5 0 1 1-3-4.200z"],
  ["maps", "Maps", "#5fe0a0", "#0f9f5f", "M24 9a10.5 10.5 0 0 1 10.5 10.500C34.5 27 24 39 24 39S13.5 27 13.5 19.500A10.5 10.5 0 0 1 24 9zm0 6.500a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"],
  ["terminal", "Terminal", "#4b5260", "#14171c", "M12.5 15.5 21 24l-8.5 8.5-2.5-2.5 6-6-6-6zM23 30h15v3.500H23z"],
  ["charts", "Charts", "#ffa564", "#ea580c", "M11 26h6v11h-6zm10-9h6v20h-6zm10-6h6v26h-6z"],
]

export const APPS = SHAPES.map(([id, label, a, b, d]) => ({
  id, label,
  icon: <svg viewBox="0 0 48 48"><defs><linearGradient id={`app-${id}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs><rect width="48" height="48" rx="12" fill={`url(#app-${id})`} /><rect x=".5" y=".5" width="47" height="47" rx="11.5" fill="none" stroke="#fff" strokeOpacity=".28" /><path d={d} fill="#fff" fillRule="evenodd" /></svg>,
}))
