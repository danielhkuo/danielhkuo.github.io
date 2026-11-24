# Design cleanup and exploration tools: research (2026-11-24)

**Several of these tools now name this site's palette as the look AI produces most often, so write the manuscript system into a DESIGN.md before running any of them.** Research report, 2026-11-24. It surveys agent skills, MCP servers and guides published or updated from August to November 2026 for two jobs: removing what reads as machine-made on the phone title, and exploring a rework. It makes no product decisions. Nothing was installed or run.

The three names known in mid-2026 are all still maintained. Impeccable released skill 4.10.0 on 2026-11-18 and now has 24 commands, a detector with 62 rules and a live mode that swaps variants into a running page. ibelick's ui-skills has become a registry with a CLI, an MCP endpoint and a read-only `improve-ui` audit. Vercel's guidelines were last revised on 2026-10-05 and ship as a skill and as an AGENTS.md. Newer arrivals include antislop (August), Jakub Krehel's skills (July, with `variant` in August), Hallmark 2.0 (October), Unslop (29 October), the `/jury` critic (October), and reference servers for museums, Are.na and galleries of personal sites. No standalone prompt was worth listing; the best prompt text now sits inside skills.

The finding with most bearing on the site concerns its palette. Impeccable's guidance for new work and its `cream-palette` rule, Hallmark's direction notes and samber's deslop skill all name a warm cream ground with a high-contrast serif and a red accent as the commonest AI look. That describes the phone title: `--paper: #f0e8d2`, IM Fell English and `--vermilion: #cf3f2b`, read from `src/components/title/phone/PhoneTitle.module.css`. A phone never mounts the world (`src/components/title/Title.tsx`). The phone title therefore shows that palette, a centred stack, a tagline and two bordered cards, which are the things these tools are tuned to flag (inference). Impeccable treats such a look as legitimate when the brief asks for it and lets a finding be waived. Hallmark lets a build overrule its "reflex" gates on the record. Most of the tools read a DESIGN.md. The top five, detailed at the end, are Impeccable, Jakub Krehel's `variant`, open-museum-mcp, huashu-design and antislop.

**How to read this.** Items are grouped by job. Within each group they are ordered by last update, newest first, and ties go to the more recent release. "Last updated" means the repository's `pushed_at` and latest release, read with `gh api repos/OWNER/REPO` and `gh api repos/OWNER/REPO/releases` on 2026-11-24. For a skill inside a larger repository, it is the last commit that touched the skill's folder (`gh api repos/OWNER/REPO/commits?path=...`). For a vendor page it is the date the page shows. "New" marks items first published after 2026-06-30, and star counts were read the same day. What an item does and how to install it come from its own README, SKILL.md or docs. The fit ratings and everything said about this site are inference. Directory and review pages (skills.sh, alyn.dev, ui-skills.com and a review on superdesign.dev, which sells a competing tool) were used only to find names.

## (a) Cleanup: finding and removing the machine-made look

### Impeccable

[pbakaus/impeccable](https://github.com/pbakaus/impeccable) · Paul Bakaus · first published 2025-11-16 · 116k stars

- **Last updated:** pushed 2026-11-24, skill release `skill-v4.10.0` on 2026-11-18 (GitHub API).
- **What it does:** It is one skill with 24 commands. Some steer the design (`distill`, `quieter`, `layout`, `typeset`, `bolder`). `critique` scores a page against usability heuristics, `audit` ranks technical findings from P0 to P3, and others finish the work (`polish`, `adapt`, `harden`). `init` writes PRODUCT.md and `document` writes DESIGN.md, and later commands read both. A detector with 62 deterministic rules needs no model and no key. It runs as an edit hook, from the CLI against source or a running page, in CI as SARIF, or as a Chrome extension. `live` swaps variants of an element you pick into the running dev server.
- **Claude Code:** run `npx impeccable install`, reload, then `/impeccable init`. Alternatively, run `/plugin marketplace add pbakaus/impeccable` and install it from `/plugin`. The README warns about three things. The hook runs outside model approval. Live mode's Apply can start `claude --permission-mode bypassPermissions` unless `IMPECCABLE_LIVE_COPY_AGENT=chat` is set. A new design fetches visual directions from impeccable.style.
- **Fit: high.** It is strongest on a screen that already exists, and its rules catch nested cards, monotonous spacing and small-caps or tracked labels above headings. It has no rule for a tagline under every heading or for symmetry, so those would have to come out of `critique`. The `cream-palette` finding can be waived with `npx impeccable ignores` or an inline comment.

### Taste Skill

[Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) · Leon Lin (Leonxlnx) · first published 2026-02-19 · 121k stars

- **Last updated:** pushed 2026-11-24, release v2.5.1 on 2026-11-07.
- **What it does:** The repository now holds one skill, `design-taste-frontend`, which builds company websites from a single system. It deals a palette and a Google Fonts pairing by trade, one of eleven hero layouts, licensed photographs and brand icons. It then checks the page in headless Chrome at several widths and holds a finish gate. The older style skills moved to [taste-skill-classics](https://github.com/Leonxlnx/taste-skill-classics) and the image skills to [imagegen-skills](https://github.com/Leonxlnx/imagegen-skills) in October 2026.
- **Claude Code:** run `/plugin marketplace add Leonxlnx/taste-skill`, then `/plugin install taste-skill@taste-skill`. Alternatively, run `npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"`. It needs Node 22+ and Chrome.
- **Fit: low.** It replaces a page's palette, type and layout with ones dealt for a business site and adds brand and interface icons, while this site draws its symbols as pixel art.

### UI UX Pro Max

[nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) · nextlevelbuilder · first published 2025-11-30 · 154k stars

- **Last updated:** pushed 2026-11-24, latest release v2.15.0 on 2026-08-13.
- **What it does:** It is a searchable catalogue, queried by Python scripts, that recommends styles, palettes, font pairings and stack advice for the agent to apply. Its README counts 80 UI styles and 194 reasoning rules.
- **Claude Code:** run `/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill`, then `/plugin install ui-ux-pro-max@ui-ux-pro-max-skill`. Alternatively, run `npm install -g ui-ux-pro-max-cli` and `uipro init --ai claude`.
- **Fit: low.** It picks a style from a catalogue of product-UI looks and does not audit a hand-made one.

### antislop

[miqdadbadjuber/anti-slop](https://github.com/miqdadbadjuber/anti-slop) · Miqdad Badjuber · first published 2026-08-07 · new · 10k stars

- **Last updated:** pushed 2026-11-21, release v3.2.32 on 2026-11-20.
- **What it does:** It is a rulebook the agent loads every session: 40 rules in three tiers, a pass/fail delivery report and six skills (core, UI, copywriting, accessibility, mobile layout, code comments). It prescribes no colours, fonts or layouts and expects a DESIGN.md to supply direction. In "After" mode it audits existing work as a numbered list and fixes only what you approve.
- **Claude Code:** run `/plugin marketplace add https://github.com/miqdadbadjuber/anti-slop`, then `/plugin install antislop@anti-slop`. The other routes are `npx antislop-ai` and `npx skills add miqdadbadjuber/anti-slop`. In "this project" mode, `npx antislop-ai` writes a pointer block into AGENTS.md ([GUIDE.md](https://github.com/miqdadbadjuber/anti-slop/blob/main/GUIDE.md)).
- **Fit: high.** It has no house style, so it can remove tells while DESIGN.md protects the manuscript look, and its mobile-layout skill is aimed at phones.

### ui-skills

[ibelick/ui-skills](https://github.com/ibelick/ui-skills) · Julien Thibeaut (ibelick) · first published 2026-01-07 · 11k stars

- **Last updated:** pushed 2026-11-21. The `create-canvas` skill last changed on 2026-10-20, `component-canvas` on 2026-10-13, `improve-ui` on 2026-07-15 and `baseline-ui` on 2026-06-11.
- **What it does:** It is now a registry at ui-skills.com, with a CLI and an MCP endpoint (`https://www.ui-skills.com/mcp`, tools `list_skills` and `get_skill`) covering its own skills and other publishers'. Its own skills:
  - [`baseline-ui`](https://github.com/ibelick/ui-skills/blob/main/skills/baseline-ui/SKILL.md): a quick cleanup pass.
  - [`improve-ui`](https://github.com/ibelick/ui-skills/blob/main/skills/improve-ui/SKILL.md): a read-only audit of one surface against its own design evidence, which writes plans to `design-plans/` for another agent.
  - `create-design-md`.
  - Two canvas skills for laying out and comparing variants.
- **Claude Code:** `npx ui-skills`, for example `npx ui-skills get improve-ui`. The site says skills are written to `.claude/skills/` ([ui-skills.com, Claude Code](https://www.ui-skills.com/agents/claude-code)).
- **Fit: medium.** `improve-ui` is written to keep a product's identity, which suits this site. `baseline-ui` assumes Tailwind defaults and motion/react, which the hand-styled title screen does not use.

### DESIGN.md (a format, not a cleaner)

[google-labs-code/design.md](https://github.com/google-labs-code/design.md) · Google Labs · first published 2026-04-10 · 29k stars

- **Last updated:** pushed 2026-11-18, release 0.4.0 on 2026-07-27.
- **What it does:** It describes a visual identity in one file: design tokens in YAML front matter, plus prose giving the reason for each value and how to apply it. A linter checks token references and contrast. Several tools here write such a file: Impeccable (`document`), ui-skills (`create-design-md`), gstack (`/design-consultation`), Stitch's skills, Emil Kowalski's `learn-taste` and samber's deslop skill. antislop and Hallmark read it for direction.
- **Claude Code:** place a `DESIGN.md` at the repository root and check it with `npx @google/design.md lint DESIGN.md`.
- **Fit: high.** A written record of the manuscript system and the reasons behind it is the main way to stop the cleaners from treating cream paper, IM Fell and vermilion as defaults (inference).

### Unslop

[heydamir/unslop](https://github.com/heydamir/unslop) · Damir Sokolovsky · first published 2026-10-29 · new · 21k stars

- **Last updated:** pushed 2026-11-15; the repository has no releases.
- **What it does:** It lists each sign of slop and where it lives. It then proposes a direction drawn from the product: a character, a world, the moments that carry colour and one signature detail. It fixes the screen in passes, like a redline review: spacing, colour, icons, copy, type, layout, details, visuals and motion. It works on plain HTML and CSS or a live URL, and says so when a screen is already good. Its [SKILL.md](https://github.com/heydamir/unslop/blob/main/skills/unslop/SKILL.md) keeps a brand's own font and calls an all-centred stack the template default.
- **Claude Code:** `claude plugin install unslop --marketplace heydamir/unslop`. On older versions, run `claude plugin marketplace add heydamir/unslop` and then `claude plugin install unslop@heydamir`. Playwright and ffmpeg are needed only for snapshots and video.
- **Fit: medium.** The direction step speaks to the centred phone title. However, the skill is written for product screens, its icon pass may add icons the site would draw as pixel art, and it can call paid image services (it asks first).

### Hallmark

[Nutlope/hallmark](https://github.com/Nutlope/hallmark) · Together AI (Hassan El Mghari, Nutlope) · first published 2026-04-27 · 60k stars

- **Last updated:** pushed 2026-11-11. Version 2.0.0 was merged on 2026-10-22 and the fifty-theme catalogue on 2026-10-27.
- **What it does:** It builds new pages in one of fifty theme "materials". It then lints them in a browser at eight widths against named tells, such as an eyebrow above each heading, tracked capital labels, one coloured word in a headline and a hero that misses its screen. A reviewer with fresh context gets the last word. Its gates come in three tiers. Floor gates never let a page ship, Reflex gates may be overruled on the record, and Finish checks never block. It acts on an existing design only when named: `/hallmark audit <path>` reports, and `/hallmark redesign <path>` with "polish" fixes only the tells.
- **Claude Code:** run `npx skills add nutlope/hallmark -g`. Alternatively, run `/plugin marketplace add nutlope/hallmark` and then `/plugin install hallmark@hallmark`. The browser checks need `puppeteer-core` and Chrome.
- **Fit: medium.** `audit` gives a second list of tells. However, [its direction notes](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/references/direction.md) count cream paper with a high-contrast serif and a clay accent as a reflex, along with paper or grain used as a surface. Its [eyebrow check](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/scripts/sloplint.mjs) also matches class names such as `rubric` and `chapter`. Expect to overrule gates on purpose.

### Vercel's Web Interface Guidelines

[vercel-labs/web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) and the [`web-design-guidelines` skill](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md) · Vercel · first published 2025-09-10 · 1.3k and 35k stars

- **Last updated:** the guidelines were pushed on 2026-10-05, adding a desktop overscroll rule. The skill (v1.1.0), which pins a snapshot of the guidelines, last changed on 2026-10-29.
- **What it does:** The guidelines are a list of interface rules covering keyboard, focus, hit targets, 16 px inputs on phones, zoom, motion, typographic details and copy. The skill reviews files against that list and reports in `file:line` form.
- **Claude Code:** `npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines`. Alternatively, download the guidelines repository's AGENTS.md into the project.
- **Fit: low.** It checks interaction and accessibility craft, not whether a page looks machine-made.

### UIZZE `anti-ui-slop`

[uizze/uizze](https://github.com/uizze/uizze), also published in [github/awesome-copilot](https://github.com/github/awesome-copilot/blob/main/skills/anti-ui-slop/SKILL.md) · UIZZE · first published 2026-07-15 · new · 135 stars

- **Last updated:** v1.3.1 of the skill last changed on 2026-10-03 in uizze/uizze, and that repository was pushed on 2026-11-17. The awesome-copilot copy is v1.2.13, last changed on 2026-08-24.
- **What it does:** It is a router that loads one playbook per request: new work, product, polish, distil, audit or iOS. It tells the agent that the brief and the project's tokens outrank the skill, and it ends with one render-and-inspect pass. The skill is free and needs no account. A paid UIZZE MCP adds reference search over its library of web and iOS screens.
- **Claude Code:** run `npx skills@latest add uizze/uizze` and pick `anti-ui-slop`. The awesome-copilot page gives `gh skills install github/awesome-copilot anti-ui-slop` instead ([listing](https://awesome-copilot.github.com/skill/anti-ui-slop/)).
- **Fit: low.** The playbooks are general and the references are app screens. Impeccable covers the same ground in more depth.

### Smaller and newer cleanup projects

These are newer and less used than the items above. Each description comes from the project's README, or from its GitHub description where marked.

| Project | First published / last updated | Stars | What it is | Fit |
|---|---|---|---|---|
| [Pavanspoojary/sloppy](https://github.com/Pavanspoojary/sloppy) | 2026-11-18 / 2026-11-24 | 2 | A UI slop fixer with an MCP server and a skill (description only) | not assessed |
| [awesome-market/awesome-skill-market](https://github.com/awesome-market/awesome-skill-market), formerly terry2010/deslop-fusion | 2026-11-22 / 2026-11-24 | 1 | A local skill manager that merges several anti-slop design skills into one arbitrated skill (description) | low |
| [saladi-siddharth/ungeneric](https://github.com/saladi-siddharth/ungeneric) | 2026-11-22 / 2026-11-23 | 0 | Audits generated HTML on 32 checks, rebuilds it with a design system and audits again (description) | low |
| [LeoStehlik/no-slop-ui](https://github.com/LeoStehlik/no-slop-ui) | 2026-03-30 / v0.8.0, 2026-11-22 | 19 | Rules read before a UI is built, plus a reviewer checklist, aimed at dashboards and SaaS pages | low |
| [educlopez/ui-craft](https://github.com/educlopez/ui-craft) | 2026-03-19 / pushed 2026-11-20, v1.0.21 on 2026-11-05 | 474 | Commands much like Impeccable's (`critique`, `polish`, `bolder`, `quieter`, `redesign`), a scored heuristic review, a detector and MCP gates. Install with `/plugin marketplace add educlopez/ui-craft`, then `/plugin install ui-craft` | medium: it overlaps Impeccable, with product-UI defaults |
| [plugin87/ux-ui-agent-skills](https://github.com/plugin87/ux-ui-agent-skills) | 2026-03-16 / v3.1.1, 2026-11-18 | 3.2k | 26 skills and 52 browser gates for design systems, including `/critique` and `/redesign`. Install with `/plugin marketplace add plugin87/ux-ui-agent-skills` | low: design-system and WCAG gates for product UI |
| [ahillspace/deslop-design](https://github.com/ahillspace/deslop-design) | 2026-10-29 / 2026-10-29 | 0 | Two skills, `artifact-design` and `artifact-review`, with no house palette and review based on rendered evidence. Install by copying into `.claude/skills` | medium, but untried by anyone else |
| [kmaida/deslop-skills](https://github.com/kmaida/deslop-skills) | 2026-08-12 / 2026-10-28 | 17 | `deslop-ui` targets side accent bars, eyebrows, heavy rounding and status dots. Install with `npx skills add kmaida/deslop-skills --skill deslop-ui` | low |
| [samigiman/anti-slop-skills](https://github.com/samigiman/anti-slop-skills) | 2026-10-28 / 2026-10-28 | 0 | Design and audit skills with a scanner (description) | not assessed |
| [callmehai/sloplint](https://github.com/callmehai/sloplint) | 2026-10-23 / v0.3.0, 2026-10-23 | 2 | 54 weighted tells, a DOM checker run at desktop and phone widths, and a before/after diff. It calls itself early | medium for its phone-width scan, but young |
| [RudrenduPaul/slop-eval](https://github.com/RudrenduPaul/slop-eval) | 2026-07-13 / pushed 2026-10-21, v0.1.6 on 2026-09-25 | 0 | Scores genericness with an LLM judge and a rubric, as a CLI or a GitHub Action (description) | low |
| [muris11/anti-ai-slop](https://github.com/muris11/anti-ai-slop) | 2026-08-31 / 2026-09-30 | 9 | A taxonomy of AI design tells (description) | low |
| [DennisKo/design-deslop](https://github.com/DennisKo/design-deslop) | 2026-09-20 / 2026-09-21 | 0 | Passes for copy, layout, typography, colour and decoration, in that order. It removes repeated captions, extra cards, nested panels, icon tiles, excess rounding and shadows, and keeps required brand elements. Install with `npx skills add dennisko/design-deslop --skill design-deslop` | medium: its passes name these tells most directly, but it is untried |
| [samber/cc-skills `frontend-design-deslop`](https://github.com/samber/cc-skills/blob/main/skills/frontend-design-deslop/SKILL.md) | 2026-03-21 (repository) / skill last changed 2026-09-02 | 246 | Strategy-first design. It commits to brand adjectives, then derives type, OKLCH colour and tokens, and writes a DESIGN.md. It names cream grounds and italic-serif heroes as the 2026 slop fingerprint | low |

## (b) Inspiration and exploration: variations, references and critique

Three tools in group (a) also make variants: Impeccable's `live` and `generate`, and ui-skills' `create-canvas`.

### gstack's design skills

[garrytan/gstack](https://github.com/garrytan/gstack) · Garry Tan · first published 2026-03-11 · 143k stars

- **Last updated:** release v1.103.1.0 on 2026-11-24. `design-shotgun`, `design-consultation` and `design-review` all last changed on 2026-11-24.
- **What it does:** These skills are part of a larger suite of role skills. [`/design-shotgun`](https://github.com/garrytan/gstack/blob/main/design-shotgun/SKILL.md) generates mockup variants; it asks how many, with three by default and up to eight. It opens a comparison board in the browser, takes feedback and keeps a taste profile across sessions. `/design-consultation` proposes a design system with preview pages and writes DESIGN.md. `/design-review` audits and fixes with before-and-after screenshots, running Impeccable's engine first when Impeccable is installed. Mockups use OpenAI's `gpt-image-2`, or Gemini when there is no OpenAI key ([hosts.md](https://github.com/garrytan/gstack/blob/main/docs/hosts.md)).
- **Claude Code:** run `git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git ~/.claude/skills/gstack && cd ~/.claude/skills/gstack && ./setup`. Then add the "gstack" section its README asks for to CLAUDE.md; it routes all web browsing through gstack's own browser. It needs Bun 1.4.2+.
- **Fit: low.** The comparison board is the right idea, but it comes with a whole role suite that overlaps superpowers and edits CLAUDE.md, and it needs an image-model key.

### Awwwards MCP (unofficial)

[INSANE0777/Awwwards-mcp](https://github.com/INSANE0777/Awwwards-mcp) · Afjal Hussein (INSANE0777) · first published 2026-09-18 · new · 934 stars

- **Last updated:** pushed 2026-11-24, release v1.22.0 on 2026-11-23.
- **What it does:** It searches sites listed on Awwwards in plain language and returns screenshots and their "design DNA": palette, stack and awards. It browses curated collections and records motion filmstrips of any URL at phone size. Many more of its tools rebuild a page section by section and score a build against the original.
- **Claude Code:** `claude mcp add awwwards -- npx -y awwwards-mcp`. Its README limits use to personal design inspiration and leaves checking Awwwards' terms to the user.
- **Fit: medium.** Award sites are closer in spirit to a hand-made site than app galleries are. Only the search tools fit, though: the rebuild tools copy other people's sites, which the original-work rule forbids.

### OpenDesign

[nexu-io/open-design](https://github.com/nexu-io/open-design) · nexu-io · first published 2026-04-28 · 109k stars

- **Last updated:** pushed 2026-11-24, release open-design-v0.27.2 on 2026-11-19.
- **What it does:** It is a local-first desktop workspace, with a paid cloud tier. A coding agent builds prototypes, decks, images and motion to a design system there, and a team comments on the results.
- **Claude Code:** `od mcp install claude`, from the OpenDesign CLI.
- **Fit: low.** It is a separate app aimed at product prototypes.

### open-museum-mcp

[cfpramod/open-museum-mcp](https://github.com/cfpramod/open-museum-mcp) · Pramod Prasanth (cfpramod) · first published 2026-04-25 · 16 stars

- **Last updated:** pushed 2026-11-24, release v0.21.0 on 2026-09-10.
- **What it does:** It runs one search across open-access collections and returns one record shape with images and three citation styles. Sources include the Met, Cleveland, the Art Institute of Chicago, SMK, the Walters (a bundled CC0 set of works before 1928), Wellcome, the Getty, Wikimedia Commons and Europeana. Each source has a rights check written in code, and records with unclear rights are dropped. Most sources need no key; Europeana and Harvard need free ones.
- **Claude Code:** the README gives an `mcpServers` entry that runs `npx -y open-museum-mcp` for any MCP client. The same block should work in the project's `.mcp.json` (inference).
- **Fit: high.** Museums with large medieval holdings, such as the Walters and the Getty (recalled), can supply real manuscript pages, initials and church ornament to study before anything is redrawn in pixel art. It is a small project.

### huashu-design

[alchaincyf/huashu-design](https://github.com/alchaincyf/huashu-design) · 花叔, Huashu (alchaincyf) · first published 2026-04-19 · 31k stars

- **Last updated:** pushed 2026-11-23, release v3.5.0 on 2026-11-22.
- **What it does:** It is a design skill for pages, prototypes, decks and animations. From a vague brief it drafts six candidate directions from three sources:
  - two designers' approaches;
  - two award-winning works in the same medium, which it screenshots first;
  - two picks from a library of 92 styles, each with a specimen. The library includes book and print designs.

  It builds the strongest three and keeps a "look ledger" so that projects stop resembling each other. It does not ban warm paper with a serif; it only avoids putting all three directions in one family ([English README](https://github.com/alchaincyf/huashu-design/blob/main/README.en.md)).
- **Claude Code:** `npx skills add alchaincyf/huashu-design`, or clone the repository into `~/.claude/skills/huashu-design`. The skill's own instructions are in Chinese; the README says it handles English tasks.
- **Fit: high for exploration.** Its direction method and print specimens suit a manuscript site. Its output is mockups to borrow from rather than code to merge (inference).

### Stitch skills

[google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) · Google Labs · first published 2026-01-16 · 12.6k stars

- **Last updated:** pushed 2026-11-23, release v1.0 on 2026-05-18.
- **What it does:** These skills drive Google Stitch through its MCP server. They generate screens and variants from text or images, turn existing frontend code into a Stitch design, extract a DESIGN.md from source, and (`taste-design`) write stricter DESIGN.md files.
- **Claude Code:** first set up the Stitch MCP server and its credentials, following Stitch's setup docs. Then run `npx plugins add google-labs-code/stitch-skills --scope project --target claude-code`.
- **Fit: low.** The variants come from Stitch's generator for product screens.

### Mobbin

[mobbin/skills](https://github.com/mobbin/skills) and the [Mobbin MCP](https://mobbin.com/mcp.md) · Mobbin · first published 2026-04-15 · 80 stars

- **Last updated:** the skills were pushed on 2026-11-23. The MCP page shows `last_updated: 2026-10-31`.
- **What it does:** A hosted MCP server searches Mobbin's library of shipped app and website screens, flows and sections (`search_screens`, `search_flows`, `search_sections`, plus tools for collections). The skills use it while designing.
- **Claude Code:** run `claude plugin marketplace add mobbin/skills`, then `claude plugin install mobbin@mobbin`, and sign in from `/mcp`. [Mobbin's docs](https://docs.mobbin.com/mcp/clients/claude-code-cli) prefer the verified Claude connector instead. A Pro, Team or Enterprise plan is required.
- **Fit: low.** The screens are app and SaaS products, which is the look the site is moving away from.

### Jakub Krehel's interface skills

[jakubkrehel/skills](https://github.com/jakubkrehel/skills) · Jakub Krehel · first published 2026-07-10 · new · 12.6k stars

- **Last updated:** pushed 2026-11-19. `variant` was first added on 2026-08-19 and last changed on 2026-11-17.
- **What it does:** It is a set of sixteen skills.
  - [`variant`](https://github.com/jakubkrehel/skills/blob/main/skills/variant/SKILL.md) is run by hand. It builds three versions of one piece of UI that differ on one named axis: structure, density, emphasis, type or voice. It builds them from the project's own tokens and puts them behind a picker in the real page. It never ranks them, and it removes the rejected ones after a pick.
  - `better-interface` reviews a screen and returns one ranked report.
  - `explain-interface` explains how a site or an effect was built, from a URL or a screenshot.
  - `break` and `state-machine` render a component under worst-case data and in each of its states.
- **Claude Code:** `npx skills add jakubkrehel/skills`. The repository also has a Claude Code marketplace file that names the plugin `interfaces`.
- **Fit: high.** The variants stay in the site's tokens and change one thing at a time. That is how to test, for example, the two bordered cards against a contents-page list without losing the look (inference).

### Emil Kowalski's skills

[emilkowalski/skills](https://github.com/emilkowalski/skills) · Emil Kowalski · first published 2026-03-16 · 59k stars

- **Last updated:** pushed 2026-11-15. `prototype`, `learn-taste`, `remove-animations` and `mobile-native` last changed on 2026-11-13.
- **What it does:** These are mostly motion and design-engineering skills.
  - [`prototype`](https://github.com/emilkowalski/skills/blob/main/skills/prototype/SKILL.md) builds several working versions of one piece in an isolated page behind a picker, and integrates only the chosen one.
  - `learn-taste` turns the corrections made in a session into rules, each with its reason, in DESIGN.md.
  - `remove-animations` strips motion such as a fade on every section.
  - `mobile-native` fixes phone-web details.
- **Claude Code:** `npx skills@latest add emilkowalski/skills`.
- **Fit: medium.** `learn-taste` would preserve the owner's corrections. However, `prototype` holds every variant to its own motion bar of eased transform and opacity, which the title screen's no-fade rule does not allow.

### Paper

[paper-design/agent-plugins](https://github.com/paper-design/agent-plugins) · Paper · first published 2026-03-11 · 37 stars

- **Last updated:** pushed 2026-11-12.
- **What it does:** It connects agents to Paper, a design canvas built on HTML and CSS, so they can read and draw on it. The connection goes through Paper Desktop's local MCP server, or through the hosted server at `mcp.paper.design` with a Paper account.
- **Claude Code:** run `/plugin marketplace add paper-design/agent-plugins`, then `/plugin install paper-desktop@paper`. Paper Desktop must be running.
- **Fit: low.** It helps only when variations are laid out on a canvas outside the code, and the title screen is built in code.

### Arche Directory

[arche.directory](https://arche.directory/guides/paper-mcp) · Arche · no public repository

- **Last updated:** its guide gives setup "as of 2026-10-31" (web page, read 2026-11-24; there is no repository to check).
- **What it does:** It is a reference library of about 619 carefully made websites, including personal and studio portfolios. It holds design systems measured from the live pages and about 5,500 page sections, and serves them over MCP and through a plugin with skills for references, motion and a craft check.
- **Claude Code:** run `claude mcp add --transport http arche https://arche.directory/mcp`, then sign in with Google from `/mcp`. For the plugin, run `claude plugin marketplace add https://arche.directory/plugin/marketplace.json && claude plugin install arche@arche-directory`. A free account gets 20 lookups a day; Pro costs $7 a month.
- **Fit: medium.** It is one of the few reference servers that covers personal sites rather than apps.

### `/jury` and `/awwwards`

[juliobsz/skills](https://github.com/juliobsz/skills) · Julio Barbosa (juliobsz) · first published 2026-10-12 · new · 1.4k stars

- **Last updated:** pushed 2026-10-26; `jury` last changed on 2026-10-20.
- **What it does:** `/awwwards` builds a site from one line. `/jury` scores any site, or two side by side, the way an Awwwards jury would:
  - it shoots each page type on desktop, on a throttled phone, with reduced motion and by keyboard;
  - it measures load, layout shift, frame rate and accessibility;
  - a critic that never sees the code scores design, usability, creativity and content, with fixes ranked by the score they would gain.
- **Claude Code:** `/plugin install jury --marketplace juliobsz/skills`. Before Claude Code 2.1.275, run `/plugin marketplace add juliobsz/skills` and then `/plugin install jury@juliobsz`. Alternatively, run `npx skills add juliobsz/skills -g`. It needs Node 22.20+.
- **Fit: medium.** A phone-first scorecard for creative sites suits a personal site. However, each re-score uses a new critic that does not see earlier findings, which is the opposite of the project's critic rules. Its Awwwards yardstick also tends to reward spectacle (inference).

### Are.na MCP

[aredotna/mcp](https://github.com/aredotna/mcp) · Are.na · first published 2026-03-19 · 23 stars

- **Last updated:** pushed 2026-10-22.
- **What it does:** It is Are.na's own MCP server. It has one tool per API endpoint, plus composite tools (`searchAndConnect`, `channelDigest`), so an agent can read boards and add to them.
- **Claude Code:** run `claude mcp add --transport http --scope user arena https://mcp.are.na/mcp`, then sign in from `/mcp`.
- **Fit: medium.** It would make a board of manuscript and pixel-art references readable to the agent, but it needs an Are.na account.

### Refero

[referodesign/refero_skill](https://github.com/referodesign/refero_skill) · Refero · first published 2026-02-05 · 360 stars

- **Last updated:** pushed 2026-10-15; the commit for v1.0.3 is dated 2026-10-12.
- **What it does:** It is a skill that researches before it designs: styles first, then screens and flows, then one direction and craft rules. A read-only MCP covers Refero's library of about 150,000 app screens and 6,000 flows. The skill's bundled guidance works without the MCP ([docs](https://doc.refero.design/skill/overview)).
- **Claude Code:** run `/plugin marketplace add referodesign/refero_skill`, then `/plugin install refero@refero`. Live research needs a paid Refero plan.
- **Fit: low.** The library is made up of product apps.

### Superdesign

[superdesigndev/superdesign-skill](https://github.com/superdesigndev/superdesign-skill) · Superdesign · first published 2026-01-21 · 1.1k stars

- **Last updated:** pushed 2026-08-21.
- **What it does:** It drives the hosted superdesign.dev agent from a coding agent. It searches a library of prompts and styles, extracts a site's design DNA, and generates branchable drafts on an infinite canvas, starting from a replica of the current page.
- **Claude Code:** run `/plugin marketplace add superdesigndev/superdesign-skill` and `/plugin install superdesign@superdesign`. Then run `npm install -g @superdesign/cli@latest` and `superdesign login`.
- **Fit: low.** It needs an account, keeps its own design-system file, and aims its drafts at product UI.

### Smaller and newer exploration projects

| Project | First published / last updated | Stars | What it is | Fit |
|---|---|---|---|---|
| [kwakseongjae/oh-my-design](https://github.com/kwakseongjae/oh-my-design) | 2026-04-13 / 2026-11-24 | 631 | DESIGN.md files for over 500 real products, graded by how well each value is sourced, plus skills written for Chinese, Japanese and Korean screens first. Install with `npx oh-my-design-cli@latest` | low |
| [cyanheads/met-museum-mcp-server](https://github.com/cyanheads/met-museum-mcp-server) | 2026-06-01 / v0.10.1, 2026-11-15 | 5 | Search, records and open-access images from the Met | medium; open-museum-mcp already covers the Met |
| [gabrielciprianoo/design-review-skill](https://github.com/gabrielciprianoo/design-review-skill) | 2026-11-11 / v0.2.0, 2026-11-13 | 0 | Captures a page (a screenshot, a grayscale screenshot and measured styles, with a `--mobile` option). It ranks findings, each tied to a named principle and given a fix, and serves a before/after proposal page. Install with `/plugin install design-review --marketplace gabrielciprianoo/design-review-skill` | medium: its finding-plus-fix format matches the project's critic rules, but it is untried |
| [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) | 2026-03-31 / 2026-10-28 | 129k | DESIGN.md files describing well-known brands' design systems | low |
| [bergside/typeui](https://github.com/bergside/typeui) | 2026-03-03 / 2026-10-22 | 2.3k | An MCP server that serves design systems, prompts and guidance on layout variation; setup is in its docs | low |
| [Leonxlnx/imagegen-skills](https://github.com/Leonxlnx/imagegen-skills) | 2026-10-18 / 2026-10-19 | 95 | Image-generation skills for website comps, app screens, brand boards and image-to-code. Install with `/plugin marketplace add Leonxlnx/imagegen-skills` | low: it needs an image model, and comps are unlikely to hold exact pixel art (inference) |
| [natemoo93/whatiiif-mcp](https://github.com/natemoo93/whatiiif-mcp) | 2026-10-07 / 2026-10-07 | 0 | Finds, reads and cites digitised primary sources published over IIIF. It must be deployed as your own Cloudflare Worker, with a contact address set | medium: the right material, but it must be self-hosted |
| [21st-dev/magic-mcp](https://github.com/21st-dev/magic-mcp) | 2025-02-19 / v0.2.3, 2026-09-09 | 6.7k | Search and generation of React and Tailwind components | low |

## Older but still referenced

| Item | Last change | Why it still comes up |
|---|---|---|
| Anthropic's [`design` plugin](https://github.com/anthropics/knowledge-work-plugins/tree/main/design) (`/critique`) | `design-critique` skill: 2026-03-13. The README was edited on 2026-09-21, for the install command only | Structured critique, written for Cowork. It also works in Claude Code with `claude plugin install design@knowledge-work-plugins` |
| Anthropic's [`playground` plugin](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/playground) | 2026-02-20 | Single-file HTML explorers with controls, a live preview and a copyable prompt; it includes a design template |
| [0xdesign/design-plugin](https://github.com/0xdesign/design-plugin) (`design-lab`) | skill content: January 2026; a marketplace entry was added on 2026-09-17 | An interview, five variants, comments in the browser and a synthesis. Its README lists React and Vue frameworks |
| [OneRedOak/claude-code-workflows](https://github.com/OneRedOak/claude-code-workflows) design review | 2025-08-19 | The Playwright-MCP design-review agent that later skills cite |
| [Dammyjay93/interface-design](https://github.com/Dammyjay93/interface-design) | 2026-06-20 | Aimed at dashboards and SaaS |
| [YonasValentin/design-inspiration-mcp-server](https://github.com/YonasValentin/design-inspiration-mcp-server) | 2026-03-01 | Searches Dribbble, Behance and Mobbin through a Google-search API |
| [pdcolandrea/mobbin-mcp](https://github.com/pdcolandrea/mobbin-mcp) | archived; last push 2026-05-15 | Unofficial; Mobbin's own server replaces it |
| [superdesigndev/superdesign](https://github.com/superdesigndev/superdesign) (VS Code extension) | 2026-06-29 | The skill's README calls it the legacy project |
| [AntonioSpagnol/UI-Deslopify-Skill](https://github.com/AntonioSpagnol/UI-Deslopify-Skill) | 2026-05-22 | A Cursor skill that replaces slop with 21st.dev components |
| [code4history/IIIF_MCP](https://github.com/code4history/IIIF_MCP), [mikeapp/mcp-iiif-images](https://github.com/mikeapp/mcp-iiif-images) | July 2025 | IIIF image and manifest access for manuscript scans |

## Not usable from Claude Code, or not checked beyond a search

- **Cursor Design Mode** is Cursor's own in-browser editor, where you point, draw and talk. Secondary coverage dates it to Cursor 3.0 (2026-04-02) and 3.7 (2026-06-05) (community, search summary: [digitalapplied](https://www.digitalapplied.com/blog/cursor-3-7-design-mode-voice-multi-select-june-2026)). Cursor's changelog was not read.
- **OpenAI's [Product Design plugin](https://github.com/openai/plugins/tree/main/plugins/product-design)** is for Codex only. Its `ideate` skill makes three visual directions by image generation and `audit` critiques a flow from screenshots. Last changed 2026-08-26.
- **Variant (variant.com)** has no MCP server or skills, according to reviews (community, search summary: [uxmagic](https://uxmagic.ai/blog/variant-ai-review)).
- **Figma's MCP server** gained write access to the canvas in March 2026, according to secondary sources. Release aggregators list further changes in October and November ([traceary](https://traceary.com/figma)), but Figma's own notes were not read. It would matter only for work done in Figma.
- **Landing Gallery MCP** ([page](https://www.landing.gallery/mcp): `claude mcp add --transport http landing-gallery https://www.landing.gallery/api/mcp`, no account) and **Inspo MCP** ([page](https://inspomcp.dev/): `npx -y inspo-mcp install`): neither page shows a date, and both lean towards SaaS landing pages.
- **[pen.dev](https://www.pen.dev)** (formerly Pencil), **MagicPath**, **Magic Patterns** and **Penpot** are canvas tools with MCP servers. They were not checked beyond search results and pen.dev's home page, which shows no dates. Penpot's official MCP repository is archived (GitHub API).
- **Cursor rules directory:** the page returned HTTP 429. A site search found no design-specific anti-slop rule set other than a plugin named Mowgli. The main skills above ship their own Cursor plugins.
- **Aseprite MCP servers for pixel art** (for example C0wRat/aseprite-mcp and with-pebbly/aseprite-ai-artist) draw sprites, which is outside this brief. Not checked.

## Top five to try

Before any of them, draft a DESIGN.md that records the manuscript system and the reasons for it. Impeccable's `document` or ui-skills' `create-design-md` can write the first draft.

1. **Impeccable** finds and fixes the tells on the phone title. Run its detector against the dev server's `/phone-title` bench (`src/app/phone-title/page.tsx`), waive the deliberate `cream-palette` finding, then run `/impeccable critique` and `distill` or `layout` on that one surface. Last updated 2026-11-24 (skill 4.10.0 on 2026-11-18).
2. **Jakub Krehel's `variant`** makes three versions of the "ways in" block inside the real page, in the site's own tokens, changing one axis at a time, structure first and then density. Last updated 2026-11-19 (the skill on 2026-11-17).
3. **open-museum-mcp** gathers public-domain manuscript pages, initials and contents pages, with citations, to study before anything is redrawn in pixel art. Last updated 2026-11-24 (v0.21.0 on 2026-09-10).
4. **huashu-design** produces three whole-page directions for the phone title, chosen from six candidates and screenshotted references, as mockups to borrow from. Last updated 2026-11-23 (v3.5.0 on 2026-11-22).
5. **antislop** keeps the rework from picking up new tells. Run it in "After" mode with the mobile-layout skill as a style-neutral audit, steered by DESIGN.md. Last updated 2026-11-21 (v3.2.32 on 2026-11-20).

Runners-up:

- **Unslop**, if a proposed direction is wanted as well as fixes.
- **`/jury`**, for a phone scorecard against named reference sites.
- **Arche** or **Are.na**, for references of personal sites or a board the owner keeps.
- **DennisKo/design-deslop**, whose five passes name these tells most directly but which no one else has used yet.

## What remains unverified

| Topic | State of the evidence |
|---|---|
| Fit ratings | Inference from each tool's docs and from reading the phone title's CSS. Nothing was installed or run. Whether Impeccable's `cream-palette` rule fires on `#f0e8d2` was not tested |
| Dates and counts | Read on 2026-11-24. Stars change daily. Pushes and releases show that a repository is active, not that the skill itself changed; folder-level commit dates are given where that mattered |
| Pages without dates | Landing Gallery, Inspo and pen.dev show none. Arche's date comes from one guide page |
| Paid tiers | UIZZE's MCP pricing was not found. Mobbin needs Pro or higher, Refero's live research is paid, and Arche Pro costs $7 a month |
| Claims from secondary sources only | Cursor Design Mode's dates, Figma's MCP changes in October and November, and Variant having no MCP |
| Authors | Taken from the README, or else from the owner's public GitHub profile name |
| Licences | Not reviewed, except as noted: Impeccable Apache 2.0, Hallmark MIT, Unslop CC BY 4.0, huashu-design MIT since 2026-05-14 |
| Install commands | Copied from each project's docs and not run. Some depend on the Claude Code version: `/plugin install … --marketplace` needs Claude Code 2.1.275 or later according to juliobsz's README |

## Sources

All GitHub dates were read with `gh api` on 2026-11-24.

**Cleanup**

- Impeccable: [README](https://github.com/pbakaus/impeccable), [guidance for new work](https://github.com/pbakaus/impeccable/blob/main/skill/reference/new-work.md), [rule registry](https://github.com/pbakaus/impeccable/blob/main/crates/foundation/src/registry.rs), [text rules](https://github.com/pbakaus/impeccable/blob/main/crates/core/src/checks/text_rules.rs)
- Taste Skill: [taste-skill](https://github.com/Leonxlnx/taste-skill), [taste-skill-classics](https://github.com/Leonxlnx/taste-skill-classics)
- UI UX Pro Max: [ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
- antislop: [anti-slop](https://github.com/miqdadbadjuber/anti-slop), [GUIDE.md](https://github.com/miqdadbadjuber/anti-slop/blob/main/GUIDE.md)
- ui-skills: [ui-skills](https://github.com/ibelick/ui-skills), [MCP docs](https://www.ui-skills.com/mcp/docs), [Claude Code page](https://www.ui-skills.com/agents/claude-code)
- DESIGN.md: [design.md](https://github.com/google-labs-code/design.md)
- Unslop: [unslop](https://github.com/heydamir/unslop), [SKILL.md](https://github.com/heydamir/unslop/blob/main/skills/unslop/SKILL.md)
- Hallmark: [hallmark](https://github.com/Nutlope/hallmark), [SKILL.md](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/SKILL.md), [direction.md](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/references/direction.md), [sloplint.mjs](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/scripts/sloplint.mjs)
- Vercel: [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines), [web-design-guidelines skill](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md)
- UIZZE: [uizze/uizze](https://github.com/uizze/uizze), [awesome-copilot copy](https://github.com/github/awesome-copilot/blob/main/skills/anti-ui-slop/SKILL.md), [awesome-copilot listing](https://awesome-copilot.github.com/skill/anti-ui-slop/)
- Smaller projects: as linked in the table, plus [samber's SKILL.md](https://github.com/samber/cc-skills/blob/main/skills/frontend-design-deslop/SKILL.md)

**Inspiration and exploration**

- gstack: [gstack](https://github.com/garrytan/gstack), [design-shotgun SKILL.md](https://github.com/garrytan/gstack/blob/main/design-shotgun/SKILL.md), [hosts.md](https://github.com/garrytan/gstack/blob/main/docs/hosts.md)
- [Awwwards-mcp](https://github.com/INSANE0777/Awwwards-mcp)
- [OpenDesign](https://github.com/nexu-io/open-design)
- [open-museum-mcp](https://github.com/cfpramod/open-museum-mcp)
- huashu-design: [huashu-design](https://github.com/alchaincyf/huashu-design), [English README](https://github.com/alchaincyf/huashu-design/blob/main/README.en.md)
- [stitch-skills](https://github.com/google-labs-code/stitch-skills)
- Mobbin: [mobbin/skills](https://github.com/mobbin/skills), [MCP page](https://mobbin.com/mcp.md), [Claude Code setup](https://docs.mobbin.com/mcp/clients/claude-code-cli)
- Jakub Krehel: [jakubkrehel/skills](https://github.com/jakubkrehel/skills), [variant SKILL.md](https://github.com/jakubkrehel/skills/blob/main/skills/variant/SKILL.md)
- Emil Kowalski: [emilkowalski/skills](https://github.com/emilkowalski/skills), [prototype SKILL.md](https://github.com/emilkowalski/skills/blob/main/skills/prototype/SKILL.md)
- [Paper agent plugins](https://github.com/paper-design/agent-plugins)
- [Arche Directory guide](https://arche.directory/guides/paper-mcp)
- [juliobsz/skills](https://github.com/juliobsz/skills)
- [Are.na MCP](https://github.com/aredotna/mcp)
- Refero: [refero_skill](https://github.com/referodesign/refero_skill), [docs](https://doc.refero.design/skill/overview)
- [superdesign-skill](https://github.com/superdesigndev/superdesign-skill)
- Smaller projects: as linked in the table

**Older, not usable from Claude Code, or not checked:** as linked in those sections, plus [openai/plugins product-design](https://github.com/openai/plugins/tree/main/plugins/product-design) and [penpot/penpot-mcp](https://github.com/penpot/penpot-mcp).

**Used only to find names (community):** [skills.sh leaderboard](https://skills.sh/), [ui-skills.com](https://www.ui-skills.com/), [alyn.dev anti-slop ranking, November 2026](https://alyn.dev/best-claude-skills/anti-slop), [superdesign.dev review, 2026-07-02](https://superdesign.dev/blog/design-skills-reviewed) (written by a competitor), [zhuyansen/awesome-claude-design-skills](https://github.com/zhuyansen/awesome-claude-design-skills).

**This repository, read for the fit ratings:** `src/components/title/phone/PhoneTitle.module.css` (colour tokens, centring, the bordered lead cards), `src/components/title/phone/copy.ts` (the tagline and the three ways in), `src/components/title/Title.tsx` (a phone never mounts the world), `src/app/phone-title/page.tsx` (the phone title's bench page).
