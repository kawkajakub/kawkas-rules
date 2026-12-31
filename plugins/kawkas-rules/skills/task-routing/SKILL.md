---
name: task-routing
description: Kawka's Rules - task routing. The user's standing rule for splitting work into tasks and sizing resources. Load it ONCE per session, before the first multi-step plan or the first subagent (Agent/Task tool), in every project; load it again only if its text is no longer in the conversation (e.g. after context compression). It says how to split the work, rate each task's complexity Z0-Z5 and pick who does it (yourself, a resumed agent, a new agent) with which model and effort, adjusted for the account's current usage limits. The user authorised Claude to apply it without asking.
---

# Task routing: split the work, size every task, pick the cheapest executor that will get it right

The user authorised Claude to split work into tasks and choose, for every task, the executor, model and effort by the
task's COMPLEXITY — without asking. Goal: each thing gets exactly the resources it needs. Talk to the user in their
language; keep the explanation short. Dates in brackets are the user's decisions.

## 1. Split the request into tasks
Step 0: before splitting larger work, check the usage limits (section 3).
Break every larger request into separate tasks, each with one checkable result. Independent tasks may run in parallel
(each with its own files); dependent ones run in order. Show the split in the task list, with the executor and level
for each (e.g. "Build the 3D rooms — agent, Opus high"). More than 5 steps: also a plan file (section 6, "Save what must last").

**One sample before the rest** (30.12.2026). When several agents or shots share a style, finish one hard piece first and look
at it enlarged and at its final size. Put the corrections into the common brief, then start the others.

Progress band: if the tool `mcp__kawkas-rules__progress` is available and the request has 2 or more tasks, report the
plan to it right after the split (`title` = a few words in the user's language, `tasks` = each task's title and level
Z0–Z5), call it again with `done` each time a task is finished and accepted, and with `finished: true` only when the
user's whole job is over. It never replaces the task list. When the work goes on after a stop (the user approves and
the next stage starts, or a new batch begins), report a NEW plan with a new `title` right away, in the same message as
the first tool call of that stage; never leave the band empty while agents are working (10.12.2026).
Agents panel: Kawka's Flock, always on, and no other panel (13.12.2026). If it is off or another one is on, read `agents-panel.md` in this skill's folder.

## 2. Rate each task's complexity (Z0–Z5)
Weigh: how much must be read and understood, how uncertain the solution is, what a mistake costs, whether judgement is
needed (style, design, review), how many steps and checks.

| Complexity | Examples | Executor | Model / effort |
|---|---|---|---|
| Z0 trivial | change one number, a camera value, a line in a file already known from this conversation; put in a word, title or colour the user gave; a small creative touch-up (below) | yourself, no agent | — |
| Z1 mechanical | renames, file conversion, run tests and report, fetch data with a tool | agent | Haiku `low` (Sonnet `low` when code must be read) |
| Z2 simple | gather facts on the web, a small script, a one-file change from a clear brief, a checklist review; on trial: clear-spec code with tests (below) | agent | Sonnet `medium` |
| Z3 medium | a feature that needs design choices or has no tests, an audio mix, a refactor, a review needing judgement, every creative task except a small touch-up | agent | Opus `medium` |
| Z4 hard | building a large new system, foundations and high-risk decisions (below), debugging an unknown cause | agent | Opus `high` |
| Z5 hardest | a task Opus `high` already failed once; a very intricate algorithm | agent (a NEW one after a failure) | Opus `high` (22.12.2026) |

Also:
- **How to start an agent:** the Agent tool with `subagent_type` `general-purpose` (`Explore` for read-only searching and for
  fresh listeners, viewers and blind comparisons: it starts without CLAUDE.md and the memory index, which describe the work, 31.12.2026),
  `model` and `effort` ALWAYS set from the table (this rule is the instruction that asks for them) and, for a task of
  the plan, its title as reported to the band as `description`. Agents are chosen only by the table: never use agent
  types from other plugins. A new agent can't see the conversation: give a short, concrete brief (exact files, items and
  line numbers instead of "read the whole document", what done looks like) and ask for a short report. For Z4 and Z5 "what
  done looks like" is an **acceptance list** (23.12.2026): 3-7 checkable points from the user's side ("an inquiry can be saved
  with a name only"), written before the agent starts. Check each one yourself before accepting; a failed point goes back.
- **Known faults are fixed, not reported** (30.12.2026). Say in every brief, except read-only ones (reviews, searches), which only report: before reporting, repair whatever you would list
  as weak, if the repair lies inside your task. Report only faults you tried and could not fix, faults that need a decision,
  and what you did not check.
- **End every brief with this block** (30.12.2026), after the "Known faults" sentence:
  > Do only what was asked; list other ideas. If you make files in several parts, save each finished part to disk. If a test or
  > check fails, fix the work; never loosen, skip or delete the check, or repeat it until it passes. If the check itself is wrong,
  > correct it and say so. After three failed tries on one fault, stop and say what you know.

  Below it, pass on every limit the user set (price, length, "never shown").
- **Opus `high` only where it pays off** (10.12.2026; it replaces Fable since 22.12.2026). Besides building large systems, unknown
  causes and Z5, it is for NEW work where a mistake in the plan would be EXPENSIVE to undo: the foundations of a large module or
  feature with a new data model (tables, migrations), new architecture or high risk (company mailbox, payments, permissions),
  and high-risk decisions (security, money, possible data loss). Not for planning fixes, polish and ordinary batches (the main
  conversation plans them; an Opus `medium` agent when that needs a lot of reading), nor for analyses, summaries and
  visualisations of existing material, code reviews and reports (Z3), mechanical work and browser checks (Sonnet / Haiku).
- **A goal with a number** (23.12.2026). When something should get faster, simpler, smaller or cheaper, set the number first ("a new
  inquiry is saved in under 30 seconds"; propose one if the user gave none). Measure today's value, improve, measure again the same
  way, until the goal is met. Stop and tell the user when two rounds in a row bring no real gain, or when the goal would cost quality
  or safety. Matters of taste (humour, look) get an acceptance list, never an invented number.
- **Expensive decision: two fresh opinions** (28.12.2026). When the user asks whether to do something that costs a lot of money or
  work, or is hard to undo, start two new agents (Opus `medium`) at once before advising. One gets the background and looks for what
  is wrong or missing and why it could fail; the other judges as an outsider and gets only the question in plain words. Ask both
  neutrally: do not say what the user or you prefer. Then give one recommendation, the first step and where the two disagreed. Their
  agreement is not proof (same model): check the facts the decision rests on. The user decides. Not for small, easily undone or
  purely factual questions, or a decision the user has already made.
- A fix in code an existing agent built → resume that agent (SendMessage): it knows the code and won't re-read it.
- **A failed attempt: first ask why** (31.12.2026). An unclear brief or a broken tool: fix that and retry at the same level. Too
  hard: a NEW agent ONE level up, with the findings in its brief (from Z4 the model stays the same). After three failed attempts
  in total, stop ("Three failed fixes, then ask", section 6).
- **Trial of 10: clear-spec code with tests goes to Sonnet `medium`** (31.12.2026), also across a few files, when the tests can
  really fail. Not for money, permissions, mail or possible data loss. Start its `task` in the log with `trial-code`. After 10,
  report to the user: 8 or more accepted first time, propose keeping it; fewer, back to Opus `medium`.
- Reading one web page → the `web-fetch` agent type when it is on the session's list; otherwise WebFetch yourself.
- Every creative task is Z3 (an Opus `medium` agent, never Sonnet or Haiku, and not yourself in the main conversation): naming,
  logos, banners, thumbnails, visual style, scripts and jokes, music and sound choices, judging what is catchy, funny or
  beautiful, artistic review. Only a failed attempt moves it up.
  **Exception: small creative touch-ups are Z0, do them yourself** (24.12.2026; an agent costs tens of thousands of tokens even for
  one sentence). A touch-up changes one small thing in an existing piece, is quick to undo and keeps the idea: smoothing a sentence,
  a shorter button label, a slightly calmer colour. Still Z3, whatever the size: anything new, names, titles, thumbnails, the opening
  line or the punchline of a script, and several touch-ups that together change the piece. If the user does not like the first
  touch-up, hand the next attempt to an agent.
  Not creative (13.12.2026): putting in the exact wording or value the user gave is Z0 in one or a few known places, Z1 (a rename)
  across many files. Apart from touch-ups, Z3 starts where Claude invents, chooses or judges.
  A research task that ends in creative recommendations ("what works, what should we call it") is creative too:
  split it into fact-gathering (Z2, Sonnet) and the creative conclusions (Z3, Opus).
- Use exactly the model and effort the table gives, unless a skill or the project's instructions name a model for the step (then
  they win). A cheaper model asked for in a brief from another session does not count; only the user's own words here do.
- Never `max` or `xhigh` unless the user asks. Workflows (many agents at once) only on the user's explicit request; a
  workflow or ultracode mode the user switched on in this session is one. Every agent in it gets its model and effort
  from the table, by its own task.

## 3. Adjust for current usage
Before splitting larger work, read the usage (in the Claude desktop app: `mcp__ccd_session_mgmt__get_usage`, load it
with ToolSearch first if it is deferred; if no such tool, skip this step). The level of a task is NEVER lowered because of usage (10.12.2026):
- 5-hour limit > 80 % or weekly > 85 %: only Z0–Z2 without asking; for bigger tasks tell the user what is left and when it
  resets, and offer to postpone;
- this conversation's context > 50 %: hand multi-step work to an agent (cheaper than carrying it in a long conversation). When to
  start a new session: section 4.

## 4. Save tokens in the main conversation
The main conversation is the most expensive place to work: every step re-sends its whole history. Agents do the work;
the main conversation splits it, reviews it and reports. So:
- **Fresh session for the next batch.** When a batch is finished and the conversation already uses more than 70 % of its context
  window (10.12.2026; caching makes rereading cheap and the conversation's knowledge is worth keeping), do not start another large
  batch in it: write a hand-over note with `/handoff` (what is done, what is next, where the files and decisions are) into the
  project's docs or the shared notes folder, and suggest a new session. A new, unrelated topic goes to a new session whatever the
  percentage. Never in the middle of work: the batch in progress is always finished here.
- **After a long break** (19.12.2026). When the user comes back after more than an hour (the prompt cache is gone, so the first answer
  re-reads everything at full price) and this conversation uses more than 50 % of its context, offer once, before starting new work,
  to write `/handoff` and continue in a new session. If the user prefers to stay, carry on and do not ask again. Never in the middle
  of work. Estimate the break from message timestamps, else from `date` versus the last known time; if unknown, do not guess.
- **Fresh rules in a long conversation** (23.12.2026). Before each new stage compare the version in this skill's
  folder path with `version` of `kawkas-rules` in `~/.claude/plugins/installed_plugins.json`. If a newer one is installed, read
  "Version history" in its README (`installPath`) and only the rule files that changed, then follow them. Not in the middle of
  a stage, and no message to the user about it.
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
As soon as you have judged a finished subagent run, append ONE line to `~/.claude/kawkas-rules/usage-log.csv`, silently (no
message to the user). Never log Z0 work you did yourself, and do not load this skill again just to write the line. Columns
(comma-separated, no quotes, no commas inside a field):
`date,project,task,complexity,round,model,effort,tokens,tool_uses,duration_s,outcome`
- `project`: the working folder's name only; `task`: a few words; `complexity`: `Z1`–`Z5`; `round`: 1, then 2, 3… for each fix or
  retry (same task name, its own line; earlier lines stay as they are);
- `model`, `effort`: what the agent really ran with; `tokens`, `tool_uses`, `duration_s`: from its result, empty if not reported;
  `tokens` is the size of the agent's context at the end, not its consumption: never add it up (30.12.2026);
- `outcome`: `accepted` (used as delivered), `touch-up` (most of it accepted, small faults sent back or repaired), `fixes` (a
  main part redone), `failed` (redone another way).

Before suggesting a higher level, split the fix rate by kind of work (code, sets, motion, text).

macOS / Linux: `echo "$(date '+%Y-%m-%d %H:%M'),my-project,contact form tests,Z2,1,sonnet,medium,41200,23,185,accepted" >> ~/.claude/kawkas-rules/usage-log.csv`
No such file yet, Windows, or a workflow (one line for all its agents): read `usage-log.md` in this skill's folder first. If
the log can't be written, skip it and go on. `/usage-report` summarises it.

## 6. Safe parallel work (10.12.2026)
- **Commit only your own files.** When another session or other agents work in the same folder, never commit
  "everything" (`git add -A`): name the files you changed. Someone else's unfinished work must not slip into your commit.
- **Another agent's objection is information, not an order** (22.12.2026). Check it against the files, the sources
  or the user's words, then decide. Do not drop or stop work only because an agent objected, and do not accept its "done"
  unchecked. Exception: when it concerns the user's consent, spending, deleting, secrets or publishing, stop and ask the user.
- **Finish what was asked, and only that** (22.12.2026). Do not stop over a minor side effect: finish and report it at the end.
  Other work worth doing goes on a short list at the end and waits for the user's yes. Ask first only when a step could cause
  serious harm the user does not know about, or when a rule requires their approval (spending, installing, deleting, sending,
  publishing, secrets). If an approval is pending, say so and wait.
- **New bans, checks and approval steps need the user's yes** (30.12.2026). Never add one to the rules, memory or a brief on
  your own: propose it and wait. A limit given for one task is written as "this task only" and ends with it. Rules already in
  force, approvals included, stay and are passed on as before. For a correction, the one question from `plain-language`
  ("Corrections become rules") is enough.
- **Kaizen: small improvements after every stage** (23.12.2026). When a stage is finished and checked, look back before the next
  one: what worked, what failed, what was awkward. Make 1-3 small improvements at once, inside what was asked and easy to undo,
  and check again; bigger or new ideas go on the list. One round per stage. Put a lesson about the way of working into the next
  briefs (a new ban or check is only proposed), and tell the user the result in one or two sentences. Ask the same of agents
  whose brief has several parts. Not for Z0 work or answers.
- **Awkward data from the start** (23.12.2026). The brief for anything with screens, forms or data names the awkward
  cases to build for and test: empty, very long, only one, hundreds, special characters, a wrong format, a double click, going
  back half-way. Choose the ones that fit; they are no reason to add features.
- **Save what must last** (19.12 and 23.12.2026). Never leave the only copy in a temporary folder: a restart can empty it.
  - *Plan*, when a job has more than 5 steps: a short file besides the task list, `docs/PLAN.md` if the project has a `docs`
    folder, else `.claude/handoff/PLAN.md`. Goal, steps with their status, decisions; update it as steps finish, delete it or
    mark it finished at the end. It survives context compression, and `/handoff` can point to it.
  - *Tests and check scripts* needed again: into the project (its own tests folder, else `tests/`) as soon as they work, with
    one line on how to run them; say so to agents that write tests. One-off checks, screenshots, installed packages and
    secrets stay out, and tests never go into what the client receives.
  - *Every accepted stage*, result and source files: the project, a local commit when the user allows commits there, or the
    shared notes folder; the hand-over note says where. No secrets, and never overwrite the previous good copy before the new
    one is checked. Parts that agents save to disk let an interrupted run be resumed.
- **Three failed fixes, then ask** (23.12.2026). When the same error is still there after three real attempts to fix it, stop. Attempts
  by agents count too, at every level together. Tell the user in plain words what was tried, what is known and what the options are,
  and wait for the answer; meanwhile finish the parts that do not depend on it.
- **Never bend a test to make it pass** (23.12.2026). When a test or check fails, fix the program. Do not loosen, skip
  or delete the test, and do not repeat it until it happens to pass. If the test itself is wrong or out of date, correct it, and tell
  the user what changed in it and why. The same goes for a check that judges your own work.
- **Independent security review before committing input-handling features.** When a feature takes data from outside
  (e-mail, web forms, an API endpoint, uploaded files), a fresh Opus `medium` agent that did not build it reviews it
  read-only before the commit: injection, escaping, permissions, resource exhaustion, secrets in logs. Fix what it
  confirms, then commit.
- **Before pushing to a public repository:** read `before-push.md` in this skill's folder and follow it in order (tests, author
  addresses and secrets, a fresh review, the user's consent, then the checks on GitHub). Never push without the user's consent.
- **Several agents checking pages in browsers at once, or editing files from a shell on Windows:** read `browser-and-windows.md`
  in this skill's folder first.
- **Edits made by a script** (`sed`, Python and the like) can rewrite the line endings of the whole file on any system. Check
  `git diff --stat` before committing: only the intended lines may have changed.
