import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Level, Plan, PlanTask } from '../types'

// Kawka's Rules progress band: a row above the prompt with the jackdaw icon, the plan's title, a progress bar and
// "done/total · Z-level of the current task". Claude reports the plan with the `progress` tool (see the task-routing
// skill); running subagents are counted from Agent calls. Desktop draws one SVG row; the terminal draws text.

const plan = atom({ plugin: 'kawkas-rules', key: 'plan' } as const, null)

const TOOL = 'mcp__kawkas-rules__progress'
const LEVELS: readonly string[] = ['Z0', 'Z1', 'Z2', 'Z3', 'Z4', 'Z5']
// What a call may ask the band to draw is bounded here: the schema is advice to the model, not a check.
const MAX_TASKS = 50
const MAX_TITLE = 120
// Added to the tool's answer when a new plan is reported (step 0 of the task-routing skill).
const LIMITS_REMINDER = ' (new plan: if you have not checked the usage limits yet, do it before starting agents - task-routing, section 3)'

const YELLOW = '#F4C44E'
const BAR = '#E2A92B'
const DONE = '#5FBF8F'
const INK = '#1E1E22'
const FONT = "-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',sans-serif"

type ProgressInput = {
  title?: string
  tasks?: { title?: string; level?: string }[]
  done?: number
  finished?: boolean
}

const clip = (s: string, max: number): string => (s.length > max ? s.slice(0, Math.max(1, max - 1)) + '…' : s)
const xml = (s: string): string =>
  s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c)

const levelOf = (v: unknown): Level => {
  const t = String(v ?? '').trim().toUpperCase()
  return (LEVELS.includes(t) ? t : '') as Level
}

const blank = (): Plan => ({ title: "Kawka's Rules", tasks: [], total: 0, done: 0, running: 0, isFinished: false })

const isNewPlan = (prev: Plan | null, input: ProgressInput): boolean =>
  !prev || prev.isFinished || (input.title !== undefined && clip(input.title.trim(), MAX_TITLE) !== prev.title)

const merge = (prev: Plan | null, input: ProgressInput): Plan => {
  const base = isNewPlan(prev, input) || !prev ? blank() : prev
  const tasks: PlanTask[] = input.tasks
    ? input.tasks
        .filter(t => t.title?.trim())
        .slice(0, MAX_TASKS)
        .map(t => ({ title: clip((t.title ?? '').trim(), MAX_TITLE), level: levelOf(t.level) }))
    : base.tasks
  const total = tasks.length || base.total
  const done = Math.min(total || Infinity, Math.max(0, Math.round(input.done ?? base.done)))
  const isFinished = input.finished === true
  return {
    ...base,
    title: clip(input.title?.trim() || base.title, MAX_TITLE),
    tasks,
    total,
    done: isFinished ? total : done,
    isFinished,
  }
}

const ratio = (p: Plan): number => (p.isFinished ? 1 : p.total ? p.done / p.total : 0)

// The task being worked on: the first one not yet done.
const current = (p: Plan): PlanTask | undefined => (p.isFinished ? undefined : p.tasks[p.done])

const label = (p: Plan): string => {
  if (p.isFinished) return '✓'
  if (!p.total) return p.running ? `${p.running} ⟳` : '…'
  const lvl = current(p)?.level
  return `${p.done}/${p.total}${lvl ? ' · ' + lvl : ''}`
}

// Rough width of system UI text, good enough to size the title's slot.
const textWidth = (s: string, size: number): number =>
  [...s].reduce((w, ch) => w + size * (/[\s.,:;'|!il1()[\]]/.test(ch) ? 0.3 : /[A-ZĄĆĘŁŃÓŚŹŻmw@%]/.test(ch) ? 0.72 : 0.56), 0)

const fitText = (s: string, size: number, maxW: number): string => {
  if (textWidth(s, size) <= maxW) return s
  let out = ''
  for (const ch of s) {
    if (textWidth(out + ch + '…', size) > maxW) break
    out += ch
  }
  return out + '…'
}

// Pixel-art jackdaw (12x12), one letter per pixel: k body, g grey nape, w eye, y beak, . empty.
const SPRITE = [
  '....kkk.....',
  '...kkkkk....',
  '..gggkkkk...',
  '..ggkkwkyyy.',
  '..gkkkkkyy..',
  '.kkkkkkk....',
  '.kkkkkkkk...',
  '..kkkkkkk...',
  '...kkkkk....',
  '....k.k.....',
  '....k.k.....',
  '...kk.kk....',
]
const PIX: Record<string, string> = { k: INK, g: '#80848E', w: '#ECF0F5', y: '#F08A2B' }
// The leg rows of the sprite; the left leg is columns 0-4, the right one 5-11.
const LEG_ROW = 9
const LEG_SPLIT = 5

// The beak's rows of the sprite: the upper mandible, then the lower one.
const BEAK_UP_ROW = 3
const BEAK_LOW_ROW = 4

type Pose = 'run' | 'end' | 'still'

// The jackdaw on its yellow tile. While work is in progress (`run`) it hops in place, steps right, turns and steps
// left, with its legs taking turns; when the job is finished (`end`) it pops forward once and opens its beak three
// times, like the bird of a cuckoo clock, then stands still. Whole pixels only (steps(1)), like the Claude crab.
const jackdaw = (x: number, y: number, size: number, pose: Pose): string => {
  const c = size / 12
  const body: string[] = []
  const legA: string[] = []
  const legB: string[] = []
  const beakUp: string[] = []
  const beakLow: string[] = []
  SPRITE.forEach((row, r) => [...row].forEach((ch, i) => {
    const fill = PIX[ch]
    if (!fill) return
    const px = `<rect x="${x + i * c}" y="${y + r * c}" width="${c}" height="${c}" fill="${fill}"/>`
    if (ch === 'y') (r === BEAK_UP_ROW ? beakUp : r === BEAK_LOW_ROW ? beakLow : body).push(px)
    else if (r < LEG_ROW) body.push(px)
    else (i < LEG_SPLIT ? legA : legB).push(px)
  }))
  const cls = pose === 'still' ? '' : ` ${pose}`
  return `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${YELLOW}"/>
<g shape-rendering="crispEdges" class="kw${cls}"><g class="bd">${body.join('')}<g class="bu">${beakUp.join('')}</g><g class="bl">${beakLow.join('')}</g><g class="la">${legA.join('')}</g><g class="lb">${legB.join('')}</g></g></g>`
}

// Pure CSS, run by the compositor: no redraws needed. One cell is 2 px on the 24 px tile.
const JACKDAW_CSS = `.kw .bd,.kw .la,.kw .lb{transform-box:fill-box;transform-origin:50% 100%}
.kw.run .bd{animation:kw-walk 2.4s steps(1) infinite}
.kw.run .la{animation:kw-step .4s steps(1) infinite}
.kw.run .lb{animation:kw-step .4s steps(1) infinite -.2s}
@keyframes kw-walk{
0%{transform:translate(0,0)}8%{transform:translate(0,-2px)}16%{transform:translate(0,0)}
25%{transform:translate(2px,0)}33%{transform:translate(2px,-2px)}41%{transform:translate(2px,0)}
50%{transform:translate(2px,0) scaleX(-1)}58%{transform:translate(0,0) scaleX(-1)}
66%{transform:translate(-2px,0) scaleX(-1)}75%{transform:translate(-2px,-2px) scaleX(-1)}83%{transform:translate(-2px,0) scaleX(-1)}
91%{transform:translate(0,0)}}
@keyframes kw-step{50%{transform:translateY(-2px)}}
.kw.end .bd{animation:kw-pop 2.6s steps(1) 1}
.kw.end .bu{animation:kw-beak-up 2.6s steps(1) 1}
.kw.end .bl{animation:kw-beak-low 2.6s steps(1) 1}
@keyframes kw-pop{0%{transform:translate(0,0)}8%{transform:translate(2px,-2px)}14%{transform:translate(2px,0)}88%{transform:translate(0,0)}}
@keyframes kw-beak-up{0%,18%{transform:translateY(0)}20%{transform:translateY(-2px)}34%{transform:translateY(0)}42%{transform:translateY(-2px)}56%{transform:translateY(0)}64%{transform:translateY(-2px)}78%{transform:translateY(0)}}
@keyframes kw-beak-low{0%,18%{transform:translateY(0)}20%{transform:translateY(2px)}34%{transform:translateY(0)}42%{transform:translateY(2px)}56%{transform:translateY(0)}64%{transform:translateY(2px)}78%{transform:translateY(0)}}
@media (prefers-reduced-motion: reduce){.kw .bd,.kw .la,.kw .lb,.kw .bu,.kw .bl{animation:none!important}}`

// Deterministic noise so the dither does not shimmer between redraws.
const noise = (x: number, y: number): number => {
  const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
  return v - Math.floor(v)
}

const H = 24
const BAR_H = 16
const ICON = 24
const CELL = 4

const rowSvg = (p: Plan, W: number): string => {
  const color = p.isFinished ? DONE : BAR
  const title = fitText(p.title, 13, Math.max(60, W * 0.4))
  const barX = Math.round(ICON + 8 + textWidth(title, 13) + 12)
  const barW = Math.max(60, W - barX - 44)
  const cols = Math.floor(barW / CELL)
  const rows = Math.floor(BAR_H / CELL)
  const fillCols = Math.round(cols * ratio(p))
  const text = label(p)
  const pillW = Math.round(16 + textWidth(text, 11))
  const pillX = Math.max(0, Math.min(barW - pillW, fillCols * CELL - pillW))
  const y0 = (H - BAR_H) / 2
  const cells: string[] = []
  for (let c = 0; c < cols; c++) {
    const on = c < fillCols
    const density = on ? 0.4 + 0.6 * Math.pow(c / Math.max(1, fillCols), 1.2) : 1
    for (let r = 0; r < rows; r++) {
      if (on && noise(c, r) >= density) continue
      cells.push(`<rect class="${on ? '' : 'k'}" ${on ? `fill="${color}" ` : ''}x="${c * CELL}" y="${r * CELL}" width="${CELL - 1}" height="${CELL - 1}"/>`)
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<style>
.t{fill:#1f1f1f}.m{fill:#8a8a8a}.k{fill:#dcdad4}
@media (prefers-color-scheme: dark){.t{fill:#ececec}.m{fill:#9a9a9a}.k{fill:#34332f}}
.live{animation:p 1.4s steps(2) infinite}@keyframes p{50%{opacity:.25}}
@media (prefers-reduced-motion: reduce){.live{animation:none}}
${JACKDAW_CSS}
</style>
${jackdaw(0, 0, ICON, p.isFinished ? 'end' : p.total > 0 || p.running > 0 ? 'run' : 'still')}
${p.running > 0 && !p.isFinished ? `<rect class="live" x="${ICON - 4}" y="1" width="4" height="4" fill="${DONE}"/>` : ''}
<text class="t" x="${ICON + 8}" y="${H / 2 + 4.5}" font-family="${FONT}" font-size="13" font-weight="600">${xml(title)}</text>
<g transform="translate(${barX},${y0})" shape-rendering="crispEdges">
${cells.join('')}
<rect x="${pillX}" width="${pillW}" height="${BAR_H}" fill="${color}"/>
<rect x="${pillX}" y="${BAR_H - 2}" width="${pillW}" height="2" fill="${INK}" opacity="0.25"/>
<text x="${pillX + pillW / 2}" y="${BAR_H / 2 + 4}" text-anchor="middle" font-family="${FONT}" font-size="11" font-weight="700" fill="${INK}" shape-rendering="auto">${xml(text)}</text>
</g>
<text class="m" x="${W - 2}" y="${H / 2 + 4.5}" text-anchor="end" font-family="${FONT}" font-size="12.5" font-variant-numeric="tabular-nums">${Math.round(ratio(p) * 100)}%</text>
</svg>`
}

const barText = (p: Plan, width: number): string => {
  const filled = Math.round(width * ratio(p))
  return '█'.repeat(filled) + '░'.repeat(Math.max(0, width - filled))
}

export const register: Register = (on) => {
  on('session.start', async ($, e, next) => {
    const started = await next(e)
    await $.tool.register({
      name: 'progress',
      description:
        "Kawka's Rules: show the task plan's progress in the band above the prompt. Call it once you have split a " +
        'request into 2 or more tasks (title + tasks, each with its complexity level Z0-Z5), again with `done` each ' +
        'time a task is finished and accepted, and once at the end with finished: true. Fields left out keep their ' +
        'value; a new title starts a new plan. Main session only.',
      inputSchema: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Short name of the whole job, a few words, in the user’s language.' },
          tasks: {
            type: 'array',
            description: 'The planned tasks in order.',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string', description: 'A few words.' },
                level: { type: 'string', enum: [...LEVELS] },
              },
              required: ['title', 'level'],
            },
          },
          done: { type: 'integer', minimum: 0, description: 'Number of tasks finished and accepted.' },
          finished: { type: 'boolean', description: 'True once the whole job is done.' },
        },
      },
      // Listed with the other tools, not behind ToolSearch, so the rule can just name it.
      isDeferred: false,
    })
    return started
  })

  on('tool.call', { tool: TOOL }, async ($, e) => {
    // The plan belongs to the main session: a subagent's call changes nothing.
    if (e.agentId) return { result: 'ignored: only the main session reports the plan' }
    const input = e as unknown as ProgressInput
    let isNew = false
    const next = await update($, plan, prev => {
      isNew = isNewPlan(prev, input) && !!input.tasks?.length && !input.finished
      return merge(prev, input)
    })
    return { result: `ok: ${next ? label(next) : ''}${isNew ? LIMITS_REMINDER : ''}` }
  })

  // Running subagents: a small pulsing dot on the icon while any is at work.
  on('tool.call', { tool: 'Agent' }, async ($, e, next) => {
    await update($, plan, prev => (prev && !prev.isFinished ? { ...prev, running: prev.running + 1 } : prev))
    try {
      return await next(e)
    } finally {
      await update($, plan, prev => (prev ? { ...prev, running: Math.max(0, prev.running - 1) } : prev))
    }
  })

  // Our row goes to the top of the band, above other plugins' rows (usage / credits).
  on('ui.render', { component: 'AbovePromptList' }, async ($, e, next) => {
    const rows = [...e.props.rows].sort((a, b) => Number(b.plugin === 'kawkas-rules') - Number(a.plugin === 'kawkas-rules'))
    return next({ ...e, props: { ...e.props, rows } })
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const p = await read($, plan)
    if (p === null || e.props.hasSurvey) return next(e)
    // Keep other mods' bands beneath this row; Claude Code's own placeholder ({ type: 'engine' }) is never nested.
    const drawn = await Promise.resolve(next(e)).catch(() => null)
    const below = drawn && typeof drawn === 'object' && (drawn as { type?: string }).type !== 'engine' ? drawn : null

    const ui = $.ui.resolve(e)
    const { Box, Text, Button } = ui
    const percent = `${Math.round(ratio(p) * 100)}%`
    const dismiss = <Button key="kawka-dismiss" label="✕" plain role="dismiss" onPress={() => update($, plan, () => null)} />

    // The terminal's element table has an `Svg` that draws nothing: test the surface too.
    if (e.surface !== 'terminal' && 'Svg' in ui) {
      const { Svg } = ui
      const width = Math.max(180, Math.min(1600, (e.props.bodyColumns || 100) * 8 - 64))
      return (
        <Box flexDirection="column">
          <Box flexDirection="row" alignItems="center" gap={1}>
            <Svg source={rowSvg(p, width)} alt={`${p.title}: ${label(p)}, ${percent}`} width={width} height={H} />
            {dismiss}
          </Box>
          {below}
        </Box>
      )
    }

    const cols = e.props.bodyColumns
    const titleW = Math.max(8, Math.min(30, p.title.length + 2, Math.floor(cols / 3)))
    const width = Math.max(6, Math.min(40, cols - titleW - 28))
    return (
      <Box flexDirection="column">
        <Box flexDirection="row" gap={2}>
          <Box width={titleW} flexShrink={0}>
            <Text color={YELLOW}>◆ </Text>
            <Text wrap="truncate-end">{p.title}</Text>
          </Box>
          <Text color={p.isFinished ? DONE : BAR}>{barText(p, width)}</Text>
          <Text bold>{label(p)}</Text>
          <Text dimColor>{percent}</Text>
          {dismiss}
        </Box>
        {below}
      </Box>
    )
  })
}
