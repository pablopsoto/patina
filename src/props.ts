// Reads a component's props straight from its source, so the table on the site can never drift from the code:
// the Props type gives names, types and the /** comments */, the function's defaults give the default values.
export type Prop = { name: string; type: string; optional: boolean; doc: string; fallback?: string }

export function propsOf(source: string, component?: string): Prop[] {
  const block = source.match(/type Props(?:<\w+>)? = (?:[A-Za-z<>]+ & )?\{([\s\S]*?)\n\}/)
  if (!block) return []
  const props: Prop[] = []
  let doc = ""
  for (const raw of block[1].split("\n")) {
    const line = raw.trim()
    const c = line.match(/^\/\*\*\s*(.*?)\s*\*\/$/)
    if (c) { doc = c[1]; continue }
    const m = line.match(/^([A-Za-z_]\w*)(\?)?:\s*(.+?)\s*$/)
    if (m) { props.push({ name: m[1], optional: !!m[2], type: m[3], doc }); doc = "" }
  }
  // Defaults from the exported function's destructuring: `export function Name({ a = 1, b, ... }`.
  const fn = component ? source.match(new RegExp(`export function ${component}\\(\\{([^}]*)\\}`)) : source.match(/export function [A-Z]\w*(?:<\w+>)?\(\{([^}]*)\}/)
  if (fn) for (const part of fn[1].split(/,(?![^[(]*[\])])/)) {
    const d = part.trim().match(/^(\w+)(?::\s*\w+)?\s*=\s*(.+)$/)
    const p = d && props.find((x) => x.name === d[1])
    if (p) p.fallback = d![2].trim()
  }
  return props
}
