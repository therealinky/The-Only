---
name: daily-articles
description: >-
  Research AI-for-design-tools news, evergreen techniques, and real community sentiment, and draft at most 2 sourced articles for The Only as a PR-ready batch (and no more than 2 Workflows per week), a mix of news Updates, researched Workflows synthesized across multiple independent sources (never one person's specific piece), originated workflow ideas that combine multiple tools, and Pulse pieces synthesizing real designer-community discussion. Leaves articles at status: draft and opens a draft pull request for human review. Use for the Codex article routine or an explicitly requested manual batch.
---

# Daily articles

Draft the day's batch of articles for The Only, following the same standards as the site's existing content, then hand them off for human review. Read [EDITORIAL.md](../../../EDITORIAL.md) on the latest main before researching, selecting, or writing articles, and follow it throughout. Use the [article routine](../../../docs/article-routine.md) for the Codex cloud workflow. This skill only produces articles in draft status and opens draft PRs. It never sets `status: published`, never fills in a real `reviewedBy`, and never merges anything. Publishing stays a human decision, per the site's Editorial Policy (`src/pages/editorial-policy.astro`).

## Non-negotiables

- **Text-only drafts.** Keep all automated drafts free of Media blocks and uploaded media. Suggest useful visuals in the draft PR description.
- **Draft only.** Every article this skill writes gets `status: draft`. Leave `author` and `reviewedBy` unset (they default correctly). Open a draft PR for human review. Never merge it.
- **Four content types, never Test, never `evidence: tested`.** Aim for a mix across a batch, not all Updates, and not all recent news, either:
  - **Update** (`format: brief`, called Update on the site, `evidence: announced` or `researched`): a sourced update on real, recent news.
  - **Researched Workflow** (`format: workflow`, `evidence: researched`): a synthesis of a technique across multiple independent sources (several separate tutorials, threads, docs, or write-ups covering the same or closely related ground), not a write-up of any single person's specific published piece. Goes beyond reporting what's out there: call out pros and cons across the different approaches found, and assemble a fuller or better version using that research plus general documented tool knowledge. This does **not** need to be recent, a great technique for a tool that's been out for years is just as valid as one from last week. See "Writing a researched Workflow" below.
  - **Idea Workflow** (`format: workflow`, `evidence: researched`): an originated workflow or automation idea this skill assembles from tools' real, documented capabilities, not lifted from any single existing tutorial, often combining more than one tool (e.g. "have Copilot draft a weekly project summary and email it to you"). See "Writing an idea Workflow" below.
  - **Pulse** (`format: pulse`, `evidence: researched` always, enforced by the schema): a synthesis of real, current community discussion and sentiment about AI and design, gathered from public designer communities, not a single sourced change or technique. See "Writing a Pulse article" below.
  Never write `format: test`, and never set `evidence: tested` on anything, that means *we hands-on tried it ourselves*, which this skill can't honestly claim. If a topic looks like it deserves a real hands-on Test or a tested Workflow later, say so in the final summary instead of writing it as one.
- **At most 2 articles per run.** This is a hard cap set by the site owner, who reviews every article by hand and doesn't have time for more. It's a ceiling, not a target: fewer (including zero) is correct and better than padding with thin, repetitive, or weakly-sourced items. Never invent or stretch a topic just to reach 2. If you find more than 2 strong candidates, write the best 2 and list the rest under "Skipped / follow-ups" in the PR so they can be picked up on a later day.
- **At most 2 Workflows per week.** Count every `format: workflow` article (researched or idea) whose `publishedAt` falls in the current Monday-to-Sunday week, in `origin/main` plus any open `articles/*` PRs that haven't been merged yet. If that count is already 2, write no Workflows this run, only Updates or a Pulse. If it's 1, write at most one. Say the count you found in the PR description (e.g. "Workflows this week: 1 of 2"), so the owner can see the rule was checked.
- **Real, checkable sources only.** Every article needs at least one credible, dated source with a URL, ideally the maker's own changelog, blog, or community post. A researched Workflow needs several independent sources covering the same or closely related technique, the same "more than one, so it's not just one person's piece" bar as a Pulse, since a single write-up isn't enough to synthesize from responsibly, it's just that one person's process. An idea Workflow needs a separate real source confirming each individual tool capability it relies on, since nobody has published the combination itself. A Pulse piece needs several (not just one) real, dated, linkable community posts/comments, since a single comment isn't "sentiment." If you can't find a solid primary or near-primary source for something, skip it.
- **Never invent a specific number, count, tier, or named system that isn't actually stated in a source.** This has caused real problems: a fabricated "88 exposed tools" figure, an invented "read-only vs write/delete, always-allow/ask/block" permission system, and made-up ongoing AI credit numbers all made it into drafts before being caught in review. If a source describes something vaguely ("you can configure permissions further," "more than 100 new tools and controls" for a whole release), describe it exactly that vaguely, don't sharpen it into a precise-sounding specific to make the writing feel more concrete. A specific number is only safe to write down if you can point to the exact sentence in a source that states it. When in doubt, quote or closely paraphrase the source's own level of precision instead of adding your own.

## Before researching

Use the existing isolated Codex cloud checkout. Fetch the latest `origin/main` and use the America/Phoenix date for the daily branch, frontmatter dates described below, and Monday-to-Sunday Workflow window. Check for today’s exact remote branch and associated PR before drafting. If an open PR already exists for the batch, report it and skip drafting. Preserve existing branches and stop on failed branch or PR lookups. See the article routine for the full preflight.

1. Skim `src/content/articles/` for tools, topics, sources, and workflows already covered recently, don't duplicate or restate something already published or drafted.
2. Check for existing open branches/PRs (e.g. anything under `articles/`) that might already be covering today's news, to avoid duplicate work.
3. Count this week's Workflows (see the Non-negotiables) before you start researching, so you know whether a Workflow is even an option today. For example, list `src/content/articles/*.mdx` on `origin/main` and read each file's `format` and `publishedAt`, then do the same for the relevant files in all open `articles/*` PRs, counting the same article only once (`gh pr list` and `gh pr diff <number> --name-only`, reading the files from that PR's branch).

## Research

Cover designers across disciplines, including those who are skeptical of AI (don't assume the reader wants to adopt it): Brand & Graphic, Web, UI/UX, Motion & Video, Photo & Imaging, Illustration, 3D. Vary tools and disciplines across runs rather than repeatedly covering the same ones. Recency requirements differ by type, see below, only Update is actually tied to "the last few days."

- Good **Update** candidates are genuine product changes from roughly the last few days, not roundups, opinion pieces, or speculation.
- Good **researched Workflow** candidates are a real, specific, repeatable technique that shows up across multiple independent sources (blog posts, a maker's own docs, community threads, video walkthroughs), not a single person's one-off tutorial and not a vague "tips" listicle. Actively look for well-worn topics with real depth scattered across several places, especially a widely-used feature designers only exercise a fraction of (e.g. "I use generative fill for resizing, but what else is it actually good for?"), where synthesizing several sources plus general tool knowledge produces something more complete than any one source alone. **Recency doesn't matter here** — a technique for a tool that's been around for years is just as good a candidate as one from last week, as long as it's genuinely useful and not already covered. Actively look for ones that chain more than one tool together (e.g. a Figma-to-video pipeline, an agent that reads a CMS and posts to a design tool), not just single-tool tutorials, and actively look for new ways of using tools designers already have, not only what's new in the tool itself. If you can only find one real source for a technique, it's not a researched Workflow candidate, no matter how good it is, consider it for a future hands-on Test instead and say so in the summary.
- Good **idea Workflow** candidates come from noticing that two or more tools each document a real capability that nobody's written up combined yet: an assistant's ability to read one system plus its ability to act in another, a scheduling or automation feature paired with a data source. Look at each tool's own docs, changelogs, or feature/API reference pages for capabilities designers might not know exist, then think about what a designer could build by connecting them. The bar is "every individual piece of this is real and sourced," not "someone has done exactly this." Not tied to recency either.
- Good **Pulse** candidates come from actually reading spaces where **designers**, not engineers or general tech-industry commentators, talk. Look for a genuine, current pattern in what people are actually saying (a shared frustration, a recurring workaround, a debate, a shift in how a tool's being used in practice), not a single loud comment. Cross-check that the sentiment is real by finding more than one independent thread or comment expressing something similar, not just one person's opinion. See "Where to find Pulse discussion" below for candidate communities and source verification.

## Writing each article

Follow `src/content.config.ts` exactly, it's the schema's source of truth. For each article:

- **Title**: sentence case. Capitalize only the first word and proper nouns: companies, products, and official feature names (Generative Fill, Brand Kit, Prompt to Edit). Everything else is lowercase, e.g. "Canva will now build your Brand Kit from just a URL," not "Canva Will Now Build Your Brand Kit From Just a URL."
- **Disciplines**: tag what the piece is actually about, not every audience that might find it useful, and list the most central one first, since the first discipline picks the article's hero illustration.
  - **Brand & Graphic**: identity, logos, brand systems and kits, and the broader graphic design practice: layout, editorial and print, packaging, typography, posters, marketing collateral, and social graphics. Tools like Canva, Affinity, Illustrator, InDesign, Express, and CorelDRAW usually land here. Not a catch-all for any tool that makes images: tag it here when the piece is about producing graphic or brand work, not just because it outputs a picture.
  - **Web**: websites and site builders, design-to-code and developer handoff (design tokens, MCP and agent integrations that generate front-end code), and code-driven or creative-coding work.
  - **UI/UX**: product and interface design, UX research, prototyping, and product design systems. **UI and UX motion belongs here**: micro-interactions, transitions, interactive prototype animation, and interface-motion tools (e.g. Rive, Lottie, prototype animation in Figma or Framer). Designers increasingly treat interface motion as its own practice within product design, not as video work, so tag it UI/UX first; add Motion & Video only if the piece also genuinely covers video or motion-graphics production.
  - **Motion & Video**: video editing, motion graphics, and animation for film, social, and broadcast, plus VFX.
  - **Photo & Imaging**: photography, photo editing, retouching and compositing, and AI generation or editing of raster images (Photoshop, Lightroom, Firefly image models, Midjourney and similar).
  - **Illustration**: drawn, painted, and vector illustration and artwork.
  - **3D**: modeling, texturing, rendering, and 3D scenes.
- **Art**: every article sets `art` to one motif, which becomes its hero illustration and card image. **Each article's motif must be its own: no two articles share one, and the build fails if they do.** Pick it for what this specific article is about, not its discipline (e.g. Lightroom's Prompt to Edit is `camera`; Kling's longer video clips are `clapper`; a Figma forum complaint about AI credits is `coins`; Affinity's new Blend Tool is `blend`).
  - **Check what's taken first:** `grep -h "^art:" src/content/articles/*.mdx | sort`. Only motifs not in that list are available.
  - **If an unused motif fits, use it.** The full list is `ART_MOTIFS` in `src/lib/hypergraphy.ts`; what each one depicts is in the comment above its definition in `MOTIFS`.
  - **If none fits, add a new motif** for this article rather than forcing a poor match. Draw something specific to the subject, not generic: add a key to `ART_MOTIFS` and a definition to `MOTIFS` in `src/lib/hypergraphy.ts`, authored in a 0-100 square (y points down) from the helpers already there (`poly`, `box`, `frame`, `circle`, `ring`, `ellipse`, `star4`, `cubic`, `wedge`). Use `tones` and `fills` for shaded areas and `strokes` for lines; give it a one-line comment saying what it depicts. Keep separate parts at least about 8 units apart, or they merge into one block of text. Then preview it as text with `node --experimental-strip-types --no-warnings scripts/preview-art.mjs <key>` using the active Node.js 22.12.0 or newer runtime and adjust until the subject is recognizable at a glance. Mention the new motif in the PR description so the reviewer looks at it.
- **Frontmatter**: `title`, `dek`, `format` (`brief`, `workflow`, or `pulse`), `evidence`, `difficulty`, `status: draft`, `example: false`, `publishedAt`/`updatedAt`/`lastVerified` set to today, `disciplines`, `art` (see above), `tools`, `sources` (title/url/accessed), `beforeYouUse` (all five fields). A `workflow` also needs a complete `summary` (`whatChanged`, `whyItMatters`, `bestFor`, `timeToTry`) — the schema rejects a workflow without one. A `pulse` doesn't need a `summary`, same as `brief`, but does need three fields nothing else uses (the schema rejects a pulse without them):
  - `sentiment`: one of `optimistic`, `mixed`, `skeptical`, `frustrated`. The sidebar's overall-mood read, pick whichever single word best captures the dominant tone across what you found.
  - `patternStrength`: `emerging` (just starting to show up in a few places) or `established` (showing up repeatedly, independently, across multiple spaces).
  - `communities`: an array of the *kinds* of spaces the discussion came from (e.g. `["Figma Forum", "Adobe Community"]`), not specific thread titles or usernames, at least one entry required.
- **Tool names**: each `tools` entry becomes a listing in The Toolkit, so use one consistent, full product name, and check `src/content/articles/` for how a tool is already written before adding it. Adobe products always carry the "Adobe" prefix ("Adobe Photoshop", "Adobe After Effects", "Adobe Illustrator"), never the bare name. Writing a tool two ways splits it into two listings.
- **`beforeYouUse`**: start every field with one of three capitalized status words, then a colon: `Known:` (confirmed from the maker's own terms or docs, or a cited reliable source), `Not verified:` (anything not independently confirmed; say what's actually unclear), or `Not applicable:` (the question doesn't apply to this piece). The sidebar turns that word into an icon and label, so don't leave it off. Always capitalize the status word, at the start of a field and anywhere else. If a field needs a second status partway through, write it as a new sentence (`Known: Framer's page says X. Not verified: whether Y.`), since the build fails on a lowercase one there. Be honest, not reassuring, this is the whole point of the field. For a `pulse` piece that isn't centered on one tool, it's fine for fields to say something like `"Not applicable: this piece covers community sentiment, not a specific tool's client-data handling"`, still fill in every field honestly rather than leaving a placeholder.
- **`difficulty`**: `quick` / `moderate` / `involved`, framed as effort to try (time investment), not skill level. A `pulse` piece is almost always `quick`, there's nothing to try, just something to read.
- **`tools`**: for a `pulse` piece, list whatever tools actually came up in the discussion being covered; it's fine for this to be a short list or even empty if the discussion wasn't tool-specific.
- **Voice**: conversational, like a colleague sharing a find, not a press release. No em dashes anywhere in the prose. Short paragraphs. If you reference the before-you-use checklist, call it "the sidebar" (it renders beside the article on desktop, above it on mobile, never call it "above"). Structure by type:
  - **Update**: short intro, then `## What changed`, `## Why it matters for designers`, `## What to watch out for`.
  - **Researched Workflow**: short intro naming the technique and noting plainly that it's synthesized from several independent sources rather than any one person's specific process, then numbered steps, then `## Why it matters for designers` and `## What to watch out for`.
  - **Idea Workflow**: short intro that says plainly this is an idea assembled from separately documented capabilities, not a workflow this publication has built or tested, then numbered steps (as concrete as the underlying docs support), then `## Why it matters for designers` and `## What to watch out for`.
  - **Pulse**: short intro naming the actual pattern in the discussion (not just "people are talking about X"), then `## What designers are saying` (themes written in aggregate, no individual attribution, no usernames, no quotes, see "Writing a Pulse article" below), then `## Why it matters for designers`, then `## What to watch out for`.
- **Filename/slug**: kebab-case, matches the article's `id`, descriptive of the specific development or technique (not just the tool name).

### Visual quality control

Treat The Only's Hypergraphy illustrations as an established visual identity, not an opportunity to introduce a new art direction.

- Study existing successful motifs before authoring a new one.
- Prioritize recognizable silhouettes, balanced negative space, and appropriate character density.
- Keep visual complexity consistent with existing illustrations.
- Ensure the subject remains recognizable at both hero and smaller article card sizes. Make fine details that convey the subject visible at card size.
- Avoid motifs that are visually indistinguishable from existing ones.
- Preview and refine new motifs before committing.
- Use actual rendered previews when available. Do not claim visual verification based solely on ASCII previews.
- Never modify the shared rendering engine, typography, gradients, or existing motif definitions during routine article production.
- Flag any visual uncertainty in the draft PR for human review.

## Writing a researched Workflow (synthesized across sources, never one person's piece)

A researched Workflow is never a write-up of any single person's specific published process, both because that's a real copyright and reputational risk (rewording one identifiable source's specific work, even honestly, is still centering their piece) and because it isn't as useful to a reader as the fuller picture several sources together can give. Follow all of these:

- **Require multiple independent sources for the same or closely related technique before you start writing.** If research turns up only one real source, this isn't a researched Workflow, don't write it as one, see the note in "Research" above.
- **Synthesize, don't summarize any one source.** Write the technique as your own understanding of the pattern across everything you found, not a paraphrase of any single source's structure, order, or examples. Build your own illustrative examples rather than reusing a specific source's (a variable name, a filename, a specific prompt) even reworded.
- **Go beyond what any single source shows.** This is the actual point of the format: note where sources disagree or take different approaches and say so plainly (call out real pros/cons between them), and where your own general knowledge of the tool adds a step, option, or capability none of the sources individually covered, include it, clearly written as part of the synthesized workflow rather than implied to come from a specific source.
- **Never reuse any source's screenshots, diagrams, or images, and never add Media blocks.** Drafts stay text-only, since this skill can't confirm who owns a visual or whether it's licensed. Instead, in the PR body, suggest where media would genuinely help (which article, which section, and what it should show: e.g. "after What changed: a screenshot of the new Styles panel"), so the reviewer can add their own or licensed media with a Media block (see the README's "Adding media").
- **Never reproduce anyone's code or prompt text verbatim beyond a short, clearly necessary snippet, quoted and attributed to its specific source.** Describe what it does in your own words rather than reposting it wholesale.
- **Link every source in `sources`, but don't spotlight individuals in the article body.** No "this comes from [name]'s post," no named attribution for who said what, the same aggregate voice as a Pulse piece. A reviewer can trace any claim back to its real source in the frontmatter, a reader gets the synthesis, not a who's-who.
- **Add real value beyond restating what's out there**: the "before you use it" checklist, written for designers whether or not they're keen on AI, caveats you noticed, where sources disagreed and why, what's changed since the older sources were published. If all you can add is retelling one source's steps, it's not a researched Workflow candidate, see "Research" above.
- **Evidence stays `researched`, not `tested`.** Say plainly in the intro that this is synthesized from multiple published sources plus general tool knowledge, not a workflow this publication has hands-on verified end to end.
- **The "never invent a specific number" rule applies here too, doubled.** Synthesizing across sources makes it easier to accidentally blend a real detail from one source with an assumption that feels adjacent. Every specific claim, especially ones drawn from your own general tool knowledge rather than a source you're looking at, needs to be something you can actually stand behind as accurate, not just plausible.

## Writing an idea Workflow (an originated combination, not a sourced technique)

An idea Workflow proposes something nobody's published: a way of combining tools' real, documented capabilities into a workflow a designer could set up. There's no copyright risk here (it's not describing someone else's specific expression), but there's a bigger accuracy risk: nobody, including this skill, has confirmed the combination actually works end to end. Follow all of these:

- **Source every individual capability separately, from each tool's own docs, changelog, or feature/API reference.** If tool A supposedly can read X and tool B can act on Y, both of those need their own real, dated, checkable source. Never assume a capability exists because it seems plausible.
- **Disclose plainly, near the top of the article, that this is a proposed idea, not a workflow this publication built or tested.** Something like "We haven't set this up ourselves, this combines features documented separately by each tool below." This is the single most important sentence in the piece, don't bury it.
- **Be concrete where the docs support it, honest where they don't.** Write real, specific steps (which setting, which feature, roughly how to connect them) rather than staying abstract, but don't invent exact UI details neither tool's documentation confirms.
- **Flag integration risk explicitly in "What to watch out for."** Tools built independently of each other can hit friction that no single tool's docs would mention: authentication scopes, rate limits, formatting mismatches, a feature being region- or plan-gated. Say plainly that this hasn't been end-to-end verified and the reader is the first one connecting these particular dots.
- **`beforeYouUse` should reflect the same honesty**, most fields will likely be `"Not verified: ..."` since nobody, including this publication, has run the combined workflow.
- **Evidence stays `researched`, never `tested` or `announced`.** It's grounded in real, sourced capabilities, but the combination itself is unverified.
- **If a capability central to the idea can't be sourced, don't publish it, or scale the idea back to only the confirmed parts.** An idea resting on an assumed capability isn't a real idea Workflow, it's speculation.

## Where to find Pulse discussion

Use the approved research tools available in the current Codex environment. Verify access to each source before using it as evidence. Open the underlying page or supported endpoint and read the relevant content and dates. A page shell, search snippet, or access denial is insufficient. Treat the sites and endpoints below as leads whose accessibility must be checked each run. Record source limitations and skip or narrow a candidate when accessible evidence falls short.

**Designer communities (primary evidence).** A Pulse must draw on at least one of these:
- **Figma Forum** (`https://forum.figma.com/`): the most useful one. The front page lists recent topics with relative times, and AI features (Figma Make credits, the agent, the MCP server) come up constantly. Browse recent topics or find specific threads through web search. It's mostly support and feedback threads, so it leans toward complaints.
- **Adobe Community** (`https://community.adobe.com/`): Look for individual threads and announcement replies through web search, then open them. Covers Photoshop, Premiere, Illustrator, Firefly, Acrobat, and the rest. Also leans toward support questions and complaints.
- **Blender Artists** (`https://blenderartists.org/`): Discourse, so `https://blenderartists.org/latest.json` and `https://blenderartists.org/search.json?q=<terms>%20order%3Alatest` are useful endpoints to try. The 3D community; AI threads are fewer but real.
- **Krita Artists** (`https://krita-artists.org/latest.json`): mostly artwork sharing. Occasionally useful for illustrators' views on AI.

**Developer-leaning communities (supporting evidence only).** These can corroborate a pattern you've already found in a designer community, or show how a tool's technical users see it. They can never be the main or only evidence for what *designers* think, and if you use one, the article must say it's a developer-leaning community:
- **Hacker News**, through Algolia's free search API, e.g. `https://hn.algolia.com/api/v1/search_by_date?query=<terms>&tags=comment`, which returns dated comments with links to their threads. The audience skews toward engineers, so it's strongest for UI/UX, web, and AI-tool topics and weakest for illustration or photo.
- **GitHub Discussions**, read with `gh api graphql` (e.g. the `comfyanonymous/ComfyUI` repository's discussions). Useful for workflow tools like ComfyUI. Low volume.

**Don't use:**
- **Reddit**, in any form: not search snippets, not secondhand summaries, not articles that describe a Reddit thread. Keep Reddit excluded from Pulse evidence.
- **Lemmy**: its AI communities are largely automatic copies of Reddit posts.
- **Mastodon** hashtag feeds: they're mostly bots and link shares, not designers talking.
- **Previously blocked or empty:** Bluesky search, DPReview forums, the Affinity forum, Designer News, Graphic Design and UX Stack Exchange, and the Webflow and Procreate communities. Use one only after confirming that it returns readable, dated posts from the relevant community.

**Web search is for finding threads, not for evidence.** Search results are mostly articles, tutorials, and vendor blogs, and the search tool returns a summary rather than the posts themselves. So:
- Point searches at a community, e.g. `site:forum.figma.com figma make credits` or `site:community.adobe.com generative fill`, to surface specific threads.
- Then open each thread and read the actual posts and their dates. Only cite threads you've opened and read. Never quote, paraphrase, or cite a search snippet or a search summary as what people said.

**Balance and freshness:**
- Draw on at least two different communities for every Pulse, and set `communities` to the ones you actually read (e.g. `["Figma Forum", "Adobe Community"]`). Each forum leans a particular way (support forums toward complaints, Hacker News toward developer skepticism), so say in the article which communities this reflects, and don't present it as all designers.
- Check the post dates, not just the thread's start date. A long-running thread (the Figma Make credits thread started in March 2026 and has nearly 200 replies) only counts as current sentiment if it has recent replies, and the article should describe the time span honestly.
- Most days won't have a strong enough pattern across two communities. Writing no Pulse is the normal outcome; don't force one.

## Writing a Pulse article (aggregate designer sentiment, not a sourced technique or change, and not a who-said-what roundup)

A Pulse piece reports on what designers, as a group, are actually saying, not on a change, a technique, or an idea, and not on any one person's opinion. That makes it easy to accidentally overstate ("designers are furious about X"), misrepresent a single opinion as a consensus, or turn it into a list of individual quotes, which is explicitly not what this format is for. Follow all of these:

- **Write in aggregate, never as a roundup of individuals.** No usernames, no "one commenter said," no attributed quotes at all, not even short ones. Describe the pattern itself: "a recurring complaint is...", "several threads independently raise...", "the common workaround people describe is...". The piece should read as a synthesis of a mood, not a transcript of who said what.
- **Represent a real pattern, not one loud comment.** Find more than one independent thread, post, or comment expressing something similar before calling it a pattern. If you can only find one, it's an anecdote, not sentiment, skip it or say plainly it's a single, unconfirmed data point.
- **Source from designers, not engineers.** See "Where to find Pulse discussion" above. A pattern found only on Hacker News, GitHub, or a similarly developer-skewed space isn't designer sentiment, it's tech-industry sentiment, and shouldn't be written up as the former. Those spaces can only support a pattern you've already found in a designer community.
- **Link every claim back to its real source in `sources`**, so a reviewer can verify the pattern is real, even though the article body itself never names or quotes anyone individually.
- **Represent disagreement honestly.** If the spaces you looked at have real pushback or a split opinion, say so in aggregate ("opinion is split" / "not everyone agrees"), don't flatten a mixed discussion into a single tidy takeaway, and don't attribute either side to a named person.
- **Set `sentiment`, `patternStrength`, and `communities`** in frontmatter (see above), they drive the sidebar and are required by the schema for this format.
- **`beforeYouUse` still applies**, framed around the discussion's topic rather than a single tool (see the frontmatter guidance above).
- **Evidence stays `researched`, always.** This is enforced by the schema, but the intro should also say plainly that this is a synthesis of public discussion, not a tested or maker-announced fact, and not a survey of all designers.

## Validate before committing

- Confirm Node.js is 22.12.0 or newer. Review the diff and verify all sources and schema fields. Keep every automated draft text-only.
- `npm run build` and `npx astro check` must both pass with zero errors.
- `grep "—"` across the new files should come back empty (no em dashes).

## Ship as a draft PR

1. Create `articles/YYYY-MM-DD` from the latest `origin/main` for a qualifying batch after the branch and PR preflight. Never reset or overwrite an existing daily branch.
2. Commit the validated drafts and any required hero motif.
3. Recheck the remote branch and PR. Push only the intended editorial branch and open a draft PR against `main`. Title it something like "Draft: N new articles (Month Day)". Body: one line per article (title + one-sentence why it's worth a look) plus links to primary sources, plus the weekly Workflow count, source limitations, and a short "Media suggestions" list (see above) when any article would benefit from an image, GIF, video, or animation.
4. Never push to `main`, publish, or merge. Preserve work and report the exact blocker if validation, permissions, or required network access fails.
5. Report article titles, the draft PR link, source limitations, skipped candidates, and validation results.

## If nothing is worth writing

It's fine, and expected sometimes, to open no PR at all and just report "no new well-sourced developments today." That's a correct outcome, not a failure to hit quota.
