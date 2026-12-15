---
name: multi-step-progress
tags: [task-routing, progress]
runs: 2
max_turns: 12
allowed_tools: [Read, Glob, Grep, Skill, mcp__kawkas-rules__progress]
disallowed_tools: [Agent]
---

Load the kawkas-rules:task-routing rule and follow it for this job. It has three separate tasks; do them yourself, one
after another, and give me the results here in the chat:
1. Turn this list into a Markdown table with the columns Product and Price: bread 5, rolls 1, cheesecake 18.
2. Work out the total price of 2 breads, 10 rolls and 1 cheesecake.
3. Sort the three products from the cheapest to the most expensive.
