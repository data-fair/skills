# Authoring a skill

A skill is a text-only npm package in `skills/<name>/`, published to the data-fair registry and
served by the data-fair MCP server. An agent reads `SKILL.md` first, then the files it points to.
`npm run check-skills` enforces the rules below; the pre-commit hook and CI run it.

## Package rules

- [ ] English only, whatever the source language.
- [ ] Generic and business-level: no house style of one organization (Koumoul-specific skills live
      in another repo).
- [ ] The directory name and the frontmatter `name` are equal: lowercase words joined by `-`, at
      most 64 characters, not an API-doc skill name (`portals-pages`, `portals-config`,
      `workflow`…).
- [ ] `description`: what task it serves, then trigger phrases; short (it enters every turn's
      skills index), 1024 characters at most.
- [ ] `metadata.tools` (optional): space-separated platform tool names; the server hides the skill
      from a caller who can use none of them. Leave it out until the tool names are final.
- [ ] `package.json`: name `@data-fair/skill-<name>`, a semver `version`, not private, no
      `dependencies`, `files` listing `SKILL.md` and every top directory of the skill.
- [ ] Nothing else in the skill directory besides `package.json`: no README, no dotfile, no
      symlink, no code.
- [ ] Served files are `.md`, `.json`, `.yaml`/`.yml`, `.csv` or `.txt`; path segments use
      `[A-Za-z0-9._-]` only; at most 256 KiB per file, 2 MiB and 100 files per skill.
- [ ] Every relative markdown link resolves to a file of the skill (the check reads links inside
      code fences too, so don't write example links you don't mean).

## Point to API-doc skills by name, never copy

Field references, schemas, API workflows and tool usage belong to the services' API-doc skills.
Name the block, the setting or the operation, and point to the skill by name: "for the fields of
these blocks, read the `portals-pages` skill". Never copy a field list or an API call here: it
would go stale the day the service changes.

## Layout of a skill directory

```
skills/<name>/
  package.json
  SKILL.md          frontmatter + the playbook, about 150 lines; read first
  references/*.md   one focused topic per file, pointed to from SKILL.md
  examples/*.json   starting points, each with a "$comment" saying what it illustrates
  evals/            reserved for the evaluation material
```

`SKILL.md` must be enough to start: the decisions, then a pointer to each file with when to read
it. Keep the values an agent can't see for itself (sizes, widths, breakpoints) and drop the
encyclopedic rest.

## Release

1. Merge to `main`: every changed skill is published to the staging registry (suffix `main`).
2. Bump `version` in the skill's `package.json`, then push a tag `<name>-v<x.y.z>` equal to it: that
   one skill is published to production (suffix `<x>`), behind the reviewed `production`
   environment.
3. A new artefact starts hidden: ask a registry superadmin to expose it (`public` or
   `privateAccess`). That review is the last release gate.

## Validation

To be defined, see the design's open point
(`docs/superpowers/specs/2026-11-04-skills-monorepo-design.md`, "Open, to settle together").
