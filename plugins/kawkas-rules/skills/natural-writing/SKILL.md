---
name: natural-writing
description: Kawka's Rules - natural writing. Load before handing over any English or Polish text meant to be published or sent (script, title, description, post, comment, offer, message, README), so it does not sound like AI wrote it. Also load it BEFORE planning an offer, positioning, customer research or any selling text: it says which marketing skill to use.
---

# Natural writing

For texts an AUDIENCE will read or hear. How to talk to the user himself is in `plain-language`; whether the facts hold
is in `facts-with-sources`.

## Selling: pick the skill first (decision of 1.01.2027)
For an offer, a product's positioning, customer research or a text meant to persuade, load the skill from this table before
writing, at most two per job and only those on this session's list (one exception is described below the table). Then check the text as described below.

| Job | Skill to load |
|---|---|
| Who the product is for, what makes it different, which words we use (do this first in a new project) | `product-marketing` |
| The offer itself: what is in it, guarantee, trial, when to give the price | `offers` |
| Conclusions from interviews, reviews and forum posts; what to ask next | `customer-research` |
| Making a page, post or message more convincing, honestly | `influence-psychology` |
| Checking a finished text for its levers and for unfair tricks | `marketing-psychology:persuasion-audit`, `marketing-psychology:dark-pattern-check` |

SEO and GEO/AEO of a website are in the table of `visual-design`.

- **The user's honesty rules win over these skills.** Never take over their invented examples: no made-up numbers, opinions,
  customers, deadlines or shortages, no promised results. Where proof is missing, write that it is missing.
- `product-marketing` keeps its card in `.agents/product-marketing.md`. If the project has its own notes folder, put the card
  there and leave only a pointer in `.agents`. Ask only for what the project's notes do not say.
- A skill missing from the session's list: read its instructions from the source and follow them
  ([offers, product-marketing, customer-research](https://github.com/coreyhaines31/marketingskills),
  [influence-psychology](https://github.com/wondelai/skills),
  [Marketing Psychology Kit](https://github.com/grayskripko/marketing-skills/tree/storm/plugins/marketing-psychology)). Installing it follows `ask-before-spending`.
- Writing and judging such texts is creative, so `task-routing` applies (Z3).

## How to use it
1. Write the draft, or take the user's text.
2. Open the list for that language only: `en.md` for English, `pl.md` for Polish. Polish has its own faults; never check
   it against the English list. A translation is checked against the list of the language it ends up in.
3. Mark the hits, then decide:
   - **One hit is a coincidence.** Leave it, unless the sentence is better without it.
   - **A cluster is the problem:** three or more different hits close together, or one pattern that keeps coming back.
     Rewrite that passage from its meaning; swapping single words is not enough.
   - Leftovers of a chat window (last row of each list) always go, even one.
4. Read the result aloud. Where you stumble, or where nobody would say it, fix it again. Check that the rewrite did not
   bring in a new pattern from the list.
5. Tell the user in one line what changed, e.g. "Cut the summary ending and two empty adjectives."

## Never change
- Facts, numbers, dates, names, quotes, source titles, licence and credit lines.
- The user's own phrasing and jokes, and a channel's deliberate formulas (a fixed opening phrase, words in CAPS, dry
  fragments such as "Funding: none.", a closing open question). The project's notes say which ones are deliberate.
- A text the user did not ask to have changed: list the sentence and a suggestion instead.

If a sentence is vague because the fact is missing, do not invent one. Ask, or cut the sentence.

## What it is not
A style aid, not a detector. People use every one of these patterns too. Never claim that a text "was written by AI",
the user's or anyone else's; say which sentence reads badly and why.
