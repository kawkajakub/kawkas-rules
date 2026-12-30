# Usage log: full instructions

Part of `task-routing`, section 5. Open it for the first line on a computer, on Windows, or for a workflow.

So the thresholds above can be tuned later, append ONE line per finished subagent run to the usage log
`~/.claude/kawkas-rules/usage-log.csv`, as soon as you have judged its result. Do it silently (no message to the user
about it); never log Z0 work you did yourself. Log from the rules you already loaded this session: do not load this
skill again just to write the line (decision of 13.12.2026: each load re-sends about 4k tokens).

Columns (comma-separated, no quotes):
`date,project,task,complexity,round,model,effort,tokens,tool_uses,duration_s,outcome`
- `date`: local date and time `YYYY-MM-DD HH:MM` (the commands below fill it in);
- `project`: the name of the current working folder only (not the full path);
- `task`: a few words (the Agent `description` is fine) — no commas, quotes, `$` or backticks;
- `complexity`: the rating you gave, `Z1`–`Z5`; `round`: 1 for the first run of the task, 2, 3… for each fix or retry;
  every later round keeps the task name (a retry that moved up a level carries the new rating);
- `model` (`haiku`, `sonnet`, `opus`; old rows may say `fable` and stay valid) and `effort` (`low`, `medium`, `high`…) the agent actually ran with —
  for an agent type with a fixed model, write that model;
- `tokens`, `tool_uses`, `duration_s`: from the agent's result (`subagent_tokens`, `tool_uses`, `duration_ms` ÷ 1000,
  rounded); leave a field empty if the result does not report it. `tokens` is the size of the agent's context at the end,
  not its consumption: never add it up (a resumed agent reports its whole history again each time; decision of 30.12.2026);
- `outcome`: `accepted` (used as delivered), `touch-up` (most of it accepted, small faults sent back or repaired by you),
  `fixes` (a main part had to be redone), `failed` (unusable, redone another way). Rows written before `touch-up` existed
  (30.12.2026) stay as they are; their `fixes` can also mean small faults.

A workflow gets ONE line for all its agents: the word `workflow` and the number of agents in `task`, the highest level
among them, `model` and `effort` = `mixed`, the total tool uses and time, and `tokens` left empty (they are never added up).

Append with the shell you have; it creates the folder and the header line the first time. Replace the sample values.
- PowerShell (Windows):
  ```
  $d="$HOME\.claude\kawkas-rules"; $f="$d\usage-log.csv"; if (-not (Test-Path $f)) { New-Item -ItemType Directory -Force $d | Out-Null; Set-Content -Encoding utf8 $f 'date,project,task,complexity,round,model,effort,tokens,tool_uses,duration_s,outcome' }; Add-Content -Encoding utf8 $f "$(Get-Date -Format 'yyyy-MM-dd HH:mm'),my-project,contact form tests,Z2,1,sonnet,medium,41200,23,185,accepted"
  ```
- bash / zsh (macOS, Linux):
  ```
  d=~/.claude/kawkas-rules; f=$d/usage-log.csv; [ -f "$f" ] || { mkdir -p "$d"; echo 'date,project,task,complexity,round,model,effort,tokens,tool_uses,duration_s,outcome' > "$f"; }; echo "$(date '+%Y-%m-%d %H:%M'),my-project,contact form tests,Z2,1,sonnet,medium,41200,23,185,accepted" >> "$f"
  ```
If an agent was sent back, change nothing already written: its first line says `touch-up` or `fixes`, and the resumed run
gets its own line with the next `round`. If the log can't be written (no shell, permission refused), skip it and go on.
`/usage-report` summarises the log.
