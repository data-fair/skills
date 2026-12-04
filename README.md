# skills

A skill here is a text-only npm package in `skills/<name>/` (a `SKILL.md` playbook) that the data-fair MCP server serves from the registry.
Skills are generic, business-level playbooks for the data-fair platform (e.g. portal page design); Koumoul-specific skills live in another repo.
Low-level API skills stay in the services' API docs, not here.

## Skills

| Skill | Description |
| --- | --- |
| [`portal-page-design`](skills/portal-page-design/SKILL.md) | Compose and review a good-looking content page on a portals v2 portal: layouts, rhythm, hierarchy, theme-safe colors, visual review. Shown to agents that have the portals page tools (`metadata.tools`), and always offered to them (`metadata.activation: always`). |

To write a skill, read [docs/authoring.md](docs/authoring.md).
To set up the publishing environments and keys, see [Repository setup](docs/authoring.md#repository-setup).
