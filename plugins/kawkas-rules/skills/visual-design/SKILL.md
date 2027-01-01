---
name: visual-design
description: Kawka's Rules - visual design. The user's standing rule for any work on how something looks or moves (a page, screen, card, dashboard, landing page, login, colours, spacing, animation, "make it nicer / more readable") and for the SEO of a public website, in every project. Load it BEFORE designing or changing any look. It says to use the installed design skills, to read the project's saved design notes, and to write down what the user's references taught us.
---

# Visual design: use the installed design skills and remember the references

The user installed design skills on purpose and expects them to be used every time, without being reminded.

## 1. Before the first visual change
- Read the project's own design notes first (e.g. `docs/wyglad-i-ruch.md`, a design system, earlier decisions). What the
  user already decided, and the product's brand, win over any skill.
- Load the skill(s) for the job from this table, at most two per job, and only those on this session's list
  (decision of 19.12.2026; one exception is described below the table):

  | Job | Skill to load |
  |---|---|
  | Small web page or one screen | `frontend-design:frontend-design` |
  | Company website or landing page | `frontend-design:frontend-design` + `anti-slop-website-design:anti-slop-website-design` |
  | Company or product page that should be checked by scripts at five widths | `design-taste-frontend` alone, in place of the two above |
  | Larger website or web app, or lifting a finished page to a high standard | `impeccable:impeccable` or `impeccable` (its `audit`, `critique`, `polish` commands) |
  | Names, slogans, headings and ideas left open, or "too generic", "boring" | `antialgorithm` |
  | Page built from a picture of its design | `image-to-code`; making the picture costs money, so ask first |
  | Animation or film driven by scrolling: building one from scratch | `scroll-scrubbed-visual-sequence` + `plynna-animacja-przewijaniem` |
  | Animation or film driven by scrolling that stutters, jumps, or looks grainy or blurred | `plynna-animacja-przewijaniem` (measure first, then fix) |
  | Dashboard, chart, meter, stat tile | `dataviz` + `frontend-design:frontend-design` |
  | Side panel or bar in Claude Code | `plugin-authoring` + `dataviz` |
  | Promo image for a company | `obrazy-promocyjne-ai:obrazy-promocyjne-ai` |
  | Thumbnail, channel banner, icon | no skill fits: follow the project's notes, then check it small (about 200 px wide) |
  | Reviewing a finished look | `ui-design-review:ui-review`, then `ui-design-review:ui-polish` for the fixes the user picks |
  | Checking the code of a finished web page against a list (forms, keyboard, focus, speed, images, motion) | `web-design-guidelines` |
  | Clicking through and photographing a page in a real browser | `playwright-cli` |
  | SEO of a public website (titles, addresses, language versions, sitemap, structured data) | `claude-seo:seo`; when it is not on the list, `seo-audit` |
  | GEO/AEO: being quoted in AI answers (AI Overviews, ChatGPT, Perplexity) | `claude-seo:seo-geo`; when it is not on the list, `ai-seo` |
  | Accessibility of a public page | `design:accessibility-review` |
  | Wording of buttons and messages | `design:ux-copy` |

- Building and reviewing are separate jobs: load a review skill only once there is a rendered result.
- Impeccable: the user wants it used whenever it helps, without being asked; choose it yourself for web pages. Its
  automatic checks come only with the plugin (`impeccable:impeccable`), where they are on unless the project's
  `.impeccable/config.json` says `"enabled": false`; the skill alone (`impeccable`) has none. Where they are off or missing, run
  `audit` or `polish` yourself on the finished page and do not switch them on without asking. In a project that is not a website
  (films, scripts) and where they get in the way, switch them off for that project only (`impeccable hooks off`), and tell the user.
- `design-taste-frontend` has house rules of its own (one section per screen, nothing moves with the scroll, no captions,
  stand-in photographs). On a page the user has already approved, use it only to find faults and drop every finding that
  goes against the user's decisions.
- `scroll-scrubbed-visual-sequence` offers GSAP for pinning: use it only where the project already has it, otherwise write the
  version without a library.
- `web-design-guidelines` has typography rules for English (Title Case, `&` instead of "and"): skip them in Polish and other
  languages.
- When impeccable or `web-design-guidelines` is not on the session's list, or neither `claude-seo` nor its stand-in
  (`seo-audit`, `ai-seo`) is (often in cloud sessions), read its instructions from the source and follow them: [impeccable](https://github.com/pbakaus/impeccable),
  [web-design-guidelines](https://github.com/vercel-labs/agent-skills),
  [claude-seo](https://github.com/AgriciDaniel/claude-seo). Reading only: installing them, or running a program they
  download, follows `ask-before-spending`.
- When a skill disagrees with this file or the project's notes, these win. In particular: no new library, paid image
  generation or extra design files (`PRODUCT.md`, `DESIGN.md`) without asking; a pure black `#000` theme stays black.
- Do not load `design-skills:*` by default: the shorter skills above cover the same ground.
- Agents can't see this conversation: name the skills in the brief and tell the agent to load them, and give it the
  project's design notes. Visual work is creative, so `task-routing` applies (Z3; a small touch-up is Z0, done by yourself).
- Tell the user in one line which skills were used.

### New page or app, or a big rebuild (decision of 22.12.2026; not for small changes)
- **Three layout sketches first:** three different structures, unstyled, each with one plus and one minus, and which one you
  recommend. The user picks one before anything is built.
- **Name-swap test:** put a competitor's name on the page. If it still fits, it is too generic. Do it on the sketches (a late
  failure means starting over) and once more on the finished page.
- **Order of fixes after building:** spacing, wording, type, colour and contrast, details, motion last. This is the order of
  polishing only: the real texts are written before the build.
- **Nested corners** (part of "details"): inner radius = outer radius minus the padding between them. If that gives zero or
  less, use the page's normal small radius.

## 2. Motion
- Motion must explain something: what changed, what is in progress, where a thing went. It plays once, is short, and
  never delays work. No decoration that keeps moving in a tool people use all day.
- Always respect `prefers-reduced-motion`. Prefer what the project already has (CSS, its own small script); a new library
  or build tool only after asking.

## 3. References the user shows (a profile, a page, a film, a screenshot)
- The same day, write the takeaways into the project's design notes: the link, what it shows, what we take, what we
  reject and why, and which ideas are still open. Take ideas, never someone else's code or graphics.
- Later, "use what we learned from that profile" means: read those notes. If they are missing, find the conversation and
  write them then.

## 4. After the change
Look at the result at phone, tablet and desktop width, in light and dark mode if the product has both, and write the
decision into the design notes.

**List the choices the user did not make** (decision of 28.12.2026). While working, keep a short list of the look and style
decisions that were not in the request or the project's notes. In the closing message show the ones that matter, at most
five, one line each: what you chose, and the other option you considered. This also covers the look of films and graphics.
Skip it for a small touch-up, and never invent alternatives you did not consider. Agents that do visual work return this
list with their result, so say so in the brief.
