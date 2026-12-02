// The plugins that marked themselves at SessionStart (`tidemark:plugin <name> <version> <root>`) as a traffic
// light per plugin: `vi ●voice ●code ●work↑0.2.2`, narrowest `vi ●●●`. Yellow says `↻` when the copy on disk is
// another version than the session loaded or is gone (restart to get it), `↑` when the release at `latest` is
// newer; red `✗` is a name in `expect` that sent no mark. Hidden with no mark and no expected name.
import type { TidemarkPluginMark } from '../../types'
import { pluginDiskKey, pluginLatestKey } from '../probes'
import { distinct, labelled, opt, widget } from './kit'
import type { Span, WidgetInput } from './kit'

// Whether version `a` is newer than `b`, part by part, numbers as numbers (`0.10.0` over `0.9.1`).
export function newer(a: string, b: string): boolean {
  const pa = a.split(/[.+-]/)
  const pb = b.split(/[.+-]/)
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i] ?? '0'
    const y = pb[i] ?? '0'
    if (x === y) continue
    const nx = Number(x)
    const ny = Number(y)
    return Number.isInteger(nx) && Number.isInteger(ny) ? nx > ny : x > y
  }
  return false
}

// A plugin's light: green when checked and current, yellow when a restart or an update is due, red when an
// expected plugin sent no mark, grey (dim) while a check has not come back. `mark` and `version` say why yellow.
type Light = 'green' | 'yellow' | 'red' | 'grey'
type State = { name: string; light: Light; mark?: string; version?: string }
const DOT: Record<Light, Span> = { green: { text: '●', tier: 2 }, yellow: { text: '●', tier: 5 }, red: { text: '●', tier: 9 }, grey: { text: '●', role: 'dim' } }

function stateOf(input: WidgetInput, m: TidemarkPluginMark, checksLatest: boolean): State {
  const disk = input.probes[pluginDiskKey(m.name)]
  const latest = input.probes[pluginLatestKey(m.name)]
  // A folder gone since the start: a sync put the new copy elsewhere, so a restart picks it up.
  if (disk?.error) return { name: m.name, light: 'yellow', mark: '↻' }
  if (disk?.text && disk.text !== m.version) return { name: m.name, light: 'yellow', mark: '↻', version: disk.text }
  if (latest?.text && newer(latest.text, m.version)) return { name: m.name, light: 'yellow', mark: '↑', version: latest.text }
  const checked = !!disk?.text && (!checksLatest || (!!latest?.text && !latest.error))
  return { name: m.name, light: checked ? 'green' : 'grey' }
}

// The prefix up to the first dash, when every name has the same one and more is left of each.
function sharedPrefix(names: string[]): string {
  const p = /^[^-]+-/.exec(names[0] ?? '')?.[0]
  return p && names.length > 1 && names.every(n => n.startsWith(p) && n.length > p.length) ? p : ''
}

export const plugins = widget('plugins', {
  title: 'Plugins',
  defaultPriority: 30,
  labels: { text: null, nerd: '' },
  render(input) {
    const marks = input.snap.plugins ?? []
    const expected = opt<string[]>(plugins, input, 'expect')
    const checksLatest = /^https:\/\//i.test(opt<string>(plugins, input, 'latest').trim())
    const states: State[] = [
      ...marks.map(m => stateOf(input, m, checksLatest)),
      ...expected.filter(n => !marks.some(m => m.name === n)).map((name): State => ({ name, light: 'red', mark: '✗' })),
    ]
    if (states.length === 0) return []
    const prefix = sharedPrefix(states.map(s => s.name))
    const head: Span[] = prefix ? [{ text: prefix.slice(0, -1), role: 'dim' }] : []
    // Each plugin as its dot and name; the widest also says why a light is yellow or red.
    const named = (why: boolean) => states.flatMap((s, i): Span[] => [
      { ...DOT[s.light], text: `${i === 0 && !prefix ? '' : ' '}●` },
      { text: `${s.name.slice(prefix.length)}${why ? `${s.mark ?? ''}${s.version ?? ''}` : ''}` },
    ])
    const dots: Span[] = states.map((s, i) => ({ ...DOT[s.light], text: i === 0 && prefix ? ' ●' : '●' }))
    return distinct([[...head, ...named(true)], [...head, ...named(false)], [...head, ...dots]]).map(v => labelled(plugins, input, v))
  },
})
