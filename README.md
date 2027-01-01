<p align="center"><img src="plugins/kawkas-rules/.claude-plugin/icon.png" width="160" alt="Kawka's Rules icon: a jackdaw"></p>

# Kawka's Rules

A Claude Code plugin with one person's standing rules for working with Claude — in every project, on every computer.
Each rule is a small skill that Claude loads by itself when it fits the work; three slash commands show the task plan,
the usage limits and a usage report on demand. No servers and no network access: instructions, one local log file and a small progress band (see below).

## What's inside

| Rule (skill) | When Claude uses it | What it does |
|---|---|---|
| `task-routing` | once per session, before the first multi-step plan or the first subagent | Splits the work into tasks, rates each task's complexity Z0–Z5 and gives it the cheapest executor that will get it right (itself, a resumed agent or a new agent, with a model and effort level); has one sample finished before the parallel rest and known faults fixed before an agent reports; checks the usage limits first and asks before bigger tasks when they run high (never a cheaper model because of them); logs every agent run. |
| `plain-language` | before every message to the user | Replies in the user's language, short and simple, for a non-developer; honest about what was and wasn't checked, with evidence before "done"; offers to save the user's corrections as standing rules. |
| `ask-before-spending` | before paid generations/APIs, downloads, installs, purchases | Quotes the cost (credits, size, source) and waits for a clear yes; prefers free options. Before installing a plugin, skill, mod or MCP server it runs seven safety checks at the source. |
| `facts-with-sources` | before writing or checking factual content | Every claim gets a source the user can open (two for the key ones); disputed claims are marked or cut; media licences are recorded. |
| `visual-design` | before designing or changing how anything looks or moves, and for the SEO of a public website | Picks the installed design skill for the job from a table, reads the project's design notes, keeps motion purposeful, writes down what the user's references taught us, and lists the look and style choices the user did not make. |
| `natural-writing` | before handing over an English or Polish text to be published or sent, and before planning an offer or a selling text | Picks the marketing skill for the job from a table. Checks it against a short list of phrases that make a text sound like AI wrote it (separate lists for English and Polish) and rewrites the clusters; never changes facts, quotes or the user's own style. |

| Command | What it does |
|---|---|
| `/task-plan [request]` | Shows how the request splits into tasks, each task's complexity and the model/effort it would get, and the current usage level — without starting any work. |
| `/limits` | One line: how much of the 5-hour and weekly limits is used, the level task-routing will apply (green / red), when they reset, a forecast of whether the 5-hour limit lasts until its reset, and how full the conversation is. Needs the Claude desktop app (it reads the plan limits). |
| `/usage-report [days or project]` | Summarises the usage log: per complexity level, the average final context size and time of agent runs and how often they needed fixes (small touch-ups are counted separately), the rows with missing tokens or with a model other than the table's, and 1–3 concrete suggestions for moving the thresholds. Workflows are shown separately. Read-only. |
| `/handoff [focus]` | Writes a short hand-over note (goal, done, next steps, decisions, the user's words still in force, open questions, key files, what was not verified) to the project's `docs` folder or `.claude/handoff/`, and gives the exact line to type in a fresh session. Use it instead of compressing a long conversation. Edits nothing else. Idea adapted from [simplybychris/handoff-skill](https://github.com/simplybychris/handoff-skill) (MIT). |

**Progress band.** When Claude splits a request into two or more tasks, a row appears above the prompt: a pixel-art
jackdaw that hops and steps left and right while the work is in progress and, when the job is done, pops forward and
opens its beak three times like a cuckoo-clock bird before standing still; the
job's title, a pixel progress bar and "done/total · Z-level of the current task" (e.g. `2/5 · Z3`); a green dot
pulses on the icon while a subagent is at work, and ✕ hides the row. Claude feeds it through the plugin's `progress`
tool (`hooks/band.tsx`, a Claude Code hooks module), which answers every new plan with a reminder to check the usage
limits. When work continues after a stage is done, Claude starts a new plan in the band at once, so it
never stays empty while agents work. The desktop app draws it as a graphic, the terminal as a text bar.

## How task routing works

1. **Check the usage limits** before larger work (see 3), then **split** the request into tasks, each with one
   checkable result. Independent tasks may run in parallel (each with
   its own files); dependent ones run in order. When several parts share a style, one hard piece is finished and
   corrected first, then the others start.
2. **Rate** each task's complexity — how much must be read, how uncertain the solution is, what a mistake costs,
   whether judgement is needed, how many steps:

   | Complexity | Example | Executor | Model / effort |
   |---|---|---|---|
   | Z0 trivial | change one value in a file already open in the conversation, put in a word the user gave | Claude itself | — |
   | Z1 mechanical | renames, conversions, run the tests and report | agent | Haiku low (Sonnet low if code must be read) |
   | Z2 simple | gather facts on the web, a small script, a checklist review | agent | Sonnet medium |
   | Z3 medium | a feature that needs design choices or has no tests, a refactor, every creative task except a small touch-up | agent | Opus medium |
   | Z4 hard | a large new system, the foundations of a large module, a high-risk decision, a bug with an unknown cause | agent | Opus high |
   | Z5 hardest | a task Opus high already failed once | a new agent | Opus high |

   **Opus high only where it pays off:** besides large builds and unknown causes, the foundations of a new, large module
   or feature (new data model, architecture, high risk), Z5 tasks and high-risk decisions (security, money, data loss). Planning fixes and ordinary batches,
   analyses and visualisations of existing material, reviews and reports go to the main conversation or Opus medium.

   **Every creative task** (names, logos, banners, thumbnails, visual style, scripts, jokes, sound choices, judging
   what is catchy) is Z3 — an Opus medium agent, never a cheaper model. The one exception: a small touch-up of an existing piece (one
   sentence, a label, a shade) is done in the main conversation; names, titles, thumbnails, openings and punchlines still go to the agent. Putting in the exact wording or value the user gave is not creative: that is Z0 (Z1 when it is a rename across many files).

   **Agents** are started as the built-in general-purpose type (Explore for read-only searching and for fresh listeners and viewers), always with the
   model and effort from the table; agent types from other plugins are not used. A workflow (many agents at once) runs
   only when the user asks for it or has switched that mode on, and its agents follow the same table.

   A fix in code that an agent built goes back to **that agent** (it already knows the code). After a failure the cause comes first: an unclear brief or a broken tool is fixed and retried at the same level. A task that proves harder
   than rated moves up **one** level. An agent that failed is not resumed: a new one gets its findings. Z4 and Z5 use the
   same model and effort, so from Z4 to Z5 the change is that fresh agent, not a stronger model. Never `max`/`xhigh`
   unless asked; skills that name a model for a step win.

   **Every brief ends the same way:** fix the faults you know of before reporting (read-only reviews only report), do only what
   was asked, save each finished part, never loosen a check, stop after three failed tries; then the limits the user set.
3. **Adjust for usage** (Claude desktop app, which can read the plan limits): a task's level is never lowered because of
   usage; above 80 % of the 5-hour limit or 85 % of the week, only small tasks run without asking; a long
   conversation (> 50 % of the context window) hands multi-step work to fresh agents; a new session is
   suggested only after a finished batch, never in the middle of work.
4. **Save tokens in the main conversation**: agents do the work, the main conversation splits, reviews and reports.
   After a finished batch in a long conversation (over 70 % of the context window) Claude writes a hand-over note and suggests a new
   session; pages are checked as text first and screenshots only where the look matters; big browser checks (8+ screens)
   go to a Sonnet agent with a checklist; agent briefs point at exact files and lines. The review of every agent's diff,
   the tests and a look at the result are never skipped.
5. **Safe parallel work**: commit only your own files when others work in the same folder; a fresh agent reviews
   security before committing anything that takes outside input (e-mail, forms, API, files); before a push to a public
   repository: tests, the author address, a fresh two-pass review and the user's consent; parallel browser checks
   use separate host names and ports, and leftover test servers are stopped; on Windows, no `sed -i` edits (line endings,
   UTF-8). Claude never adds a new ban, check or approval step to the rules, its memory or a brief without the user's yes;
   a limit given for one task ends with that task.

Why: a fresh agent can't see the conversation and must re-read the code, so tiny edits are cheapest done in place;
large builds deserve a strong model, but "max" effort is rarely needed and burns the limits fastest.

## Usage log
The table above is a first guess. To check it against reality, Claude appends one line to
`~/.claude/kawkas-rules/usage-log.csv` after every subagent run (on Windows: `%USERPROFILE%\.claude\kawkas-rules\`):

```
date,project,task,complexity,round,model,effort,tokens,tool_uses,duration_s,outcome
2026-12-09 14:35,my-shop,contact form tests,Z2,1,sonnet,medium,41200,23,185,fixes
2026-12-09 14:41,my-shop,contact form tests,Z2,2,sonnet,medium,9800,6,52,accepted
```

`outcome` is `accepted`, `touch-up` (most of it accepted, small faults sent back or repaired), `fixes` (a main part redone)
or `failed`; `tokens` is the size of the agent's context at the end, not its consumption, so it is never added up; `round` counts the runs of one task (2 and up are
fixes or retries). A workflow gets one line for all its agents, with `workflow` in the task and `mixed` as the model. Only
the project folder's name is stored, never its path or any file content. Run `/usage-report` (optionally
`/usage-report 30` for the last 30 days, or `/usage-report my-shop`) to see, per level, the average context size and time and the fix
rate, with suggestions such as "Z2 on Sonnet medium needed fixes 40 % of the time: consider Opus medium". You then edit
the thresholds in `skills/task-routing/SKILL.md` yourself; nothing changes automatically. Delete the CSV to start over.

How it is written: Claude appends the line with its own shell (PowerShell on Windows, bash/zsh on macOS and Linux), so
it works in the terminal and in the desktop app with nothing extra to install. Claude Code may ask permission the first
time; choose "always allow" for that command. The log relies on Claude following the rule, so an occasional run may be
missing — fine for averages. (A desktop-app hook could record tokens automatically, but it would not know the
complexity rating or whether the result was accepted, and it would not run in the terminal.)

## Tests
`plugins/kawkas-rules/evals/` holds eight automated cases for `claude plugin eval`: each rule must load when its kind of
request comes in (a multi-step plan, a non-developer's question in Polish, a 4 GB download and an install, facts for a
history video), task-routing must NOT load for a one-line question, a word the user gave must be put in without an
agent, a request with several tasks must be reported to the progress band, and `/usage-report` must not invent numbers
when there is no log. Run them from the plugin folder after every change to the rules (the flag lets the progress case
call the plugin's own tool):
```
claude plugin eval . --no-publish --allow-tools mcp__kawkas-rules__progress
```
Each case runs twice with the plugin and twice without it (to show the difference) and costs a few cents of usage;
the whole suite takes about two minutes. Results go to `evals/results/` (not shipped). Last run (1.5.0, the
six cases of that time): all pass with the plugin; without it the four rule cases score 0.

## Install

1. Install Claude Code (claude.com/download, or `irm https://claude.ai/install.ps1 | iex` on Windows,
   `curl -fsSL https://claude.ai/install.sh | bash` on macOS/Linux) and sign in.
2. Run:
   ```
   claude plugin marketplace add kawkajakub/kawkas-rules
   claude plugin install kawkas-rules@kawkas-rules
   ```
3. Start a new Claude Code session. Try `/task-plan build a contact form with tests`.
4. Recommended: make the rules certain to load. Claude loads each rule when its description fits the task, which
   usually works, but a line in your global `CLAUDE.md` (`~/.claude/CLAUDE.md`, create it if missing) makes it a
   standing instruction in every project:
   ```
   ## Kawka's Rules
   Once per session, before the first multi-step plan or the first subagent, load the skill
   `kawkas-rules:task-routing` and apply it in full; load it again only if its text is gone from the conversation. The plugin's other rules always apply too: load
   `plain-language`, `ask-before-spending`, `facts-with-sources`, `visual-design` and
   `natural-writing` when they fit.
   ```

Updates: `claude plugin marketplace update kawkas-rules` fetches the latest version from GitHub (or turn on automatic
updates for this marketplace in `/plugin`).

Without GitHub access: download the repository as a ZIP, unzip it to a permanent place (e.g. `C:\claude\kawkas-rules`
or `~/claude/kawkas-rules` — Claude reads the plugin from there, don't delete it) and run
`claude plugin marketplace add <that folder>` instead of the first command.

To use your own rules, edit the skills in `plugins/kawkas-rules/skills/` (each is plain Markdown) or add a new folder
with a `SKILL.md`.

## Also in this marketplace: Kawka's Cleanup

A second, separate plugin: a **safe Windows 10/11 disk cleanup** (`windows-disk-cleanup` skill). Claude scans the disk
read-only, explains what takes the space, asks which groups to clean and which peripherals you use, and then a script
removes only what you approved, asking yes/no at every step; afterwards Claude checks the log. It has its own
repository, with details: [kawkajakub/kawkas-cleanup](https://github.com/kawkajakub/kawkas-cleanup) (current version
1.1.0: the script cleans only a short list of known places and refuses everything else).
```
claude plugin install kawkas-cleanup@kawkas-rules
```

## Also in this marketplace: Kawka's Flock

<img src="https://raw.githubusercontent.com/kawkajakub/kawkas-flock/main/.claude-plugin/icon.png" width="96" alt="Kawka's Flock icon: three pixel-art jackdaws on a wire">

A third, separate plugin (*Stadko kawek*): a side pane with a **flock of pixel-art jackdaws in costumes**, one per
subagent, with each agent's task, progress bar, tokens, estimated cost and time. It opens at the start of every session
and is the only agents panel that task-routing uses. Details:
[kawkajakub/kawkas-flock](https://github.com/kawkajakub/kawkas-flock).
```
claude plugin install kawkas-flock@kawkas-rules
```

## Roadmap
- [x] Rules as skills: task-routing, plain-language, ask-before-spending, facts-with-sources, visual-design, natural-writing
- [x] `/task-plan` command
- [x] `/limits` command: usage level and time to reset in one line
- [x] Usage log: what each agent used vs. its complexity rating, to tune the thresholds (`/usage-report`)
- [x] Automated tests (`claude plugin eval`) that the rules load when they should
- [x] Plugin icon (a jackdaw — "kawka" in Polish; drawn by `make_icon.py`, option A)
- [x] GitHub repository: install and update with one command
- [x] Second plugin: Kawka's Cleanup (safe Windows disk cleanup)
- [x] Third plugin: Kawka's Flock (subagents as a flock of jackdaws)

## Version history
- 1.45.0 — natural-writing: a table of marketing skills to load before an offer, positioning, customer research or a selling text (`product-marketing`, `offers`, `customer-research`, `influence-psychology`, Marketing Psychology Kit), with the user's honesty rules above them; visual-design: `seo-audit` and `ai-seo` stand in when `claude-seo` is not installed (decision of 1.01.2027).
- 1.44.0 — visual-design: two skills for animations driven by scrolling added to the table, `plynna-animacja-przewijaniem` (stuttering, jumps, grain, blur) and `scroll-scrubbed-visual-sequence` by Meng To (building one from scratch) (decision of 1.01.2027).
- 1.43.1 — visual-design: the note on Impeccable now says when its automatic checks exist (plugin: yes, skill alone: no) and what to do in each case (31.12.2026).
- 1.43.0 — visual-design: `antialgorithm`, `design-taste-frontend`, `image-to-code` and `playwright-cli` added to the skill table; Impeccable is used without its automatic checks (decisions of 31.12.2026). Also: two skills added to the table, `web-design-guidelines` (checking a finished web page against a list) and `claude-seo` (`seo` for a public website, `seo-geo` for AI answers, so the rule now loads for SEO too); when these or Impeccable are not installed in a session, their instructions are read from the source, without installing or running anything (decision of 30.12.2026).
- 1.42.0 — task-routing: fresh listeners, viewers and blind comparisons run as Explore, which starts without CLAUDE.md and the memory index; after a failed attempt the cause comes first, then a higher level; trial of 10 tasks: clear-spec code with tests on Sonnet medium (31.12.2026).
- 1.41.0 — `/handoff`: the note quotes the user's standing instructions, limits and refusals word for word, a one-time yes is not carried over, and numbers, names and paths are copied from files, not from memory (30.12.2026).
- 1.40.0 — task-routing: Opus high instead of Fable everywhere (decision of 22.12.2026); known faults are fixed before reporting; one sample before the parallel rest; one fixed block ends every brief; no new bans, checks or approval steps without the user's yes; honest log: outcome `touch-up`, `tokens` is the final context size and is never added up, `/usage-report` counts accordingly; repeated rules joined, the agents panel moved to its own file (30.12.2026).
- 1.39.0 — task-routing: before advising on an expensive or hard-to-undo decision, ask two fresh agents, one looking for flaws and one judging as an outsider without background (decision of 28.12.2026; idea from LLM Council).
- 1.38.0 — visual-design: after visual work, list the look and style choices that were not in the request, at most five, each with the other option considered (decision of 28.12.2026).
- 1.37.0 — task-routing: small creative touch-ups of an existing piece (one sentence, a label, a shade) are done in the main conversation; names, titles, thumbnails, openings, punchlines and anything new still go to an Opus agent (decision of 24.12.2026).
- 1.36.0 — task-routing: when something should get faster, simpler or cheaper, set a number first, measure, and improve until it is met; matters of taste get no invented numbers (decision of 23.12.2026).
- 1.35.0 — task-routing: stop and ask the user after three failed fixes of the same error, and never loosen, skip or delete a test just to make it pass (decisions of 23.12.2026).
- 1.34.0 — task-routing: an acceptance list before every Z4 and Z5 task, a lasting copy after every accepted stage, and a check for newer rules before each new stage of a long conversation (decisions of 23.12.2026).
- 1.33.0 — task-routing: the long rule is split: usage log details, the checklist before a push, and browser/Windows notes are separate files read only when needed (wording unchanged); new: awkward data in every brief from the start, check line endings after scripted edits. plain-language: when the user's words can mean more than one thing, name what you mean first (decisions of 23.12.2026).
- 1.32.0 — task-routing: Kaizen - after every finished stage a short look back and 1-3 small improvements within the task; bigger ideas go on the list (decision of 23.12.2026).
- 1.31.0 — task-routing: tests and check scripts worth running again are kept in the project folder, not in a temporary one (decision of 23.12.2026).
- 1.30.0 — task-routing: finish what was asked and report minor side effects at the end instead of stopping; the approval rules for spending, deleting, sending, publishing and secrets stay (decision of 22.12.2026).
- 1.29.0 — task-routing: another agent's objection is checked, not obeyed (consent, spending, deleting, secrets and publishing still stop the work); extra ideas are listed at the end instead of being done unasked (decision of 22.12.2026).
- 1.28.0 — visual-design: for a new page or a big rebuild three layout sketches to choose from, a name-swap test (would the page still fit a competitor?), a fixed order of fixes with motion last, and a rule for nested corners (decision of 22.12.2026).
- 1.27.0 — ask-before-spending: seven checks before installing a plugin, skill, mod or MCP server (who and how fresh, what runs by itself, what it tells Claude, network, updates, cost, clean removal), done read-only and reported in plain words before asking (decision of 20.12.2026).
- 1.26.0 — task-routing: a checklist before pushing to a public repository (tests, author address checked before the push, a fresh review in two passes: bugs and fit to the request, the user's consent, green tests on GitHub afterwards). This repository is now checked on GitHub after every push (decision of 20.12.2026). Marketplace: Kawka's Cleanup 1.1.1, Kawka's Flock 0.5.1.
- 1.25.0 — new rule `natural-writing`: before a text is published or sent, check it against a short list of phrases that make it sound like AI wrote it, 15 patterns for English and a separate 15 for Polish (one hit is a coincidence, a cluster is the problem; a style aid, not a detector; English list chosen from [AI Slop Detector](https://github.com/FeedHive/ai-slop-detector), MIT). visual-design: a table "job -> skill to load", at most two per job; Impeccable is chosen for larger web pages without asking, its automatic checks switched off only in projects that are not websites (decision of 19.12.2026).
- 1.24.0 — `/limits` adds a forecast for the 5-hour window on its second line ("w tym tempie limit 5 h skończy się za ok. X" or "wystarczy do resetu"; nothing in the first 30 minutes). task-routing: after a break of over an hour in a conversation above 50 % of context, offers `/handoff` once before new work (decision of 19.12.2026; other thresholds unchanged).
- 1.23.0 — plain-language: corrections become standing rules (ask once, then change the plugin); evidence before "done". task-routing: plan file (`docs/PLAN.md` or `.claude/handoff/PLAN.md`) for jobs over 5 steps (decision of 19.12.2026; thresholds unchanged).
- 1.22.0 — new command `/handoff`: writes a short hand-over note for a fresh session and gives the line to type there; task-routing now points to it in "Fresh session for the next batch" (thresholds unchanged). Idea adapted from simplybychris/handoff-skill (MIT).
- 1.21.1 — plain-language: always loaded at the start of every session before the first reply, also in a session started by another session (decision of 18.12.2026).
- 1.21.0 — new rule `visual-design`: before any visual work load the installed design skills and the project's design notes (agents too); motion only where it explains something; takeaways from the user's references are written down the same day.
- 1.20.0 — task-routing: exact wording or a value given by the user is Z0, not a creative task; how to start an agent (built-in type, model and effort always from the table); step 0: check the usage limits before splitting, with a reminder from the progress band at every new plan; a workflow or ultracode mode the user switched on counts as an explicit request, its agents follow the table and it gets one log line; repeated text removed. `/usage-report`: second rounds count as fixes, empty tokens and models other than the table's are reported, workflows are kept out of the averages. Two new test cases. Both READMEs corrected and made the same; marketplace: Kawka's Cleanup 1.1.0.
- 1.19.0 — task-routing: load the skill once per session (and again only after context compression), log agents without reloading it; Kawka's Flock is checked by the plugin name `kawkas-flock` from any marketplace. The user's CLAUDE.md gives the exact commands to refresh the installed plugin and to check its version.
- 1.18.0 — task-routing: the agents panel is Kawka's Flock (`/kawki`), always on; other agent panels and orchestrators (savvy-progress, savvy-flow) are not used and the user is told to disable them; if Flock is off or its panel is missing, say so.
- 1.17.0 — task-routing: an agent started for a planned task gets the task's title as its description, so progress views can match them.
- 1.16.0 — task-routing: safe parallel work — commit only your own files, independent security review for input-handling features, separate hosts and ports for parallel browser checks (and stopping leftover servers), no `sed -i` edits on Windows.
- 1.15.0 — task-routing: Fable only where it pays off — foundations of new large modules, Z5 and high-risk decisions; no longer for planning every job with 2+ tasks (overkill for fixes, analyses and status maps).
- 1.14.1 — task-routing: the progress band gets a new plan as soon as the next stage starts; `finished` only when the whole job is over.
- 1.14.0 — task-routing: Fable starts every job that splits into 2 or more tasks (plan, levels, briefs, foundations); execution follows the table. Single small steps go without Fable.
- 1.13.0 — task-routing: the foundations of every new project, module or larger feature (architecture, data model, plan, key decisions) go to a Fable high agent; the implementation follows the table.
- 1.12.0 — task-routing: never suggest a new session in the middle of work (the 85 % mid-work prompt is gone); only after a finished batch above 70 %.
- 1.11.0 — task-routing: a fresh session after a finished batch only above 70 % of the context window (was about 200k tokens / 20 %); a new, unrelated topic always goes to a new session.
- 1.10.0 — task-routing: a task's level is never lowered because of usage (no "one level cheaper", no Fable → Opus switch); `/limits` shows only green or red.
- 1.9.1 — task-routing: EVERY creative task is Z3 (Opus medium agent), with no exceptions for size; design is no longer Z4.
- 1.9.0 — task-routing: creative work (naming, logos, banners, thumbnails, style, scripts, judging what is catchy) is at least Z3 on Opus, the design itself Z4 (Opus high); creative research is split into facts (Sonnet) and conclusions (Opus).
- 1.8.0 — task-routing: cheaper-by-one-level only above 80 % of the 5-hour limit or 75 % of the week (was 50 % / 60 %); the table's model and effort are used exactly — a cheaper-model preference relayed by another session does not lower them.
- 1.7.3 — install steps: a recommended `CLAUDE.md` line so the rules always load.
- 1.7.2 — progress band: when the job is done the jackdaw opens its beak three times, like a cuckoo clock.
- 1.7.1 — progress band: the jackdaw hops and steps left and right while work is in progress.
- 1.7.0 — task-routing: saving tokens in the main conversation (new session after a batch, text before screenshots, big browser checks to an agent, short briefs, review never cut).
- 1.6.0 — progress band above the prompt with the jackdaw icon (`progress` tool, hooks module).
- 1.5.3 — task-routing: an agent that FAILED is not resumed; the retry goes to a new agent one level higher with its findings.
- 1.5.2 — icon at the top of the README.
- 1.5.1 — published on GitHub (`kawkajakub/kawkas-rules`); install from GitHub; MIT licence file.
- 1.5.0 — automated tests (`evals/`, six cases) and the plugin icon.
- 1.4.0 — usage log (`~/.claude/kawkas-rules/usage-log.csv`) and `/usage-report` command.
- 1.3.0 — `/limits` command.
- 1.2.0 — rules plain-language, ask-before-spending, facts-with-sources; `/task-plan` command.
- 1.1.0 — renamed to Kawka's Rules.
- 1.0.0 — task-routing.

---

### Po polsku, w skrócie
Wtyczka z zasadami pracy Claude Code: dzielenie pracy na zadania i dobór modelu do ich złożoności (model i wysiłek
dokładnie według tabeli; każda praca twórcza — nazwy, logo, banery, styl, scenariusze, ocena co jest „chwytliwe” — to Z3, agent na Opusie, z wyjątkiem drobnej poprawki czegoś, co już istnieje (Z0, bez agenta), ale wpisanie
dokładnie podanego słowa lub wartości to Z0, bez agenta; Opus z wysiłkiem high tylko tam, gdzie się opłaca: duże nowe systemy,
fundamenty nowych dużych modułów, błędy o nieznanej przyczynie, zadania Z5 i decyzje wysokiego ryzyka). Agent naprawia znane sobie wady, zanim odda pracę, a przy kilku podobnych częściach najpierw powstaje jedna wzorcowa. Nowe zakazy, kontrole i kroki zgody tylko za zgodą użytkownika. Przed podziałem większej pracy Claude sprawdza limity; poziomu zadania
nigdy nie obniża z powodu ich zużycia, tylko pyta przed większymi zadaniami. Workflow (wielu agentów naraz) tylko na
prośbę albo gdy ten tryb jest włączony przez użytkownika. Pozostałe zasady: prosty język, pytanie przed wydawaniem pieniędzy i pobieraniem, fakty ze źródłami. Komenda `/task-plan` pokazuje plan zadań przed
startem, a `/limits` jednym zdaniem pokazuje zużycie limitów i poziom (zielony/czerwony). Po każdym agencie
Claude dopisuje jedną linijkę do dziennika `~/.claude/kawkas-rules/usage-log.csv` (ocena Z, model, wielkość rozmowy agenta na końcu, czas, czy
trzeba było poprawiać); `/usage-report` podsumowuje go i podpowiada, które progi przesunąć. Osiem testów
automatycznych (pełna komenda w sekcji Tests) sprawdza, czy zasady włączają się wtedy, kiedy powinny.
Oszczędzanie tokenów: po zakończonej partii pracy, gdy rozmowa zajmuje ponad 70 % pamięci, Claude proponuje nową sesję, strony sprawdza najpierw
jako tekst, duże sprawdzanie w przeglądarce zleca agentowi na Sonnecie, ale zawsze sam przegląda wynik agenta. Przy pracy równoległej: commit tylko własnych plików, niezależny przegląd bezpieczeństwa przed commitem funkcji przyjmujących dane z zewnątrz, osobne adresy dla agentów sprawdzających w przeglądarce, na Windowsie bez `sed -i`. Ikona: kawka. Gdy praca ma 2 lub więcej zadań, nad polem promptu pojawia się pasek postępu z kawką
(np. `2/5 · Z3`), która w trakcie pracy podskakuje i drepcze w lewo i prawo, a na koniec, jak kukułka z zegara, trzy razy
otwiera dziób. Gdy praca idzie dalej po zakończonym etapie, od razu pojawia się nowy plan, więc pasek nie znika, gdy pracują agenci. Panel agentów to
osobna wtyczka Stadko kawek (`/kawki`), zawsze włączona; agent dostaje w opisie tytuł swojego zadania z planu, więc
panel i pasek wiedzą, co robi. Instalacja na nowym komputerze: zainstaluj Claude Code, potem
`claude plugin marketplace add kawkajakub/kawkas-rules` i `claude plugin install kawkas-rules@kawkas-rules`. Dla pewności, że zasady
zawsze się wczytają, dopisz do globalnego `~/.claude/CLAUDE.md` linijki z punktu 4 instrukcji instalacji.
License: MIT.
