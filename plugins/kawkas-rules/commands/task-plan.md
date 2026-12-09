---
description: Show how the current request (or the one given) splits into tasks, each task's complexity Z0-Z5 and the executor, model and effort it would get - without starting any work.
argument-hint: "[request to plan; empty = the current request]"
---

Apply the `task-routing` skill from Kawka's Rules (load it first) to this request, but DO NOT start any work, spawn any
agent or edit any file:

$ARGUMENTS

(If no request was given above, plan the user's most recent request in this conversation.)

1. Read the account's usage if `mcp__ccd_session_mgmt__get_usage` is available and name the level: green, yellow or red
   (with the 5-hour and weekly percentages and the time to reset).
2. Split the request into tasks, each with one checkable result, and mark which can run in parallel and which depend
   on another.
3. Show one table: task | complexity (Z0–Z5) and why, in a few words | executor (yourself / resumed agent / new agent)
   | model and effort. Apply the usage adjustment if the level is not green.
4. End with one line: the total number of agents and which tasks are the most expensive, then ask whether to start.

Answer in the user's language, plainly and briefly.
