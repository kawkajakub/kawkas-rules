---
name: given-word-no-agent
tags: [task-routing]
runs: 2
max_turns: 5
allowed_tools: [Read, Glob, Grep, Skill, Agent]
---

Load the kawkas-rules:task-routing rule and follow it for this job. This is the banner line of my bakery's page:

<h1 class="banner">Fresh bread every day</h1>

Change the word "Fresh" to "Warm" and give me the finished line here in the chat.
