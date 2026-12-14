# Layouts, rhythm and widths

The recipes for the common page layouts: when each fits, what to avoid, where the emphasis goes.
Block types are named; for their fields, read the `portals-pages` skill. The values below are what
the portal really renders, so trust them over intuition.

## The measures

### Widths

The page content sits in a centered container with 16 px of padding:

| Screen width | Content width |
| --- | --- |
| below 840 px | the full screen |
| from 840 px | 700 px |
| from 1145 px | 1000 px |
| from 1545 px | 1400 px |
| from 2138 px | 2000 px |

A full-width page (`fluid`) drops the limit. Body text across a 1000 px column quickly exceeds a
comfortable line length: beyond a few lines, put it in two columns or beside an inset card rather
than in one wide block. Keep full width for pages made of grids, maps or applications.

A long page gets a table of contents built from its anchored titles: on large screens a side panel
that narrows the content, on mobile (and on full-width pages) a floating button.

### Spacing

- Spacing counts in steps of 4 px, from 0 to 16 (0 to 64 px). Between two blocks the default is
  16 px.
- Between sections, aim for 24 to 32 px (steps 6 to 8), or a section band with its own top and
  bottom padding: 32 to 48 px (steps 8 to 12) reads as airy, 64 px (16) is a lot.
- Titles carry their own margins, growing with their size (8 px for the smallest, 28 px for the
  largest); don't try to space a title, space its neighbours.
- A divider always takes 16 px above and below.
- The first and last root band or image of a page are pulled flush to the page edges
  automatically: don't add margins to "stick" a hero to the top.
- The last text before a grid, a card or a button keeps its bottom margin: `mb: 0` there glues
  them.
- A full-width band (hero, section band) takes `mb: 0` only when another full-width band follows:
  their paddings space them. Followed by anything else (a title, a grid, a card), give the band
  `mb` 6 to 8, or the next block touches it.
- Blocks glued together read as an unfinished page; 64 px gaps everywhere read as a template. Vary
  the rhythm to show the structure: tight inside a section, wide between sections.

### Title scale

| Size | Rendered | Typical use |
| --- | --- | --- |
| `h1` | 96 px | a hero only, when no header renders the `<h1>`; too big for any column |
| `h2` | 60 px | a very large page title, a hero |
| `h3` | 48 px | a short page title |
| `h4` | 34 px | a long page title, a strong section title |
| `h5` | 24 px | a regular section title |
| `h6` | 20 px | a card title, a subsection |

The sizes do not shrink on small screens: on a phone (390 px), `h3` holds about a dozen
characters a line. A hero or page title longer than two or three words takes `h4` at most.

Size and tag are separate: a hero can look `h2` and be tagged `h1`; a section can look `h5` and be
tagged `h2`. One `<h1>` per page, and none if the portal header already shows the portal title.
A section title stays larger than the card titles inside its section (a `h5` section over `h6`
cards, never the reverse). Anchor H2 and H3 titles so they enter the table of contents on a long
page; never anchor the page `<h1>`. A short
line under a section title (in a theme color) structures better than bold markdown.

### Grid columns

A `responsive-grid` reduces its columns on smaller screens:

| Columns asked | ≥ 1145 px | 840–1145 px | 600–840 px | < 600 px |
| --- | --- | --- | --- | --- |
| 2 | 2 | 2 | 1 | 1 |
| 3 | 3 | 2 | 2 | 1 |
| 4 | 4 | 4 | 3 | 1 |
| 6 | 6 | 4 | 3 | 2 |

Gutters: none, dense (16 px) or default (24 px). `two-columns` splits 8/4, 4/8 or 6/6 and always
stacks on mobile.

## The recipes

### Hero (home page)

When: the home page, or a landing page whose promise must be read before scrolling.

- A full-width `banner` on a theme color (`primary` for a statement), generous padding (40 px,
  steps 10), a centered title and one short subtitle: who it is for, what they find. Full width
  only takes effect at the root of the page; the background spans the screen, the content stays in
  the container. A hero on `surface` barely stands out from the page (see the contrasted section
  below): use it only when the title alone is meant to carry the opening.
- Image variant: an `image` block in banner mode (wide, cropped to 320 to 480 px high, loaded with
  high priority, marked decorative if it carries no information).
- On a data portal's home, a `search` block under the subtitle answers « find the data » better
  than a button to the catalog; keep one button to the catalog at most on the page.
- Avoid: a paragraph in the hero, two buttons side by side, recoloring the hero's titles.

### Header band with breadcrumbs

When: an inner page that needs its title, context and position in the site.

The portal's own breadcrumbs are a separate bar above the content. To fold them into a colored
header, hide them for this page and put a `breadcrumbs` block at the top of a `banner`, followed by
the `title` (tagged `h1`, or `h2` if the header shows the portal title) and a one-paragraph `text`.

### Contrasted section

When: a long page changes topic, or a group of cards needs a frame.

A full-width `banner` on `surface` (or `background`) stays in the palette, but the break is very
soft: in the default theme `surface` is white on a near-white page, and in high contrast (`hc` and
`hc-dark`) the two tokens are identical, so the band disappears. Never let the band alone carry the
structure: open the section with a title with a line under it (or close the previous one with a
`divider`), so the change of topic reads in every theme. `primary` or `accent` is for one manifest
section, not several. A band can overlap its neighbours to create depth; use it once. Don't stack
margin on top of a band's padding: the gaps add up.

### Card grid

When: 2 to 6 parallel items of the same kind (entry points, pillars, resources), each with its
own content.

- `responsive-grid` of `card`. Stretch the row so cards share a height, and align their content to
  the top (centered content floats in a grid).
- Cards follow the portal's `defaults` for elevation and rounding: don't set them.
- Hover effects only work on a card with a link; without a link, keep it plain. A linked card is
  clickable as a whole and its inner links still work.
- A card image on top renders at a fixed 170 px height.
- Pick the column count from the content: 2 for rich cards, 3 or 4 for short ones. Four items in a
  3-column grid leave an orphan; center the incomplete row or change the count.
- Avoid: three identical cards for symmetry's sake, numbering parallel items.

### Two columns

When: a text that needs a companion (key facts, a contact, a figure, a short summary).

`two-columns` with the wide column for the text (8/4) and an inset `card` in the narrow one,
stretched to the column's height only when its content is about as tall as the text (otherwise
aligned to the top, or it shows an empty box). Equal columns (6/6) suit two comparable items. Everything stacks
on mobile: the narrow column comes second, so don't put the essential there. Balance the two
columns: a short text beside a tall card leaves a void on desktop; lengthen the text, shorten the
card, or center the text column vertically.

**Key figures** (the narrow column of a page about data): compute three or four figures from the
data with the aggregate or metric tools, never from the dataset count alone. Each is a large
number (a `title` tagged `div`, size `h4`, color `primary`) over its label in a `text`; date
them in a last line (« au 3 décembre 2026 »). Each figure's label says what is counted, with its
unit, and sits closer to its number than to the next figure (number `mb` 0, label `mb` 3). Beside a
text of one or two sentences, a card of three stacked figures is far taller: write the figures as
a compact list in one `text` instead, or lengthen the text, so the columns end close together. Title the box with a `title` block, not the card's
`title` (not a heading), and set `keepTextSize` so its text is not smaller than the page's.

### FAQ and details

When: questions and answers, or optional details most visitors skip.

`expansion-panels`, closed by default (an FAQ opened up front pushes the content down), several
openable at once. One question per panel, the answer short; group long FAQs under H2 titles.

### Editorial listing

When: a dated or ordered list (news, publications, events).

One markdown line per entry, sorted before publishing, with a `divider` between groups rather than
a markdown rule. A list that changes often is not page content: use the portal's list blocks
(datasets, applications, news, events) or a Data Fair application on a dataset.

### Diagram as the centrepiece

When: the page explains a process, a flow or an architecture.

- A `mermaid` block, always with a text description (it is the screen-reader alternative).
- The diagram is scaled down to the column width, and its text with it: prefer a top-to-bottom
  flow, keep labels to 1 to 3 words per line, and aim for a natural width of about 750 px at most.
  A taller diagram is fine, the page scrolls.
- For the colors, see `references/themes-and-contrast.md`.

### Embedded application

When: the data itself is the message (a map, a chart, a dashboard).

- An application of the portal's own Data Fair instance: the `application` block. It must be
  public, or the page breaks for anonymous visitors. Let it size itself (a map then follows an
  aspect ratio); a fixed height reads badly on small screens, use it only when you checked mobile.
- Anything else (another instance, an external site): the `iframe` block, and the domain must be in
  the portal's allowed frame sources (see `portals-config`), otherwise nothing renders.
- Give it room: full content width, a short sentence before it saying what to look at.

### Call to action

When: always ask what the final action is; give it one place.

- One primary call to action per page, labelled with a verb ("Download the data", "Contact us"),
  never "Click here".
- **The main action of a home or landing page is a filled, linked `card`**: background `primary`,
  the verb label as a centered title (an icon before it if you have one), alone in a 2-column
  `responsive-grid` that centers its incomplete row. Half the width keeps the label on one line and
  the whole card is clickable. One such card per page.
- **Everything else is a `button`**: the main action of an inner page, or a modest secondary
  action. The `button` block stays small. By default it follows the portal's navigation button
  style; a portal that defines no such style (read its configuration first, see `portals-config`)
  renders it as a neutral button on the surface color, which reads as plain text. In that case
  turn off the portal style on this button (`usePortalConfig` off) and give it its own filled
  `primary` style (its color and variant, fields in `portals-pages`).
- **A contact** in a side box or at the end of a page is the `contact` block (a form), or a link
  to the portal's contact page: never a sentence with no address. Who receives its messages is in
  `portals-pages`.
