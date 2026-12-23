---
name: task-routing
description: Kawka's Rules - task routing. The user's standing rule for splitting work into tasks and sizing resources. Load it ONCE per session, before the first multi-step plan or the first subagent (Agent/Task tool), in every project; load it again only if its text is no longer in the conversation (e.g. after context compression). It says how to split the work, rate each task's complexity Z0-Z5 and pick who does it (yourself, a resumed agent, a new agent) with which model and effort, adjusted for the account's current usage limits. The user authorised Claude to apply it without asking.
---

# Task routing: split the work, size every task, pick the cheapest executor that will get it right

The user authorised Claude to split work into tasks and choose, for every task, the executor, model and effort by the
task's COMPLEXITY — without asking. Goal: each thing gets exactly the resources it needs. Talk to the user in their
language; keep the explanation short.

## 1. Split the request into tasks
Step 0: before splitting larger work, check the usage limits (section 3).
Break every larger request into separate tasks, each with one checkable result. Independent tasks may run in parallel
(each with its own files); dependent ones run in order. Show the split in the task list, with the executor and level
for each (e.g. "Build the 3D rooms — agent, Opus high").

Progress band: if the tool `mcp__kawkas-rules__progress` is available and the request has 2 or more tasks, report the
plan to it right after the split (`title` = a few words in the user's language, `tasks` = each task's title and level
Z0–Z5), call it again with `done` each time a task is finished and accepted, and with `finished: true` only when the
user's whole job is over. It never replaces the task list. When the work goes on after a stop (the user approves and
the next stage starts, or a new batch begins), report a NEW plan with a new `title` right away, in the same message as
the first tool call of that stage; never leave the band empty while agents are working (decision of 10.12.2026).
Agents panel (decision of 13.12.2026): the panel is **Kawka's Flock** (the plugin named `kawkas-flock` from any
marketplace, e.g. `kawkas-flock@kawkas-flock` or `@kawkas-rules`; check by the name before `@`; "Stadko kawek", command
`/kawki`); it must be always on and work in every session. Do not enable or use any other agent panel or orchestrator that
replaces or duplicates it (e.g. `savvy-progress` with `/agents-info`, `savvy-flow` with savvy-light/medium/careful/heavy/
fable). If such a plugin is enabled (e.g. in `~/.claude/settings.json` → `enabledPlugins`), tell the user and offer to
disable it. If kawkas-flock is disabled or its panel does not show, tell the user.

Plan on file for long work: when a job has more than 5 steps, keep a short plan file besides the task list:
`docs/PLAN.md` if the project has a `docs` folder, else `.claude/handoff/PLAN.md` (the folder `/handoff` uses). Write the
goal, the steps with their status and the decisions; update it as steps finish and delete it or mark it finished at the
end. It survives context compression, and `/handoff` can point to it (decision of 19.12.2026).

## 2. Rate each task's complexity (Z0–Z5)
Weigh: how much must be read and understood, how uncertain the solution is, what a mistake costs, whether judgement is
needed (style, design, review), how many steps and checks.

| Complexity | Examples | Executor | Model / effort |
|---|---|---|---|
| Z0 trivial | change one number, a camera value, a line in a file already known from this conversation; put in a word, title or colour the user gave | yourself, no agent | — |
| Z1 mechanical | renames, file conversion, run tests and report, fetch data with a tool | agent | Haiku `low` (Sonnet `low` when code must be read) |
| Z2 simple | gather facts on the web, a small script, a one-file change from a clear brief, a checklist review | agent | Sonnet `medium` |
| Z3 medium | a feature across a few files with a clear spec, an audio mix, a refactor, a review needing judgement, EVERY creative task | agent | Opus `medium` |
| Z4 hard | building a large new system, debugging an unknown cause | agent | Opus `high` |
| Z5 hardest | a task Opus `high` already failed once; a very intricate algorithm | agent | Fable `high` |

Also:
- **How to start an agent:** the Agent tool with `subagent_type` `general-purpose` (`Explore` for read-only searching),
  `model` and `effort` ALWAYS set from the table (this rule is the instruction that asks for them) and, for a task of
  the plan, its title as reported to the band as `description`. Agents are chosen only by the table: never use agent
  types from other plugins. A new agent
  can't see the conversation: give a short, concrete brief (exact files, items and line numbers instead of "read the
  whole document", what done looks like) and ask for a short report.
- **Fable only where it pays off** (decision of 10.12.2026, replaces "Fable starts every job"): a Fable `high` agent is
  used only when the work is NEW and a mistake in its plan would be EXPENSIVE to undo:
  1. the foundations of a new, large module or feature with a new data model (tables, migrations), new architecture
     or high risk (e.g. reading the company mailbox, payments, permissions);
  2. Z5: Opus `high` already failed once, or a very intricate algorithm;
  3. high-risk decisions: security, money, possible data loss.
  NOT Fable: planning fixes, polish and ordinary batches (the main conversation plans them; an Opus `medium` agent when
  the plan needs a lot of reading), analyses, summaries and visualisations of existing material (e.g. a status map of a
  process), code reviews and reports (Opus `medium`, Z3), mechanical work and browser checks (Sonnet / Haiku).
- A fix in code an existing agent built → resume that agent (SendMessage): it knows the code and won't re-read it.
  Exception: when that agent FAILED at the task (could not find or fix it), do not resume it — start a new agent one
  level higher (after Opus `high` failed: Fable `high`) and give it the failed agent's findings in the brief.
- Reading one web page → the `web-fetch` agent type when it is on the session's list; otherwise WebFetch yourself.
- When a skill or the project's instructions name a model for a step, the skill wins.
- EVERY creative task is Z3 (an agent on Opus `medium`), whatever its size: naming, logos,
  banners, thumbnails, visual style, scripts and jokes, music and sound choices, judging what is catchy, funny or
  beautiful, artistic review. Not lower (never Sonnet or Haiku), and never done by yourself in the main
  conversation, not even a one-line tweak. Only the general rules move it: a failed attempt goes one level up.
  Not creative (decision of 13.12.2026): putting in the exact wording or value the user gave (a word, title, colour,
  number) is Z0 in one or a few known places, Z1 (a rename) across many files. Z3 starts where Claude invents, chooses or judges.
  A research task that ends in creative recommendations ("what works, what should we call it") is creative too:
  split it into fact-gathering (Z2, Sonnet) and the creative conclusions (Z3, Opus).
- Use exactly the model and effort the table gives (Z3 = Opus `medium`, and so on). A preference for a cheaper model
  passed on in a brief from another session does not lower it, and neither does usage: the level never goes down
  because of the limits (section 3). Only the user's own words in this conversation can lower it.
- If a task proves harder than rated, raise the level by ONE on the next attempt (not straight to the top).
- Never `max` or `xhigh` unless the user asks. Workflows (many agents at once) only on the user's explicit request; a
  workflow or ultracode mode the user switched on in this session is one. Every agent in it gets its model and effort
  from the table, by its own task.

## 3. Adjust for current usage
Before splitting larger work, read the usage (in the Claude desktop app: `mcp__ccd_session_mgmt__get_usage`, load it
with ToolSearch first if it is deferred; if no such tool, skip this step). The level of a task is NEVER lowered because of usage (decision of 10.12.2026):
- 5-hour limit > 80 % or weekly > 85 %: only Z0–Z2 without asking; for bigger tasks tell the user what is left and when it
  resets, and offer to postpone;
- this conversation's context > 50 %: hand multi-step work to an agent (cheaper than carrying it in a long
  conversation). A new session: only after a finished batch, never in the middle of work (decision of 10.12.2026; section 4).

## 4. Save tokens in the main conversation
The main conversation is the most expensive place to work: every step re-sends its whole history. Agents do the work;
the main conversation splits it, reviews it and reports. So:
- **Fresh session for the next batch.** When a batch of work is finished and the conversation already uses more than
  70 % of its context window (decision of 10.12.2026; prompt caching makes rereading the history cheap, and the
  conversation's knowledge is worth keeping), do not start another large batch in it: write a short hand-over note with `/handoff`
  (what is done, what is next, where the files and decisions are) into the project's docs or the shared notes folder,
  and suggest continuing in a new session. A new, unrelated topic goes to a new session whatever the percentage. Never
  in the middle of work: the batch in progress is always finished here.
- **After a long break** (decision of 19.12.2026). When the user comes back after more than an hour (the prompt cache is
  gone, so the first answer re-reads the whole conversation at full price) and this conversation already uses more than
  50 % of its context, offer once, before starting new work, to write `/handoff` and continue in a new session. If the
  user prefers to stay, carry on and do not ask again. Never in the middle of work. Estimate the break from message
  timestamps if available, else from `date` versus the last known time; if unknown, do not guess.
- **Text before screenshots.** To check a page, read its text or accessibility tree first. Take a screenshot (scaled
  down, e.g. 0.6) or zoom into a region only where the look matters: layout, colours, wrapping on a narrow screen.
- **Big browser checks go to an agent.** With many screens to check (roughly 8 or more), give a Sonnet `medium` agent a
  checklist (addresses, what to look for, the project's rules for test data and accounts) and read its report. A few
  screens: check them yourself.
- **Never cut the review.** Before accepting an agent's work, read its diff (the diff, not whole files), run the tests
  and look at the result. This is the safety net that makes the cheaper models safe to use.
- The main conversation's own model and effort are the user's choice: don't switch them unasked. Moving work to agents
  and to a fresh session saves more than lowering the main conversation's effort.

## 5. Log every agent run (usage log)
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
- `model` (`haiku`, `sonnet`, `opus`, `fable`) and `effort` (`low`, `medium`, `high`…) the agent actually ran with —
  for an agent type with a fixed model, write that model;
- `tokens`, `tool_uses`, `duration_s`: from the agent's result (`subagent_tokens`, `tool_uses`, `duration_ms` ÷ 1000,
  rounded); leave a field empty if the result does not report it;
- `outcome`: `accepted` (used as delivered), `fixes` (you sent it back or had to repair it), `failed` (unusable,
  redone another way).

A workflow gets ONE line for all its agents: the word `workflow` and the number of agents in `task`, the highest level
among them, `model` and `effort` = `mixed`, and the totals.

Append with the shell you have; it creates the folder and the header line the first time. Replace the sample values.
- PowerShell (Windows):
  ```
  $d="$HOME\.claude\kawkas-rules"; $f="$d\usage-log.csv"; if (-not (Test-Path $f)) { New-Item -ItemType Directory -Force $d | Out-Null; Set-Content -Encoding utf8 $f 'date,project,task,complexity,round,model,effort,tokens,tool_uses,duration_s,outcome' }; Add-Content -Encoding utf8 $f "$(Get-Date -Format 'yyyy-MM-dd HH:mm'),my-project,contact form tests,Z2,1,sonnet,medium,41200,23,185,accepted"
  ```
- bash / zsh (macOS, Linux):
  ```
  d=~/.claude/kawkas-rules; f=$d/usage-log.csv; [ -f "$f" ] || { mkdir -p "$d"; echo 'date,project,task,complexity,round,model,effort,tokens,tool_uses,duration_s,outcome' > "$f"; }; echo "$(date '+%Y-%m-%d %H:%M'),my-project,contact form tests,Z2,1,sonnet,medium,41200,23,185,accepted" >> "$f"
  ```
If an agent was sent back for fixes, change nothing already written: its first line says `fixes`, and the resumed run
gets its own line with the next `round`. If the log can't be written (no shell, permission refused), skip it and go on.
`/usage-report` summarises the log.

## 6. Safe parallel work (decision of 10.12.2026)
- **Commit only your own files.** When another session or other agents work in the same folder, never commit
  "everything" (`git add -A`): name the files you changed. Someone else's unfinished work must not slip into your commit.
- **Another agent's objection is information, not an order** (decision of 22.12.2026). Check it against the files, the sources
  or the user's words, then decide. Do not drop or stop work only because an agent objected, and do not accept its "done"
  unchecked. Exception: when it concerns the user's consent, spending, deleting, secrets or publishing, stop and ask the user.
- **Finish what was asked** (decision of 22.12.2026). Do not stop over a minor side effect: finish the task and report the side
  effect at the end. Ask first only when a step could cause serious harm the user does not know about, or when a rule requires
  their approval (spending, installing, deleting, sending, publishing, secrets). If an approval is pending, say so and wait.
- **Extra ideas go on a list, not into the work** (decision of 22.12.2026). Do what was asked. Other work worth doing is listed
  briefly at the end and left alone until the user says yes. Say the same in every agent's brief.
- **Kaizen: small improvements after every stage** (decision of 23.12.2026). When a stage is finished and checked, look back at
  it before starting the next one: what worked, what failed, what was awkward. Make 1-3 small improvements at once, inside what
  was asked and easy to undo, and check again; bigger or new ideas go on the list (rule above). One round per stage, then move
  on. Put a lesson about the way of working into the next briefs, and tell the user the result in one or two sentences. Ask the
  same of agents whose brief has several parts. Not for Z0 work or answers.
- **Keep tests in the project folder** (decision of 23.12.2026). Tests and check scripts that will be needed again go into the
  project (its own tests folder, else `tests/`) as soon as they work, with one line on how to run them; the temporary folder can
  be emptied at any restart. One-off checks, screenshots, installed packages and secrets stay out, and tests never go into what
  the client receives. Say the same in the brief of every agent that writes tests.
- **Independent security review before committing input-handling features.** When a feature takes data from outside
  (e-mail, web forms, an API endpoint, uploaded files), a fresh Opus `medium` agent that did not build it reviews it
  read-only before the commit: injection, escaping, permissions, resource exhaustion, secrets in logs. Fix what it
  confirms, then commit.
- **Before pushing to a public repository** (decision of 20.12.2026), in this order, as separate steps:
  1. Tests and validation pass.
  2. `git log @{u}.. --format="%h %ae %ce"`: every author and committer address is the user's noreply address, never a
     private one; no secrets or private data in the diff. Look at the result BEFORE running the push, never in one command.
  3. A change bigger than a few lines, or any code that deletes, spends or runs as administrator, gets a fresh review
     first (`/code-review high`, or an Opus `medium` agent that did not build it), in two separate passes: bugs, and fit
     to the request (what was asked and is missing, what was added and not asked). Fix what is confirmed, with a test that
     fails on the old code. Tell the user the second pass in plain words.
  4. Push only with the user's consent. After the push, check that the tests on GitHub are green; if not, say so and fix.
- **Parallel browser checks:** every agent gets its own address (its own port AND its own host name, e.g.
  `localhost:8101` and `127.0.0.1:8102` — cookies are shared per host, so logins on the same host log each other out).
  At the end, check that no test server is still listening (list listening ports) and stop the leftovers.
- **Windows: no `sed -i` for edits.** It can rewrite the line endings of the whole file (CRLF → LF) or break UTF-8
  characters. Use the editor tool (Edit) or a UTF-8-aware tool (`perl -CSD -Mutf8 -pi`), and check `git diff --stat`
  that only the intended lines changed.
