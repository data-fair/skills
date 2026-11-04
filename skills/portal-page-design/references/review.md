# Visual review after publishing

A page that validates can still look broken. Review it as published, on screenshots, before telling
the user it is done. If you can't take screenshots, hand this checklist to the user and ask what
they see; don't claim the page looks right.

## Capture

- Desktop at 1440 px wide **and** mobile (about 390 px), the whole page.
- Judge sizes, grids and stacking on the captures, not by reasoning from the configuration.
- Embedded maps and charts may render blank in a full-page capture: check them in the live page.

## Check

1. **Hierarchy.** One `<h1>` (none from the page if the portal header shows the portal title); no
   jump from H2 to H4; one title per section; no orphan section at the end of the page; the table
   of contents reads like the page's outline.
2. **Rhythm.** No blocks glued together by accident; no gap of several hundred pixels; no double
   spacing where a section's padding meets a neighbour's margin; tight inside sections, wider
   between them.
3. **Overflow.** Long titles (a large title on mobile), wide markdown tables, screenshots, iframes
   and applications, grid cards with uneven text. Nothing scrolls sideways on mobile.
4. **Contrast.** In `default` and `dark` at least, all four themes if you can: colored titles on
   colored backgrounds, text over images, alerts, logos and diagrams with their own background (see
   `references/themes-and-contrast.md`).
5. **Content.** Links work and say where they go; embedded applications show for an anonymous
   visitor; images have an alternative text or are marked decorative; placeholder text is gone.
6. **The hurried visitor.** Read the first screen only, as someone who will leave in ten seconds:
   is the page's promise visible without scrolling, and is the final action obvious?

## Fix, then review again

Fix the first problem that hurts the hurried visitor, republish, capture again. Report to the user
what you checked and what you could not check.
