---
name: visual-design
description: Kawka's Rules - visual design. The user's standing rule for any work on how something looks or moves (a page, screen, card, dashboard, landing page, login, colours, spacing, animation, "make it nicer / more readable"), in every project. Load it BEFORE designing or changing any look. It says to use the installed design skills, to read the project's saved design notes, and to write down what the user's references taught us.
---

# Visual design: use the installed design skills and remember the references

The user installed design skills on purpose and expects them to be used every time, without being reminded.

## 1. Before the first visual change
- Read the project's own design notes first (e.g. `docs/wyglad-i-ruch.md`, a design system, earlier decisions). What the
  user already decided, and the product's brand, win over any skill.
- Load the design skills that fit and are on this session's list:
  - building or reshaping a screen: `frontend-design:frontend-design`;
  - a company website or landing page: also `anti-slop-website-design:anti-slop-website-design`;
  - charts, meters, stat tiles: `dataviz`;
  - reviewing the result: `design:design-critique`, `design:accessibility-review`; button and message wording: `design:ux-copy`.
- Agents can't see this conversation: name the skills in the brief and tell the agent to load them, and give it the
  project's design notes. Visual work is creative, so `task-routing` applies (Z3).
- Tell the user in one line which skills were used.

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
