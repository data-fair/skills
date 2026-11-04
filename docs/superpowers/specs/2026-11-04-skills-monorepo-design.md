# Skills mono-repo — design

Date: 2026-11-04. Status: draft for review.

## Intent

This repo holds Data Fair's **generic, business-level agent skills**. Each skill is a playbook for a
whole task, such as designing a good portal page. It carries the judgement and the examples an agent
cannot get from the API alone.

Each skill is:
- published to the registry as an artefact in the `skill` category;
- gated per account by the registry's visibility settings;
- served by the data-fair MCP server to our own agents and to external MCP clients.

The delivery chain is in place (data-fair/mcp `docs/superpowers/specs/2026-11-02-registry-skills-delivery-design.md`).
This repo is where skills are written, checked, evaluated and released.

Koumoul-specific skills live in another repo that follows the same recipes. Some skills that look
Koumoul-specific today may turn out to be generic and move here; that review comes later.

## Goals

- One repo, many skills. Each skill is still tested, vetted and released on its own.
- The same house rules apply to every package, checked in CI with the limits the MCP server enforces
  when it loads a package.
- One shared evaluation harness: improving the methodology improves every skill at once, and any
  change can re-run the whole set.
- The first skill: **generic portal page design**.

## Non-goals

- **The validation methodology itself.** It is the most important part and is decided together in a
  follow-up. This repo only reserves its place (`eval/`, per-skill `evals/`). Starting material:
  - the research report from the delivery project;
  - `lib-sim` in data-fair/agents;
  - `~/data-fair/lib/skills/portals-pages/evals/evals.json`.
- **Low-level API knowledge.** Field references, API workflows and tool usage belong to the API-doc
  skills (`portals-pages`, `portals-config`…). Skills here refer to them by name and never copy them.
- **Executable code in a skill.** A package is text only.

## Layout (my call)

```
package.json              private root, npm workspaces: ["skills/*"]
skills/<name>/
  package.json            @data-fair/skill-<name>, version, "files": ["SKILL.md", <dirs>]
  SKILL.md                frontmatter + body
  references/…md          longer material the body points to
  examples/…json          configurations to start from
  evals/                  the skill's own evaluation cases (format decided with the methodology),
                          kept in the directory but never packed nor served (not in "files")
scripts/
  check-skills.ts         house rules, run in CI and by a pre-commit hook
  publish-skill.sh        pack and upload one skill (see Releasing)
eval/                     the shared harness (empty until the methodology is decided)
docs/
  authoring.md            how to write a skill here
```

## The package

- **`name` in the frontmatter.**
  - Same as the directory: `^[a-z0-9]+(-[a-z0-9]+)*$`, at most 64 characters.
  - Must not clash with an API-doc skill name, because the API-doc skill wins and the registry skill
    would be dropped. data-fair serves a service's API-doc skills as `<serviceId>-<name>` (and
    generates editor skills under the same prefix), so today that means not `datafair-workflow`,
    `portals-pages` or `portals-config`, and no name starting with a platform namespace:
    `datafair-`, `sd-`, `metrics-`, `events-`, `registry-`.
  - The check script holds the list of known API-doc names and the namespace prefixes.
- **`package.json`.** The name is `@data-fair/skill-<name>`. The artefact id the registry computes is
  `@data-fair-skill-<name>-<major>` (`/` becomes `-`, the `@` stays).
- **`description`.**
  - At most 1024 characters.
  - Written for an agent deciding whether the skill applies: what task it serves, then trigger phrases.
  - Every listed description goes into each turn's Skills index, so it is short and specific.
- **`metadata.tools`** (optional). Space-separated platform tool names (`datafair_…`, `portals_…`).
  The MCP server hides the skill from a caller whose scopes grant none of them.
- **Files.** `.md`, `.json`, `.yaml`/`.yml`, `.csv` and `.txt` only. At most 256 KiB per file,
  2 MiB and 100 files per skill. File names use `[A-Za-z0-9._-]` only. The MCP server rejects
  anything else.
- **References.** `SKILL.md` points to its files by relative path (`references/composition.md`), and
  the agents' `read_skill` resolves those paths. It points to other skills by name ("for the block
  fields, read the `portals-pages` skill").
- **Language.** English, for every skill (decided on 2026-11-04: the agents handle it fine whatever
  the user's language). French sources are translated as they are rewritten.

## House rules check (my call)

`scripts/check-skills.ts` runs on every push and in a pre-commit hook. For every package it checks:

- every rule above;
- unique names across this repo;
- relative links in `SKILL.md` and references that point to files that exist in the package;
- that `npm pack --dry-run` ships exactly the files the skill serves.

The MCP server's parser (`data-fair/mcp` `src/registry-skills.ts`) is the authority. The check
mirrors its limits, and a comment names that file, so a change there is copied here.

## Releasing (my call)

The registry's `publish-plugin` action assumes one package per repo:
- it runs `npm pack` at the root;
- it copies the root `package-lock.json`;
- it expects a `v*` tag equal to the package version.

Skills have no dependencies, so this repo uses its own short script instead of changing the action.
`scripts/publish-skill.sh <name> <suffix>` runs `npm pack` in `skills/<name>`, then
`POST <registry>/api/v1/artefacts/npm/<id>` with `category=skill`.

- **Staging.** A push to `main` publishes each changed skill to the staging registry under the suffix
  `main`, like the plugins' `publish-staging.yml`.
- **Production.**
  - A tag `<name>-v<x.y.z>` publishes that one skill, with suffix `<x>`, behind the reviewed
    `production` environment.
  - The tag must equal the package's version.
  - Releasing one skill never republishes another.
- **Visibility.** A new artefact starts hidden; a superadmin exposes it (`public` or `privateAccess`).
  That review is the last release gate.
- **Secret.** The repo needs the `REGISTRY_API_KEY` secret: an upload key restricted to the `skill`
  category, one per environment.

## First skill: `portal-page-design`

A generic playbook for composing a good portal page. The name is my call, distinct from
`portals-pages`.

- **Covers:**
  - deciding what the page is for before composing (two passes);
  - the common layouts and when each fits: hero, contrasted sections, card grids, two columns, FAQ,
    editorial listing, call to action;
  - rhythm and widths;
  - typographic hierarchy;
  - themes and contrast (tokens only, four themes);
  - when a diagram or an embedded application should be the centrepiece;
  - the visual review after publishing.
- **Leaves to the API-doc skills:**
  - every field, schema and API call (`portals-pages`);
  - portal theme and configuration (`portals-config`).

  Where a recipe needs blocks, it names the block types and points to `portals-pages` for their
  fields.
- **Files:**
  - `references/layouts.md`, the recipes;
  - `references/review.md`, the visual review checklist;
  - `examples/*.json`, a few page configurations to start from: a home with hero, a thematic page,
    a FAQ page.
- **Tools:** `metadata.tools` names the page-writing `portals_…` tools, once the portals API doc
  settles their names.
- **Sources:**
  - `~/data-fair/lib/skills/portals-pages/references/design.md`;
  - the composition parts of `elements.md`, `mermaid.md` and `embeds.md`.

  They are rewritten to keep the judgement and drop what is field reference. The lib copies stay as
  they are for now.
- **Generic means generic.** No Koumoul house style. Rules such as "flat bordered cards like the
  Koumoul portals" become "follow the portal's own defaults". The Koumoul variant lives in the other
  repo.

## Open, to settle together

1. **Validation.** How a page-design skill is judged: the transcript, the final page configuration,
   or screenshots of the rendered page in a portals dev environment. How it is compared with a
   without-skill baseline. What gates a release.

## Left to the builder

- Tooling details: TypeScript run directly with Node 24, as in the other repos; eslint and
  commitlint like the stack.
- Which `examples/` to write first.
