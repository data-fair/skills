# Skills mono-repo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Set up `data-fair/skills` as an npm-workspaces mono-repo with:
- a house-rules check;
- per-skill publishing to the registry;
- its first skill, `portal-page-design`.

**Architecture:**
- **Packages.** Each skill is a text-only npm package in `skills/<name>/`.
- **Check.** `scripts/check-skills.ts` applies the rules the data-fair MCP server enforces when it
  loads a package, plus repo-level rules (names, links, packed files).
- **Publishing.** `scripts/publish-skill.sh` packs one skill and uploads it to the registry. GitHub
  workflows call it: changed skills go to staging on every `main` push, and one skill goes to
  production per `<name>-v<x.y.z>` tag.

**Tech Stack:** Node 24 running TypeScript directly (no build), `node:test`, `yaml`, eslint
(neostandard + `@data-fair/lib-utils`), commitlint, husky, bash and curl.

**Spec:** `docs/superpowers/specs/2026-11-04-skills-monorepo-design.md`

## Global Constraints

- **Language.** Skills, docs and code comments are in English.
- **Name.** Frontmatter `name` matches `^[a-z0-9]+(-[a-z0-9]+)*$`, is at most 64 characters, and equals
  the directory name.
- **Description.** A string, trimmed and non-empty, at most 1024 characters.
- **`metadata.tools`.** Optional. When present it is a non-empty string of space-separated tool names.
- **Served files.** Extensions `.md .json .yaml .yml .csv .txt` only. Each path segment matches
  `^[A-Za-z0-9._-]+$`. No symlinks, no nested `SKILL.md`, no dotfiles, no `node_modules`.
  - The MCP server only *ignores* these with a warning; here they are errors.
- **Limits.** At most 256 KiB (262144 bytes) per file, 2 MiB (2097152 bytes) per skill and
  100 files per skill. Every file is valid UTF-8.
  - These mirror `data-fair/mcp` `src/registry-skills.ts` `SKILL_LIMITS`.
- **Reserved names.** API-doc skill names, which win a clash on the MCP server. data-fair serves them
  namespaced as `<serviceId>-<name>`. Two constants in the check:
  - the exact served names: `datafair-workflow` (data-fair), `portals-pages` and `portals-config`
    (portals, not final);
  - the platform namespace prefixes, also used by the generated editor skills: `datafair-`, `sd-`,
    `metrics-`, `events-`, `registry-`.
- **Package name.** `@data-fair/skill-<name>`, not `private`, version semver, no dependencies.
  `files` lists `SKILL.md` and the skill's directories.
- **Artefact id.** Computed as the registry docs do: the package name with `/` replaced by `-`, then
  `-<suffix>`. For example `@data-fair/skill-portal-page-design` becomes
  `@data-fair-skill-portal-page-design-1`. The leading `@` is kept.
- **Upload.** `POST <registry>/api/v1/artefacts/npm/<encodeURIComponent(id)>`.
  - Header `x-api-key`.
  - Multipart fields `category=skill` and `file=@<tarball>`.
  - `curl --fail-with-body`.
- **Staging registry.** `https://staging-koumoul.com/registry`, suffix `main`, GitHub environment
  `staging`.
- **Production registry.** `https://koumoul.com/registry`, suffix = major version, GitHub environment
  `production`.
- **Secret.** `REGISTRY_API_KEY` in both environments.
- **Skill content stays generic.** No Koumoul house style. No field reference or API call copied from
  `portals-pages` or `portals-config`: name block types and point to those skills by name.

## Review Focus

1. **A skill whose `README.md` or `LICENSE` sits in its directory.** `npm pack` includes it, and the
   MCP server would serve `README.md` as an attached file. The packed-files check must reject it.
   Test in Task 2.
2. **A relative link in a reference that climbs out of the skill** (`../other-skill/x.md`), or one
   with a `#anchor`. The first must fail. The second is checked on its path only. Test in Task 2.
3. **The first push to `main`, where `github.event.before` is all zeros.** Every skill must be
   published, not none. Test in Task 3.
4. **A tag `<name>-v<x.y.z>` whose version differs from the package's.** It must fail before
   uploading. So must a tag naming a skill that doesn't exist. Test in Task 3.
5. **A pasted API key with a trailing newline.** Whitespace is stripped before use, as the registry's
   action does. Test in Task 3.

---

### Task 1: Workspace scaffolding

**Files:**
- Create: `package.json`, `.nvmrc`, `.gitignore`, `eslint.config.mjs`, `commitlint.config.js`,
  `tsconfig.json`, `.husky/pre-commit`, `.husky/commit-msg`, `.github/workflows/quality.yml`
- Modify: `README.md`

**Interfaces:**
- Produces:
  - root scripts `lint`, `lint-fix`, `check-types`, `check-skills`, `test`, `quality`;
  - workspaces `["skills/*"]`.

- [ ] **Step 1:** Write the root `package.json`:
  - `"name": "data-fair-skills"`, `"private": true`, `"type": "module"`,
    `"engines": { "node": "v24" }`, `"license": "AGPL-3.0-only"`;
  - `"workspaces": ["skills/*"]`;
  - scripts:
    - `lint`: `eslint .`
    - `lint-fix`: `eslint --fix .`
    - `check-types`: `tsc`
    - `check-skills`: `node scripts/check-skills.ts`
    - `test`: `node --test 'test/**/*.test.ts'`
    - `quality`: lint, check-types, check-skills, test, in that order
    - `prepare`: `husky || true`
  - devDependencies matching data-fair/mcp's versions: `eslint`, `neostandard`,
    `@data-fair/lib-utils`, `@commitlint/cli`, `@commitlint/config-conventional`, `husky`,
    `typescript`, `@types/node`;
  - dependency: `yaml`.
- [ ] **Step 2:** Copy the tool configs from data-fair/mcp:
  - `.nvmrc` `24`;
  - `eslint.config.mjs` (ignore `node_modules/*`);
  - `commitlint.config.js`;
  - `tsconfig.json`, the same options with `exclude: ["node_modules"]`.

  The husky hooks: `pre-commit` runs `npm run lint && npm run check-skills`; `commit-msg` runs
  commitlint.
- [ ] **Step 3:** `.github/workflows/quality.yml` runs on every push and PR: checkout,
  setup-node from `.nvmrc`, `npm ci`, `npm run quality`.
- [ ] **Step 4:** Run `npm install`, then `npm run lint && npm run check-types`. Expected: both pass.
  `check-skills` and `test` come in Task 2.
- [ ] **Step 5:** In `README.md`, describe the repo in three lines (what a skill here is, where it
  goes, which skills stay in the API docs), plus a `## Skills` table to fill in Task 4. Then commit
  with `chore: workspace scaffolding`.

### Task 2: House-rules check

**Files:**
- Create: `scripts/check-skills.ts`, `test/check-skills.test.ts`, `test/fixtures/<case>/…`
  (one directory per case, each laid out like `skills/`)

**Interfaces:**
- Consumes: Task 1's scripts.
- Produces:
  - `checkSkills(root: string): Promise<{ name: string, dir: string, errors: string[] }[]>`, which
    checks every `<root>/skills/*` directory;
  - `SKILL_LIMITS`;
  - `RESERVED_NAMES`;
  - CLI: `node scripts/check-skills.ts [root]` prints each error as `<name>: <error>` and exits 1 if
    any.

- [ ] **Step 1: Write the failing tests.** In `test/check-skills.test.ts`, one test per rule, each on
  a fixture root. Assert that the result for the case's skill contains an error matching the stated
  substring:
  - `valid`: a complete skill with `references/a.md` and `examples/b.json` → `errors` is `[]`.
  - `name-mismatch` (directory `foo`, `name: bar`) → `"name"`.
  - `reserved` (`name: portals-pages`) → `"reserved"`.
  - `long-description` (1025 characters) → `"description"`.
  - `bad-tools` (`metadata.tools: [a, b]`) → `"metadata.tools"`.
  - `bad-extension` (`references/x.html`) → `"x.html"`.
  - `bad-segment` (`references/a b.md`) → `"a b.md"`.
  - `nested-skill` (`references/SKILL.md`) → `"nested"`.
  - `too-big` (a 262145-byte `.txt`, generated at test setup, not committed) → `"262144"`.
  - `not-utf8` (bytes `0xff 0xfe` in a `.txt`) → `"UTF-8"`.
  - `broken-link` (`SKILL.md` links `references/missing.md`) → `"missing.md"`.
  - `escaping-link` (a reference links `../../other/x.md`) → `"outside"`.
  - `anchor-link` (links `references/a.md#section`, file exists) → no error.
  - `readme` (a `README.md` in the skill directory) → `"README.md"`.
  - `duplicate-names`: two directories whose frontmatter has the same `name` → both report
    `"duplicate"`.
  - `package-name` (`@data-fair/skill-other` in directory `foo`) → `"package.json"`.
  - `dependencies` (a `dependencies` entry) → `"dependencies"`.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement `scripts/check-skills.ts`.**
  - Frontmatter is split and parsed as the MCP server does: a leading BOM is allowed, then
    `---\n…\n---`, parsed with `yaml`, and the result must be a plain object.
  - Links are markdown `](target)` occurrences in every `.md` file, skipping:
    - targets with a scheme (`https:`, `mailto:`, `skill:`);
    - targets starting with `#`;
    - absolute targets.

    Resolve each link from its file's directory, after stripping `#…` and `?…`.
  - Packed files: compare the output of `npm pack --dry-run --json --workspace skills/<name>` (run
    from the root) with `{package.json} ∪ served files`, and name every difference.

    Every file in the skill directory other than `package.json` must be a served file. Anything else,
    such as `README.md`, `LICENSE` or `.npmignore`, is an error naming it.
  - Put a header comment naming `data-fair/mcp src/registry-skills.ts` as the authority for the
    limits and file rules.
- [ ] **Step 4:** Run `npm test`. Expected: PASS. Then run `npm run check-skills` on the repo, which
  has no skills yet. Expected: exit 0.
- [ ] **Step 5:** Commit with `feat: house-rules check for skill packages`.

### Task 3: Publishing

**Files:**
- Create: `scripts/publish-skill.sh`, `scripts/changed-skills.sh`, `test/publish.test.ts`,
  `.github/workflows/publish-staging.yml`, `.github/workflows/publish-production.yml`

**Interfaces:**
- Consumes: `checkSkills` (Task 2). Publishing runs the check on the skill first.
- Produces:
  - `scripts/publish-skill.sh <name> <suffix>`, with environment `REGISTRY_URL` and
    `REGISTRY_API_KEY`. It packs, uploads and prints the artefact id.
  - `scripts/changed-skills.sh <before> <after>` prints one skill name per line.
  - `scripts/publish-skill.sh --tag <tag>` checks the tag against the package and prints the major
    version, which the workflow passes as `<suffix>`.

- [ ] **Step 1: Write the failing tests.** `test/publish.test.ts` starts a local `http.Server` that
  records each request (method, URL, headers, raw body). Each test runs the script with `execFile`
  against a fixture root holding one valid skill `demo`. `@data-fair/skill-demo` is version `1.2.0`.
  - **Upload.** `publish-skill.sh demo main`, with `REGISTRY_API_KEY=" key\n"`:
    - one `POST /api/v1/artefacts/npm/%40data-fair-skill-demo-main`;
    - header `x-api-key: key` (whitespace stripped);
    - the body contains `name="category"` followed by `skill`, and a `filename=` part;
    - exit 0, and stdout ends with `@data-fair-skill-demo-main`.
  - **Rejected upload.** The server answers 400 with body `nope` → exit non-zero, and `nope` appears
    in the output.
  - **Invalid skill.** A skill that fails the check → exit non-zero, and no request reaches the server.
  - **Tags.**
    - `--tag demo-v1.2.0` → stdout `demo 1`.
    - `--tag demo-v1.3.0` → exit non-zero with "does not match", and no request.
    - `--tag nothere-v1.0.0` → exit non-zero with "no skill".
  - **Changed skills.** In a temp git repo with two skills, `a` and `b`:
    - after a commit touching only `skills/a/` → `changed-skills.sh <prev> HEAD` prints `a`;
    - with `<before>` = `0000000000000000000000000000000000000000` → prints `a` and `b`;
    - a commit touching only root files → prints nothing.
- [ ] **Step 2:** Run `npm test`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement both scripts.**
  - `bash`, `set -euo pipefail`.
  - The artefact id is computed and encoded with `node -p` as in the Global Constraints.
  - `npm pack --workspace skills/<name> --pack-destination <tmp>`.
  - `curl -sS --fail-with-body`.
  - `REGISTRY_URL` has any trailing `/` trimmed.
- [ ] **Step 4: Write the two workflows.**
  - **Staging.** On `push` to `main`, in environment `staging`:
    - checkout with `fetch-depth: 0`, then setup-node, then `npm ci`;
    - for each name printed by `changed-skills.sh ${{ github.event.before }} ${{ github.sha }}`, run
      `publish-skill.sh <name> main`.
  - **Production.** On tags matching `*-v*.*.*`, in environment `production`:
    - `read NAME MAJOR < <(scripts/publish-skill.sh --tag "$GITHUB_REF_NAME")`;
    - then `publish-skill.sh "$NAME" "$MAJOR"`.

  Both set `permissions: contents: read` and take `REGISTRY_API_KEY` from `secrets`.
- [ ] **Step 5:** Run `npm test` and `npm run lint`. Expected: PASS.
- [ ] **Step 6:** Commit with `feat: per-skill publishing to the registry`.

### Task 4: `portal-page-design`, the first skill, and the authoring guide

**Files:**
- Create:
  - `skills/portal-page-design/package.json`
  - `skills/portal-page-design/SKILL.md`
  - `skills/portal-page-design/references/layouts.md`
  - `skills/portal-page-design/references/themes-and-contrast.md`
  - `skills/portal-page-design/references/review.md`
  - `skills/portal-page-design/examples/home-with-hero.json`
  - `skills/portal-page-design/examples/thematic-page.json`
  - `skills/portal-page-design/examples/faq-page.json`
  - `docs/authoring.md`
- Modify: `README.md` (the skills table)

**Interfaces:**
- Consumes: the check from Task 2 must pass on it.

- [ ] **Step 1: Read the sources.**
  - `~/data-fair/lib/skills/portals-pages/SKILL.md`;
  - `~/data-fair/lib/skills/portals-pages/references/design.md` (the main source);
  - from `elements.md`, `mermaid.md` and `embeds.md` in the same directory: their composition
    guidance only.

  For the block types, read `~/data-fair/portals/api/types/page-element-*/schema.js`.
- [ ] **Step 2: Write `SKILL.md`, in English.**
  - Frontmatter:
    - `name: portal-page-design`;
    - a description of at most 600 characters, with this shape: "Use when composing or reviewing a
      content page on a Data Fair portal (portals v2): …", then trigger phrases in English and
      French (home page, landing page, "belle page", "mise en page", hero…);
    - no `metadata.tools` yet: the portals tool names aren't final. That gets a line in the README.
  - The body, at most about 150 lines:
    1. scope, and what it leaves to `portals-pages` (block fields, API calls) and `portals-config`
       (theme, navigation), both named as skills to read;
    2. what a page can decide and what it can't (theme tokens only, sanitized markdown, four themes);
    3. read the portal before composing (which settings, named only, with fields left to
       `portals-config`);
    4. the two-pass method (the page's single job, then the outline with the anti-template question);
    5. which layout to choose, as a short table pointing to `references/layouts.md`;
    6. themes and contrast, pointing to `references/themes-and-contrast.md`;
    7. the visual review, pointing to `references/review.md`;
    8. the examples, one line each, pointing to `examples/`.
- [ ] **Step 3: Write the references.** Each is a rewrite of `design.md`, sections 4 to 9, keeping the
  judgement:
  - when a layout fits;
  - what to avoid;
  - where to spend the visual emphasis;
  - the rhythm and width rules, with the real values.

  Block types are named (`banner`, `responsive-grid`, `card`, `expansion-panels`…), and their fields
  are left to `portals-pages`. Koumoul-specific rules become portal-neutral, for example "cards
  follow the portal's `defaults`". Source-code line references (`page-element-banner.vue:5`…) are
  dropped. The review checklist keeps desktop 1440 px plus mobile, hierarchy, rhythm, overflow,
  contrast in at least `default` and `dark`, and the hurried-visitor read.
- [ ] **Step 4: Write the examples.** Each is a page `config` object in the portals v2 page-config
  shape:
  - `home-with-hero`: a hero banner, a contrasted section with a 3-column card grid, a single call to
    action;
  - `thematic-page`: a header banner with breadcrumbs, anchored H2 sections, two columns with an
    inset card, an embedded application placeholder;
  - `faq-page`: a title, an intro, `expansion-panels` closed by default.

  Every field must exist in `~/data-fair/portals/api/types/page-element-*/schema.js`. Theme tokens
  only, and placeholder text in English. Each file opens with a top-level `"$comment"` saying what it
  illustrates.
- [ ] **Step 5:** Write `docs/authoring.md` (at most about 80 lines):
  - the package rules from the Global Constraints, as a checklist;
  - "point to API-doc skills by name, never copy";
  - the layout of a skill directory;
  - how to release: push to `main` for staging, a `<name>-v<x.y.z>` tag for production, then ask a
    registry superadmin for visibility;
  - "validation: to be defined, see the design's open point".

  Fill the README skills table with `portal-page-design`.
- [ ] **Step 6:** Run `npm run quality`. Expected: PASS, and `check-skills` reports no errors for
  `portal-page-design`. Then run `npm pack --dry-run --workspace skills/portal-page-design`. Expected:
  `package.json`, `SKILL.md`, 3 references and 3 examples.
- [ ] **Step 7:** Commit with `feat: portal-page-design skill`.
