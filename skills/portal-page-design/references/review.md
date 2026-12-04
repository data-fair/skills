# Visual review of the saved page

A page that validates can still look broken. Review it on its preview before telling the user it is
done: after `form_saveForm`, call `portals_preview_portal_page`, which renders the draft and returns
a screenshot, the page's accessibility snapshot and any console or API error. If the preview fails
or a point can't be judged from it, say so and give the user this checklist; don't claim the page
looks right.

## Capture

- Preview the draft at `viewport: desktop` **and** `viewport: mobile`, with `fullPage: true` to see
  the whole page (a tall capture is shrunk, so also read the accessibility snapshot, which covers the
  whole page).
- Judge sizes and stacking on the screenshot, not by reasoning from the configuration. The
  accessibility snapshot shows the heading outline and the links. The preview shows one theme: the
  other themes can only be checked on the live page (see `references/themes-and-contrast.md`).
- The preview's description says what a draft render leaves out (header, footer,
  placeholder items). What it shows of datasets never tells what a visitor sees. Embedded maps and
  charts may render blank: that blank is the capture, not a gap in the page; never hide, collapse
  or move a chart for it. Check them on the live page once published, or tell the user they could
  not be checked.

## Check

1. **Hierarchy.** One `<h1>` (none from the page if the portal header shows the portal title); no
   jump from H2 to H4; one title per section; no orphan section at the end of the page; the table
   of contents reads like the page's outline.
2. **Rhythm.** No blocks glued together by accident; no gap of several hundred pixels; no double
   spacing where a section's padding meets a neighbour's margin; tight inside sections, wider
   between them. Two columns end close together: a short text beside a tall card leaves a void
   on desktop.
3. **Overflow.** Long titles (a large title on mobile), wide markdown tables, screenshots, iframes
   and applications, grid cards with uneven text. Nothing scrolls sideways on mobile.
4. **Contrast.** In `default` and `dark` at least, all four themes if you can: colored titles on
   colored backgrounds, text over images, alerts, logos and diagrams with their own background (see
   `references/themes-and-contrast.md`).
5. **Content.** Links work and say where they go; images have an alternative text or are marked
   decorative; no placeholder text remains. **What a visitor can see**: every dataset a block shows
   (a table, a card, a list of the latest datasets) and every embedded application must be public,
   or anonymous visitors get an empty section or an error while you and the user see it filled.
   What the person asked for by name stays on the page even when private: making it public is the
   first step of your hand-over.
   Check each one's visibility (`datafair_describe_dataset` with `response_format: detailed`
   gives `public` and `visibility`), and the text must not promise more (« ouvertes à tous ») than
   the visitor will get. If one is private, say so in your report: making it public is the user's
   decision, not the page's. Once the page is published, render it with `draft: false` and
   `anonymous: true`, on desktop and on mobile, to see what a visitor gets. One link per
   destination: the catalog is reached from one block, not two.
6. **The hurried visitor.** Read the first screen only, as someone who will leave in ten seconds:
   is the page's promise visible without scrolling, and is the final action obvious?

## Fix, then review again

Fix the first problem that hurts the hurried visitor, save, preview again. Report to the user
what you checked and what you could not check.
