# Themes and contrast

A published page can be seen in any of the portal's four themes: `default`, `dark`, `hc` (high
contrast) and `hc-dark`. The portal may also change its colors after you publish. A page that uses
theme tokens only adapts on its own; anything hard-coded would not, which is why the page accepts
nothing else.

## The tokens

| Where | Tokens |
| --- | --- |
| text, title lines, icons, button colors | `primary`, `secondary`, `accent`, `info`, `success`, `warning`, `error` |
| backgrounds (bands, cards, panel titles) | the same, plus `surface`, `surface-inverse`, `background` |

`surface` and `background` are the neutral tones of the theme; `surface-inverse` flips to the
opposite tone (dark on a light theme). Choose by role, not by the color the portal happens to have
today: `primary` is the brand, `secondary` and `accent` support it, the semantic tokens mean
something (`error` is not a red decoration).

## The rules

- **A colored background brings its text color.** A band or card on `primary` renders its text in
  the matching readable color. Never recolor the titles or text inside it: you would override the
  readable color with one that fails in some theme.
- **One accent.** On a neutral background, a colored title (or the line under it) is the one
  recommended accent. Use it for section titles of one level, not for everything: an accent
  everywhere accents nothing.
- **One colored band per page, rarely two.** Several saturated sections compete with each other
  and with the header. Use `surface` for the others, knowing it is a very soft break: white on a
  near-white page in `default`, and identical to the page background in `hc` and `hc-dark`. A
  `surface` band never carries the structure alone: its section title (with a line under it) or a
  `divider` does.
- **Semantic alerts.** Prefer the alert types (`info`, `success`, `warning`, `error`), whose
  contrast the theme handles, to a free-colored alert.
- **Text on images.** Text over a background image needs a tint of a theme color over the image,
  strong enough to read in every theme: keep the default strength (0.8) and lower it only after
  checking the result. A tint needs both the color and the image.
- **Images and logos.** A dark logo or diagram on a transparent background may vanish on `dark`:
  check it there, or put it on a card.
- **Diagrams.** A `mermaid` diagram takes the portal's primary color and derives the others, which
  can give unpredictable cluster backgrounds. Neutralize the derived colors at the start of the
  diagram (the `portals-pages` skill gives the directive) so it reads on light and dark themes alike.

## The minimal check

The preview shows a single theme. Once the page is live, open it in `default` and in `dark` (the
portal's theme switch, or the browser's dark preference); if the portal offers it, also in high contrast, the most demanding for
colored titles and background images. Look at:

- colored titles on colored backgrounds;
- text over images;
- alerts and inset cards;
- logos, diagrams and screenshots with their own background.
