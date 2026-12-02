# Article production routine

The intended future schedule is Monday, Wednesday, and Friday at 8 AM America/Phoenix. This is a schedule proposal only. The Brief is a separate Wednesday ChatGPT process. Leave its schedule, content, and publishing process alone.

## Before drafting

1. Work in the existing checkout in an isolated Codex cloud workspace. Check the working tree and use Node.js 22.12.0 or newer. Preserve existing files and local commits.
2. Fetch the latest main with `git fetch origin refs/heads/main:refs/remotes/origin/main`. Set the branch name with `branch="articles/$(TZ=America/Phoenix date +%F)"`.
3. Check for the exact remote branch with `git ls-remote origin "refs/heads/$branch"`. Check the local branch and associated pull requests too. For example, use `gh pr list --repo therealinky/The-Only --head "$branch" --state all` and verify the returned head and state. Treat failed lookups as blockers. If today's batch has an open PR, skip drafting and report its link. If today's branch or a past PR for today's batch exists, preserve it and report what you found. Never reset or overwrite an existing daily branch.
4. Read `AGENTS.md`, [EDITORIAL.md](../EDITORIAL.md), and the [Codex daily-articles skill](../.agents/skills/daily-articles/SKILL.md) from the latest main. Inspect the [schema](../src/content.config.ts), [editorial policy](../src/pages/editorial-policy.astro), and [README](../README.md) as directed.
5. Check published articles and drafts on `origin/main` and pending article PRs for duplicate coverage. Count Workflows already on main and in open `articles/*` PRs whose `publishedAt` falls in the current Phoenix Monday-to-Sunday week. Across both sources, the limit is two. Count an article once if it appears in both places.

## Research, validate, and hand off

1. Research and select zero to two qualifying articles within the remaining Workflow allowance. Open and read the underlying sources, verify dates and claims, and record access limitations. Follow the format-specific evidence, frontmatter, sidebar, discipline, and hero motif rules. If nothing qualifies, report that outcome without creating a branch or PR.
2. For a qualifying batch, create the daily branch from the fetched `origin/main` after rechecking branch and PR availability. Write text-only drafts with `status: draft` and leave `author` and `reviewedBy` unset. Include media suggestions in the PR description when useful.
3. Review the diff and verify sources and all schema requirements. Run `npm run build` and `npx astro check` successfully before committing. Commit only the intended batch files.
4. Recheck the exact remote branch and associated PR before pushing. Push only the intended editorial branch. If it appeared while the batch was in progress, preserve the local work and report the conflict. Open a draft PR targeting `main` for human review. Never push to `main`, publish, or merge.
5. Report article titles, the draft PR link, source limitations, and validation results. If no drafts qualified or today's batch already exists, report that outcome. On validation, permission, or network blockers, stop the affected workflow, preserve the work, and report the specific failure. Use approved access paths and keep all validation checks in place.
