---
description: Summarise the Kawka's Rules usage log - per complexity level Z1-Z5, the average tokens and time of agent runs and how often they needed fixes - and suggest 1-3 concrete threshold changes. Read-only.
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
2. Apply the filter. Set aside the workflow rows (`model` = `mixed`, or `task` has both the word `workflow` and a number
   of agents, e.g. `workflow 7 agents`): one such row covers many agents and would distort the averages. From the rest,
   per complexity level (Z1–Z5), compute:
   - tasks = rows with `round` 1; runs = all rows. Do not count by task names: later rounds often have another name;
   - average tokens and average minutes per run (ignore empty fields);
   - fix rate = the larger of two counts, divided by tasks: rows with `round` 2, or rows with `round` 1 and outcome
     `fixes` or `failed` (a first row may say `accepted` although a second round followed);
   - the most common model + effort.
3. Show one table: level | tasks | runs | avg tokens | avg time | fix rate | usual model/effort. Below it, short lines:
   - the totals (runs, tokens, time) and the date range covered;
   - how many rows have empty tokens (the averages leave them out);
   - workflows, if any: how many, their tokens and time together;
   - rows whose model or effort differs from the table in the `task-routing` skill (Z1 Haiku low or Sonnet low,
     Z2 Sonnet medium, Z3 Opus medium, Z4 Opus high, Z5 Fable high): how many per level, with an example. Some are
     deliberate (a skill that names a model, Fable for foundations, an agent type with a fixed model), so report them
     without calling them mistakes.
4. Give 1–3 concrete suggestions, each tied to a number in the table, only where the data supports it (a level needs
   at least 5 tasks; with fewer, say the data is too thin for that level):
   - fix rate above 30 % → move that level one step up, e.g. "Z2 on Sonnet medium needed fixes 40 % of the time
     (6 of 15): consider Opus medium for Z2";
   - fix rate 0 % over 10+ tasks and the level costs much more than the one below → try one step cheaper;
   - a level averaging more tokens or time than the level above it → tasks are probably rated too low; name the
     tasks that cost most;
   - many `round` 2+ rows for one project → the briefs there may be too thin.
   If no rule fits, say the thresholds look right for now.

Answer in the user's language, plainly and briefly. End by reminding that nothing was changed — the thresholds live in
the `task-routing` skill and are edited by hand.
