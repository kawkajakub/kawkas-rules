export type Level = 'Z0' | 'Z1' | 'Z2' | 'Z3' | 'Z4' | 'Z5' | ''

export type PlanTask = {
  title: string
  level: Level
}

export type Plan = {
  title: string
  tasks: PlanTask[]
  total: number
  done: number
  /** Subagents running right now (counted from Agent tool calls). */
  running: number
  isFinished: boolean
}

declare module 'claude-code' {
  interface PluginState {
    'kawkas-rules': {
      plan: Plan | null
    }
  }
}
