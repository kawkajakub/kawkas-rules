---
description: Write a short hand-over note so the work can continue in a fresh session instead of compressing this one, and give the exact line to type in the new session.
argument-hint: "[what the next session should focus on; empty = everything unfinished]"
---

Write a hand-over note for the work done in this conversation, so a fresh session can continue it. Idea and structure
adapted from simplybychris/handoff-skill (MIT licence, https://github.com/simplybychris/handoff-skill). The only file
you create is the note: do not edit, move or delete anything else, do not start agents, do not commit.

Focus (optional): $ARGUMENTS

1. Get the time from the shell (`date +%Y-%m-%d-%H%M`). Note path: if the project has a `docs` folder,
   `docs/HANDOFF-<time>.md`; otherwise `<cwd>/.claude/handoff/HANDOFF-<time>.md` (create the folder).
2. Write the note in the user's language, short (about one screen, plain words, no filler), with these sections and
   only those that have content:
   - **Goal** - what the user wants in the end, in one or two sentences.
   - **Done** - what is finished, with file paths and commit hashes.
   - **Next** - ordered steps; the first one is what to do right away. If a focus was given above, put it first.
   - **Decisions** - what was decided and why (including what was tried and rejected, so nobody repeats it).
   - **The user's words still in force** - standing instructions, limits and refusals, quoted exactly as the user wrote them, with
     the date if known. A yes to one action (a push, a purchase, a deletion) is not a standing instruction: write that it was
     used, or what exactly is still waiting for a yes.
   - **Open questions** - what the user still has to answer.
   - **Key files and commands** - where things are and how to run or check them.
   - **Not verified** - what was assumed, not tested, or could be out of date.
   Copy numbers, names, versions and paths from the files or command output, not from memory: automatic summaries of long
   conversations lose such details. If this conversation was already summarized, say so under "Not verified".
   Write only what was really said or done in this conversation; do not guess. Do not put passwords, keys or tokens
   in the note.
3. Tell the user in one or two plain sentences where the note is, that they can open a new session now, and give the
   exact line to type there, with the real path:
   `przeczytaj <full path of the note> i kontynuuj`
   (in English if the user writes in English: `read <path> and continue`). Do not suggest closing this session
   yourself and do not start the next steps here.
