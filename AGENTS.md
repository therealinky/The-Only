# The Only

## Editorial work

- Read [EDITORIAL.md](EDITORIAL.md) before researching, selecting, or writing articles. Use the [Codex article production skill](.agents/skills/daily-articles/SKILL.md) and the [article routine](docs/article-routine.md) for batch work. The [original Claude skill](.claude/skills/daily-articles/SKILL.md) is retained for Claude.
- Follow the [content schema](src/content.config.ts), the [site editorial policy](src/pages/editorial-policy.astro), and the [README](README.md) for the existing content model and publishing process.
- Keep automated articles at `status: draft` and leave `author` and `reviewedBy` unset. Open draft pull requests for human review. Never publish automatically, merge a pull request, or push directly to `main`.

## Repository work

- Use Node.js 22.12.0 or newer. Run `npm run build` and `npx astro check` successfully before committing article drafts or handing off changes.
- Inspect the working tree and relevant branches before editing. Preserve existing changes and commits. Never reset or overwrite another person's work or an existing editorial branch.
- Keep changes within the requested scope. Preserve the existing website, articles, original Claude skill, dependencies, and publishing configuration during routine editorial work. The Codex article skill documents the narrow case where a draft requires a new hero motif.
