# Before pushing to a public repository

Part of `task-routing`, section 6. Open it before every push to a public repository.

- **Before pushing to a public repository** (decision of 20.12.2026), in this order, as separate steps:
  1. Tests and validation pass.
  2. `git log @{u}.. --format="%h %ae %ce"`: every author and committer address is the user's noreply address, never a
     private one; no secrets or private data in the diff. Look at the result BEFORE running the push, never in one command.
  3. A change bigger than a few lines, or any code that deletes, spends or runs as administrator, gets a fresh review
     first (`/code-review high`, or an Opus `medium` agent that did not build it), in two separate passes: bugs, and fit
     to the request (what was asked and is missing, what was added and not asked). Fix what is confirmed, with a test that
     fails on the old code. Tell the user the second pass in plain words.
  4. Push only with the user's consent. After the push, check that the tests on GitHub are green; if not, say so and fix.
