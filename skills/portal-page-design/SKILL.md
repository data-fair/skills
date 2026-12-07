---
name: portal-page-design
description: >-
  Use when composing or reviewing a content page on a Data Fair portal (portals v2): deciding what
  the page is for, choosing a layout (hero, contrasted sections, card grids, two columns, FAQ, call
  to action, diagram or embedded application), rhythm, widths, title hierarchy, theme-safe colors,
  and the visual review of the saved page. Triggers: home page, landing page, beautiful page, page
  layout, hero, card grid, FAQ page, "belle page", "mise en page", "page d'accueil", "page
  harmonieuse", "rendu visuel".
metadata:
  activation: always
  tools: >-
    portals_create_page portals_update_page_settings portals_publish_page
    portals_preview_portal_page
---

# Portal page design

How to compose a content page that looks finished on a Data Fair portal (portals v2), often for a
user who is not a designer and will judge the result on screen. This skill gives you the decisions
and the real values; once the draft is saved, look at it with `portals_preview_portal_page`.

## Scope

This skill decides **what** goes on the page and **how it is arranged**. It never gives a block's
fields or an API call:

- for the fields of every block, the page configuration and how to save and publish a page, read
  the `portals-pages` skill;
- for the portal's theme, header, navigation, breadcrumbs and allowed frame sources, read the
  `portals-config` skill.

Block types are named here (`banner`, `responsive-grid`, `card`, `two-columns`,
`expansion-panels`, `title`, `text`, `button`, `application`, `mermaid`…); look up their fields in
`portals-pages` before writing them.

**In the page editor**, as the assistant of the person who opened it, the same decisions apply with
other tools: you edit the open page with the editor's own form tools (their skill says how), every
change is saved to the draft at once, and the editor's preview tool renders that draft. You never
create, attach or publish the page: the person (or their manager) validates the draft. Where this
skill says « save the draft », your change is already saved; where it says « publish », tell the
person what to press. The review below is yours all the same.

## What a page can and can't decide

The look belongs to the portal, not to the page:

- **Theme tokens only.** Every color is a token (`primary`, `secondary`, `accent`, `info`,
  `success`, `warning`, `error`, and for backgrounds also `surface`, `surface-inverse`,
  `background`). No hex value, no font, no CSS: the portal's fonts apply everywhere.
- **Markdown is sanitized.** No `style`, no class, no inline iframe. There is no workaround: use a
  block.
- **Four themes.** A visitor may see the page in `default`, `dark`, `hc` (high contrast) or
  `hc-dark`, and the portal may change its colors later. Tokens adapt; nothing else would.

So the design is made of composition, rhythm, hierarchy, images and content. Recipes from other
contexts (signature fonts, gradients, animations) don't apply.

## Read the portal before composing

Fetch the portal's published configuration (see `portals-config`) and note:

| Setting | Why it matters |
| --- | --- |
| header, and whether it shows the portal title | if it does, the layout already renders the page's `<h1>`: your page title takes the `h2` tag |
| theme colors and fonts | the mood: a saturated `primary` hero suits some portals, not all |
| `defaults` (cards and buttons) | cards and buttons inherit elevation, rounding and density from it; don't override them |
| the navigation button style | a `button` follows it; with none defined, a `button` reads as plain text unless you give it its own filled style |
| the links style | how markdown links already look |
| breadcrumbs position | whether the portal draws breadcrumbs, and where |
| allowed frame sources | which external domains an `iframe` block may show |

The `form_*` editor tools may not suggest everything (`form_describeState` marks the fields that
have suggestions, and `form_getFieldSuggestions` lists them; this was not checked for a page's
group, the portal's topics or a link to another page). When a field has none, take groups from
`portals_list_groups`, topics from the portal configuration, and the URL or id of a page to link
from `portals_list_pages`.

Also note whether the page itself is full width (`fluid` in the page configuration) and whether it
has a table of contents.

## Method: two passes

**Pass 1, the page's single job.** Answer in three lines: who reads this page, what they must
understand in 30 seconds, what the final action is. A course page, a reference page and a showcase
page are not composed the same way. If you can't answer, ask the user before composing.

**Pass 2, the outline.** List the sections, one line each. Then ask the anti-template question:
*could another page of this portal take exactly this structure?* If yes, replace at least one
section with a composition dictated by this page's content: a diagram as the centrepiece, a
sequence of steps, a map beside the text, a real listing, an embedded application.

Avoid unless the content demands it:

- centered title + intro + paragraphs + one button, with no relief anywhere;
- a grid of three identical cards because three looks nice;
- 01/02/03 numbers on content that is not a sequence: a structural marker must encode a real fact.

The final action of pass 1 is a block on the page (a `button` or a linked `card`), not a sentence.
On a home or landing page it is also on the first screen (in the hero or right under it), not
only at the bottom. Keep one even when the data is not public yet: link it and say so (below).
What the person asks to **put forward** (a page, a dataset, an event) also goes on the first
screen, right under the hero, before any list: never at the bottom of the page.

**Every section the person asked for stays.** When the real details are unknown (hours, prices,
how to register, who to contact), keep the section and write true general answers that say where
to find the information (the service, the organiser, the commune's website), then list in the
hand-over what to fill in. Never invent the details, and never propose dropping a requested
section for want of them.

A page with several subjects (a thematic page) gives each subject the same strong shape: its
explanation beside two or three key figures computed from its data (two columns), then what the
person asked for (its chart, its datasets, each dataset a link with a one-line description of what
it holds). A line of jump links to the subjects goes under the page title, and the closing call
goes to the catalog filtered on the theme, when that catalog shows visitors something; otherwise to
the dataset's page or a contact. Before you report, check the page has all three: the figures, the
descriptions, the jump links.

**Only what a visitor can see.** Before the outline features a dataset (a table, a card, a list
of the latest datasets) or an application, check that it is public: `datafair_describe_dataset`
with `response_format: detailed` gives `public` and `visibility`. A private one shows to you
and to the user, and shows nothing or an error to the portal's visitors; the previews render with
your rights, so they won't reveal it. Then:

- what the person **asked for** by name (their chart, their datasets) goes on the page even when
  it is private, and making it public is the first thing you tell them is left to do. A data
  block of it (table, card) stays empty for visitors until then: also write what it holds into
  the page as text a visitor reads in any case (its key figures, dated, and the listing the person
  wants, from its lines), with a button to its page;
- the list of what to make public, in the hand-over, is exactly what the page shows: count it
  from the page, not from the datasets you looked at;
- what **you** choose to show goes in a data block (table, card, list) only when it is public;
  otherwise present it as a static summary written from its lines (counts, places, dates). A
  list of the latest datasets on a home page is such a choice: with no public dataset, leave it
  out and keep the search and the link to the catalog;
- a home or data page always keeps a path to the data that works for any visitor: a `search`
  block or a link to the catalog, never removed for want of public data;
- a link to one private dataset's page answers a visitor with a refusal: only in a draft handed
  over for validation, with « make it public » as the first step; never on a page you publish
  now. If the user decides the data stays private, drop the section about it rather than leave an
  empty one, and keep a final action (the catalog, a contact page).

**Only what is true.** Every claim about what the portal holds (its themes, its number of
datasets, maps and charts, « et bien d'autres ») comes from the datasets and applications you
listed, never from the organization's services or a generic open data pitch. A figure computed
from their lines (an aggregate, a metric) makes a point concrete; date it. Compute figures only
from public data, or from data the person asked to show: a page published now never shows
figures of private datasets. A call toward the catalog says what it holds today, never « le
catalogue vous attend » when nothing in it is public yet. Never promise more
than a visitor will get (« données ouvertes à tous », « téléchargez la liste »): not in the page,
not in its description, not in your replies to the user.

Spend the visual emphasis in **one** place (hero, diagram, embed, highlighted card) and keep the
rest quiet. Then build the blocks with `portals-pages`, save the draft, and review.

Who publishes, and what a hand-over to that person contains, is in `portals-pages`.

## Choose the layouts

| The content is… | Use | Blocks |
| --- | --- | --- |
| the portal's promise, on the home page | hero | full-width `banner` on a color, or an `image` block in banner mode; on a data portal's home, a `search` block in it leads straight to the data. Every section after it is its own padded full-width band |
| a page title with context | header band with breadcrumbs | `banner` + `breadcrumbs` + `title` + `text` |
| a change of topic in a long page | contrasted section | full-width `banner` on `surface`, opened by a lined title |
| 2 to 6 parallel entry points or pillars | card grid | `responsive-grid` of `card`; one entry point alone is a button or a single card, never a one-card grid |
| a text with key facts or a side note | two columns | `two-columns` with an inset `card` |
| questions and answers, optional details | FAQ | `expansion-panels`, closed |
| a dated or ordered list of items | editorial listing | `text` lines + `divider`, or a list block |
| a process or an architecture | diagram centrepiece | `mermaid` |
| data people should explore | embedded application | `application` (same instance) or `iframe` |
| the one thing the visitor should do | call to action | a filled linked `card` on a home or landing page, a `button` elsewhere |

The recipes, what to avoid in each, and the rhythm and width values are in
[references/layouts.md](references/layouts.md). Read it before composing the outline into blocks.

## Hierarchy in one paragraph

One `<h1>` per page. The title's visual size and its HTML tag are set separately: pick the size for
the look and the tag for the outline. Sections are tagged one level below the page title, their
subsections and card titles one level below them, never a jump of two levels: when the portal
header shows the portal title, the page title is H2, its sections H3 and their cards H4. On a long page with several sections, anchor the H2 and H3 titles so the table of contents builds itself; on a short page, a two-column page or under a full-width hero, keep them out of it (`portals-pages`). Use `title` blocks,
never markdown `#` headings inside a `text`. The size scale is in `references/layouts.md`.

## Themes and contrast

A colored background (`banner`, `card`) sets the matching readable text color itself: never
recolor the titles inside it. Colored titles on a neutral background are the one recommended
accent, used sparingly. Prefer semantic alert types to free colors. The rules, the diagram colors
and the minimal theme check are in
[references/themes-and-contrast.md](references/themes-and-contrast.md).

## Visual review

A page is not done when it validates; it is done when it looks right. Read the checklist
[references/review.md](references/review.md) before your first preview. Then loop, before your
first report:

1. Preview the saved draft twice, on desktop and on mobile, each on the full page (a capture of the
   top alone misses most of it): `portals_preview_portal_page`, or the editor's preview tool.
2. Look at each screenshot and the accessibility snapshot, and list every flaw:
   - **hierarchy**: one title per section, no level skipped, the page title the largest;
   - **rhythm**: no block glued to the next (a hero or band with no bottom margin above a title is
     the usual one), text aligned like its title;
   - **overflow**: on mobile, no title over three lines (reduce its size), nothing cut or scrolling
     sideways;
   - **contrast**: text on a colored background left to the theme;
   - **the hurried visitor**: the first screen shows the promise, the way to the data and what the
     person asked to put forward; every requested section is there; the final action is a block.
3. Fix every flaw, save, and go back to 1. Stop when a full pass on both viewports finds none. A
   flaw you noticed is fixed, not reported as acceptable (« big, but it fits » is a flaw): the
   first preview of a new page almost always has some.

Tell the user what you checked and what the preview could not show (the `dark` and high-contrast
themes; closed panels; in a draft, a linked card's destination).

The last preview comes after the last edit: never report a page done, nor publish it, on a
preview older than your latest change. A link or a button whose address the preview shows with
`undefined` in it is broken: remove it. When you may publish and the person asked for the page
online, publish once the review passes, then preview the published page (`draft: false`, and once with
`anonymous: true`: what a visitor sees) on desktop and mobile before you tell them it is live: don't hand each choice back to them. Report only what
you looked at.

## Examples

Page configurations that validate as they are. Before writing one, give every block a fresh
`uuid`, replace the placeholder text and links, and check the fields with `portals-pages`. Each
carries the page's `<h1>` in its first title: if the portal header shows the portal title, switch
that title's tag to `h2` and every other title's tag one level down.

- [examples/home-with-hero.json](examples/home-with-hero.json): a home page. A full-width hero on
  `primary` with the page title (its `mb: 0` holds only because a full-width band follows it: give
  it `mb` 6 to 8 before anything else), a full-width `surface` section opened by a lined section title
  (the band itself is a very soft break, invisible in high contrast) with a 3-column grid of linked
  cards that follow the portal's `defaults`, then the main action as a filled linked card on
  `primary`, alone in a centered 2-column grid.
- [examples/thematic-page.json](examples/thematic-page.json): an inner page. The portal's
  breadcrumbs are hidden and a `breadcrumbs` block opens a `surface` header band whose lined title
  carries the structure; anchored H2 sections build the table of contents; `two-columns` puts the
  text beside an inset card; an `application` block is the centrepiece (its id and slug are
  placeholders: use a real public application of the same instance). The closing `button` has its
  own filled `primary` style so it shows on any portal: switch it back to the portal's style if
  the portal defines a navigation button style.
- [examples/faq-page.json](examples/faq-page.json): a title, a short intro, then
  `expansion-panels` closed by default, several openable at once, one question per panel. Group a
  long FAQ under anchored H2 titles, one panels block per group.
