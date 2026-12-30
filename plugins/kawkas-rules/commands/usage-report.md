---
description: Summarise the Kawka's Rules usage log - per complexity level Z1-Z5, the average final context size and time of agent runs and how often they needed fixes - and suggest 1-3 concrete threshold changes. Read-only.
argument-hint: "[last N days, or a project name; empty = the whole log]"
---

Summarise the usage log of the `task-routing` skill from Kawka's Rules. READ-ONLY: do not edit or delete the log or
any other file, and do not start agents.

Filter: $ARGUMENTS
(A number means "only the last N days"; any other word means "only rows whose project is this"; empty means all rows.)

1. Read `~/.claude/kawkas-rules/usage-log.csv` (on Windows `%USERPROFILE%\.claude\kawkas-rules\usage-log.csv`).
   Columns: `date,project,task,complexity,round,model,effort,tokens,tool_uses,duration_s,outcome`. If the file is
   missing or has no data rows, say in one sentence that nothing has been logged yet (agents log themselves after each
   run once the plugin is installed) and stop. If it has more than about 300 rows, compute with the shell instead of by
   hand (PowerShell `Import-Csv`, or `awk` on macOS/Linux) — still read-only. Skip malformed rows and say how many.
   `tokens` is the size of the agent's context at the end, not its consumption: never add it up, never call it cost.
   Old rows are valid as they are: `model` may be `fable` (used for Z5 and foundations until 30.12.2026), and `fixes` up to
   that date can also mean small faults, because `touch-up` did not exist yet. Say so if the report covers such rows.
2. Apply the filter. Set aside the workflow rows (`model` = `mixed`, or `task` has both the word `workflow` and a number
   of agents, e.g. `workflow 7 agents`): one such row covers many agents and would distort the averages. From the rest,
   per complexity level (Z1–Z5), compute:
   - tasks = rows with `round` 1; runs = all rows. Do not count by task names: later rounds often have another name;
   - average final context (`tokens`) and average minutes per run (ignore empty fields);
   - fix rate = the larger of two counts, divided by tasks: (a) rows with `round` 1 and outcome `fixes` or `failed`;
     (b) rows with `round` 2 minus rows with `round` 1 and outcome `touch-up`, never below 0 (a first row may say
     `accepted` although a second round followed, but a round that only followed a `touch-up` is not a fix; this is an estimate and can be too low, say so);
   - touch-up rate = rows with `round` 1 and outcome `touch-up`, divided by tasks. It never counts towards the fix rate;
   - the most common model + effort.
3. Show one table: level | tasks | runs | avg final context | avg time | fix rate | touch-up rate | usual model/effort. Below it, short lines:
   - the totals (runs and time, no token total) and the date range covered;
   - how many rows have empty tokens (the averages leave them out);
   - workflows, if any: how many and their time together;
   - rows whose model or effort differs from the table in the `task-routing` skill (Z1 Haiku low or Sonnet low,
     Z2 Sonnet medium, Z3 Opus medium, Z4 Opus high, Z5 Opus high): how many per level, with an example. Some are
     deliberate (a skill that names a model, an agent type with a fixed model), so report them without calling them
     mistakes. `fable` rows up to 30.12.2026 followed the table of that time: do not list them here.
4. Give 1–3 concrete suggestions, each tied to a number in the table, only where the data supports it (a level needs
   at least 5 tasks; with fewer, say the data is too thin for that level):
   - fix rate above 30 % → first split it by kind of work (code, sets, motion, text; judge the kind from `task` and
     `project`, and say it is a judgement). If only one kind is high, suggest changing how that kind is briefed or
     checked, not the level. If it is high across the kinds, move that level one step up, e.g. "Z2 on Sonnet medium needed fixes 40 % of the time
     (6 of 15): consider Opus medium for Z2". Z4 and Z5 have no stronger step: suggest better briefs or smaller tasks;
   - fix rate 0 % over 10+ tasks and the level below uses a cheaper model or effort → try one step cheaper;
   - a level averaging a larger final context or more time than the level above it → tasks are probably rated too low;
     name the largest and longest ones;
   - many `round` 2+ rows for one project (not counting those after a `touch-up`) → the briefs there may be too thin.
   If no rule fits, say the thresholds look right for now.

Answer in the user's language, plainly and briefly. End by reminding that nothing was changed — the thresholds live in
the `task-routing` skill and are edited by hand.
