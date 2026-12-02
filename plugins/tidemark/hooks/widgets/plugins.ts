// The plugins that marked themselves at SessionStart (`tidemark:plugin <name> <version> <root>`), each with
// its state: `↻` when the copy on disk is another version than the session loaded (restart to get it), `↑`
// when the latest release (option `latest`) is newer, `✗` for a name in `expect` that sent no mark. Names
// sharing a prefix up to a dash show it once: `vi voice code work↑0.2.1`. Hidden with no mark and no expected name.
import type { TidemarkPluginMark } from '../../types'
import { pluginDiskKey, pluginLatestKey } from '../probes'
import { distinct, labelled, opt, spaced, widget } from './kit'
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

type State = { name: string; mark?: string; version?: string; tier?: number }

function stateOf(input: WidgetInput, m: TidemarkPluginMark): State {
  const disk = input.probes[pluginDiskKey(m.name)]?.text
  const latest = input.probes[pluginLatestKey(m.name)]?.text
  if (disk && disk !== m.version) return { name: m.name, mark: '↻', version: disk, tier: 5 }
  if (latest && newer(latest, m.version)) return { name: m.name, mark: '↑', version: latest, tier: 5 }
  return { name: m.name }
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
    const states: State[] = [
      ...marks.map(m => stateOf(input, m)),
      ...expected.filter(n => !marks.some(m => m.name === n)).map((name): State => ({ name, mark: '✗', tier: 9 })),
    ]
    if (states.length === 0) return []
    const prefix = sharedPrefix(states.map(s => s.name))
    const head: Span | undefined = prefix ? { text: prefix.slice(0, -1), role: 'dim' } : undefined
    const span = (s: State, withVersion: boolean): Span => ({
      text: `${s.name.slice(prefix.length)}${s.mark ?? ''}${withVersion && s.version ? s.version : ''}`,
      ...(s.tier !== undefined && { tier: s.tier }),
    })
    const bad = states.filter(s => s.mark)
    const narrow = bad.length > 0 ? bad.map(s => span(s, false)) : [{ text: '✓', tier: 2 }]
    return distinct([
      spaced([head, ...states.map(s => span(s, true))]),
      spaced([head, ...states.map(s => span(s, false))]),
      spaced([head, ...narrow]),
    ]).map(v => labelled(plugins, input, v))
  },
})
