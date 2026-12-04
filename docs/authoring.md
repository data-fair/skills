# Authoring a skill

A skill is a text-only npm package in `skills/<name>/`, published to the data-fair registry and
served by the data-fair MCP server. An agent reads `SKILL.md` first, then the files it points to.
`npm run check-skills` enforces the rules below; the pre-commit hook and CI run it.

## Package rules

- [ ] English only, whatever the source language.
- [ ] Generic and business-level: no house style of one organization (Koumoul-specific skills live
      in another repo).
- [ ] The directory name and the frontmatter `name` are equal: lowercase words joined by `-`, at
      most 64 characters, not an API-doc skill name. The MCP server serves those under the
      service's namespace, and an API-doc skill wins a clash, so the check refuses the names
      served today (`datafair-workflow`, `portals-pages`, `portals-config`, `portals-page-config`,
      `portals-portal-config`) and any name starting with a platform namespace: `datafair-`, `sd-`,
      `metrics-`, `events-`, `registry-`, `portals-` (editor skills are generated under the same
      prefixes).
- [ ] `description`: what task it serves, then trigger phrases; short (it enters every turn's
      skills index), 1024 characters at most.
- [ ] `metadata.tools` (optional): space-separated platform tool names; the server hides the skill
      from a caller who can use none of them. Leave it out until the tool names are final. List the
      tools that do the skill's job (the write tools of a design skill), not the read tools, so a
      read-only caller isn't offered a skill it can't apply. One exception: a skill that also covers
      reviewing may list its review tool (as `portal-page-design` lists
      `portals_preview_portal_page`), knowing that any caller holding only that tool is then
      offered the skill.
- [ ] `metadata.activation` (optional): `always` or `opt-in`, nothing else. Absent means `opt-in`:
      an agent's settings must activate the skill. Choose `always` only for a generic skill whose
      rules are right for any agent doing that task: not profiled, with no house style, role
      procedure or mission-specific rules.
- [ ] `package.json`: name `@data-fair/skill-<name>`, a semver `version`, not private, no
      `dependencies`, `files` listing `SKILL.md` and every top directory of the skill.
- [ ] Nothing else in the skill directory besides `package.json`: no README, no dotfile, no
      symlink, no code.
- [ ] Served files are `.md`, `.json`, `.yaml`/`.yml`, `.csv` or `.txt`; path segments use
      `[A-Za-z0-9._-]` only; at most 256 KiB per file, 2 MiB and 100 files per skill.
- [ ] Every path is written from the skill root, in `SKILL.md` and in the references alike, in
      prose and in markdown links: `references/themes-and-contrast.md`, never
      `themes-and-contrast.md` from inside `references/`. The agents' `read_skill` resolves a
      relative path from the skill root, whatever file it was read in.
- [ ] Every relative markdown link resolves, from the skill root, to a served file of the skill
      (the check reads links inside code fences too, so don't write example links you don't
      mean).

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
  examples/*.json   starting points, each described by its line in SKILL.md
  evals/            the evaluation material: kept here, never packed nor served
```

Each example is described by its line in `SKILL.md` (what it illustrates, what to replace) and
must validate as sent: a page configuration refuses unknown keys, so no `"$comment"` or other
annotation inside the file.

`evals/` stays out of the package: don't list it in `files`. The check skips it for the
served-file rules and fails if `npm pack` would include it.

`SKILL.md` must be enough to start: the decisions, then a pointer to each file with when to read
it. Keep the values an agent can't see for itself (sizes, widths, breakpoints) and drop the
encyclopedic rest.

## Repository setup

Done once, by a repository admin, before the first publish (the registry's
`docs/ci-integration.md` has the details and the `gh api` commands):

- GitHub environments `staging` and `production` (**Settings > Environments**).
- `production` has required reviewers: a tagged publish waits for an approval.
- Deployment rules: `production` accepts only tags matching `*-v*.*.*`; `staging` accepts only the
  branch `main`.
- Each environment holds its own `REGISTRY_API_KEY` secret (an environment secret, never a
  repository secret): an upload key created by a registry superadmin on that environment's
  registry (`koumoul.com/registry` for production, `staging-koumoul.com/registry` for staging),
  restricted to `allowedCategory: skill` and `allowedNamePrefix: @data-fair-skill-`.

## Release

1. Merge to `main`: every changed skill is published to the staging registry (suffix `main`).
2. Bump `version` in the skill's `package.json`, then push a tag `<name>-v<x.y.z>` equal to it: that
   one skill is published to production (suffix `<x>`), behind the reviewed `production`
   environment.
3. A new artefact starts hidden: ask a registry superadmin to expose it (`public` or
   `privateAccess`). That review is the last release gate.

## Validation

Before its first production release, and before a release that changes what it asks of agents, a
skill is tried on realistic tasks by agents that have it and agents that don't, on the same data; it
is released when the agents that have it do better. The maintainers run these comparisons.
