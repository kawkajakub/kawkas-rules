---
description: Show in one line how much of the plan's usage limits is used, the level (green/red) that task-routing will apply, and when the limits reset.
---

Read the account's usage with `mcp__ccd_session_mgmt__get_usage` (load it with ToolSearch first if it is deferred).
Do nothing else: no agents, no file edits.

If the tool is not available in this session (for example in the terminal), say in one sentence that the limits can't
be read here and that the Claude desktop app shows them; then stop.

Otherwise compute, as in the `task-routing` skill of Kawka's Rules:
- 5h = percent of the 5-hour limit; week = percent of the weekly limit (all models); Fable = percent of the weekly Fable
  limit (if listed);
- pace = week minus the share of the week already gone (days to reset X → gone = (7 − X) / 7);
- context = percent of this conversation's context window;
- level: RED if 5h > 80 % or week > 85 % (bigger tasks only after asking); otherwise GREEN. There is no yellow level:
  task-routing never lowers a task's level because of usage.

Answer in the user's language, at most four short lines:
1. a coloured dot and the level, e.g. "🟢 zielony — można pracować normalnie" /
   "🔴 czerwony — tylko małe zadania bez pytania";
2. "5 h: N % (reset za …) · tydzień: N % (reset za …)" and, if listed, "Fable: N %". Add a forecast for the 5-hour
   window to this same line: elapsed = 5 h − time to reset; rate = percent used / elapsed; if at this rate the window
   reaches 100 % before the reset, add "w tym tempie limit 5 h skończy się za ok. X" (hours and minutes, rounded to
   5 min); otherwise add "w tym tempie wystarczy do resetu". If elapsed is under 30 min (too little data), add
   nothing and say nothing about it (decision of 19.12.2026);
3. the pace in plain words only if it is above +10 ("tydzień schodzi szybciej niż czas");
4. "rozmowa: N % pamięci" and, above 70 %, "po skończonej pracy warto zacząć nową sesję" (never mid-work).
