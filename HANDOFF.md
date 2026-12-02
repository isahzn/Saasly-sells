# Handoff: Sally Sells — v2 plan, docs sync, and pre-build

## Table of Contents

- [Session Metadata](#session-metadata)
- [Current State Summary](#current-state-summary)
- [Codebase Understanding](#codebase-understanding)
  - [Architecture Overview](#architecture-overview)
  - [Critical Files](#critical-files)
  - [Key Patterns Discovered](#key-patterns-discovered)
- [Work Completed](#work-completed)
  - [Tasks Finished](#tasks-finished)
  - [Files Modified](#files-modified)
  - [Decisions Made](#decisions-made)
- [Pending Work](#pending-work)
  - [Immediate Next Steps](#immediate-next-steps)
  - [Blockers/Open Questions](#blockersopen-questions)
  - [Deferred Items](#deferred-items)
- [Context for Resuming Agent](#context-for-resuming-agent)
  - [Important Context](#important-context)
  - [Assumptions Made](#assumptions-made)
  - [Potential Gotchas](#potential-gotchas)
- [Environment State](#environment-state)
- [Related Resources](#related-resources)

---

## Session Metadata

- Created: 2026-11-29
- Last updated: 2026-12-02
- Project: `C:/Users/Dell/OneDrive/Pictures/Desktop/Sally sells`
- Branch: `main` at `eb89526`, tracking `origin/main` on `https://github.com/isahzn/Sally-sells.git` (pushed 2026-12-02)

## Current State Summary

Sally Sells is pre-build. The v2 product-first plan is canonical: `SallySells_30Day_Plan.html` (open it in a browser), mirrored in `docs/PLAN.md`. It replaces the earlier recordable-cockpit-first definition of v1. The first milestone is the Days 1–5 audio-capture proof: both sides of a real phone call reach the laptop, with usable levels, a transcript, and a clear answer on speaker separation. The cockpit in `docs/SPEC.md` is now a downstream shell and must not be built before the audio go/no-go.

No app code exists. An unrequested Next.js scaffold was created and then removed on 2026-12-02; do not scaffold or add app code without an explicit user request. The folder is a git repository on `main`; the docs are committed (`eb89526`) and pushed to the GitHub repo, which the user deleted and recreated empty before this push. The landing page + waitlist follow the prototype and first tester cohort, then marketing. `docs/MARKETING.md` is a later-phase acquisition plan, not the first 30 days.

## Codebase Understanding

### Architecture Overview

There is no application code. The planned app remains browser-first Next.js App Router + TypeScript + Tailwind, but the v2 plan gates it on audio feasibility. The first build — only after approval — is a small audio-capture test page, not the cockpit: default input, device and channel display, live level meters, browser speech recognition, local recording, and a go/no-go report.

The intended product path is phone connected to the laptop by USB or Bluetooth, browser capture, live transcription, speaker labels, and one context-aware suggestion with measured latency. The ASR/LLM provider and keys are not chosen. No accounts, billing, CRM, database, or landing page are in the prototype.

### Critical Files

| File | Purpose | Relevance |
|------|---------|-----------|
| `AGENTS.md` | Canonical project instructions for Freebuff | Scope, stack, change protocol, always-rewrite-the-handoff rule |
| `CLAUDE.md` | Claude Code entry point | Imports `AGENTS.md`; now carries the explicit handoff rule and the repo URL |
| `HANDOFF.md` | This document | Resume point; rewrite whenever work changes or is planned |
| `SallySells_30Day_Plan.html` | Canonical v2 proof plan | Product-first 30 days, proof ladder, consent gate, video engine, scoreboard |
| `docs/PLAN.md` | Markdown mirror of the HTML plan | Working text version; if it disagrees with the HTML, the HTML wins |
| `docs/PLAYBOOK.md` | Execution checklist | 30-day audio → AI loop → stability → testers → 10 users sequence |
| `docs/SPEC.md` | Cockpit spec | Downstream reference, not the first build; do not build before the audio go/no-go |
| `docs/MARKETING.md` | Acquisition plan | Later phase, after prototype and first testers |
| `docs/PRODUCT_BRIEF.md` | Product concept and technical direction | Background; v2 plan overrides its sequence |
| `docs/v1-mockup.html` | Rejected cockpit mock | Do not use as a design reference |
| `brand/BRAND.md` | Brand source of truth | Logo, palette, type, accent rules |
| `brand/logo-original.png` | Logo master, 1254×1254 | Only real brand asset |
| `brand/logo-traced-paths.json` | Approximate vector paths | Reference only; retrace before production |
| `agents-meet.md` | Agent noticeboard | Shared protocol, current state, and thread for every agent; update it after changes |
| `.gitignore` | Ignore rules | `tmp/`, `node_modules/`, env files |
| `~/.buffy/MEMORY.md` | Cross-chat memory index | Preferences and durable decisions |
| `~/.buffy/projects/sally-sells.md` | Project memory | v2 state, open work, and the no-unrequested-scaffold lesson |

### Key Patterns Discovered

- **The HTML is the source of truth.** `SallySells_30Day_Plan.html` is canonical. `docs/PLAN.md` mirrors it; update the mirror when the HTML changes.
- **No scaffold without an explicit request.** The user stopped an unrequested Next.js build on 2026-12-02. Ask before creating app code, dependencies, or config.
- **Change propagation.** Whenever a change is made or planned, rewrite `HANDOFF.md` and update every affected doc in the same pass.
- **Product-first.** Audio capture and the AI loop come before the cockpit, landing page, content, or polish.
- **Docs-first, not docs sprawl.** Deep detail belongs in `docs/`; `AGENTS.md` stays short.
- **Brand restraint.** Black and white carry; electric green `#5FF90B` is an accent only. The logo is the only real asset.
- **No invented proof.** No fake testimonials, logos, metrics, screenshots, or customer stories.
- **Consent is a hard gate.** Audible yes before recording; separate written release before publishing.

## Work Completed

### Tasks Finished

- [x] Salvaged the brand assets from the rejected motion package into `brand/`; archived the rest under `tmp/`.
- [x] Set up cross-chat memory: `~/.AGENTS.md`, `~/.buffy/MEMORY.md`, the project memory file, and dated session logs.
- [x] Created `AGENTS.md` and a short `CLAUDE.md`.
- [x] Wrote the original build playbook and waitlist-stage marketing plan.
- [x] Wrote `docs/SPEC.md` for the recordable cockpit and rejected the first `docs/v1-mockup.html`.
- [x] Wrote the v2 proof plan as `SallySells_30Day_Plan.html`: adapted FeedbackPanda playbook, proof ladder, consent gate, technical prototype gate, video engine, 30-day calendar, scoreboard.
- [x] Created `docs/PLAN.md` as the Markdown mirror of the v2 HTML plan.
- [x] Synced `AGENTS.md`, `docs/PLAYBOOK.md`, `docs/SPEC.md`, and `docs/MARKETING.md` to the v2 direction and fixed dead `plan.html` references.
- [x] Removed an unrequested Next.js scaffold, its dependencies, config, package files, and generated assets; restored `.gitignore`.
- [x] Initialized a local git repository on `main` and connected `origin` to the empty GitHub repo. No commit or push yet.
- [x] Rewrote this handoff to the v2 state.
- [x] Added the standing rule: always rewrite the handoff when changes are made or planned.

### Files Modified

| File | Changes | Rationale |
|------|---------|-----------|
| `SallySells_30Day_Plan.html` | Created, revised to v2 on 2026-12-02 | Canonical product-first plan |
| `docs/PLAN.md` | Created | Markdown mirror of the HTML for agents and search |
| `AGENTS.md` | Rewritten for v2; handoff rule added | Canonical project instructions |
| `CLAUDE.md` | Handoff rule added | Claude Code entry point |
| `docs/PLAYBOOK.md` | Rewritten | 30-day execution checklist for v2 |
| `docs/SPEC.md` | Marked downstream; dead references fixed | Cockpit is no longer the first build |
| `docs/MARKETING.md` | Marked later-phase; buyer hypothesis updated | Acquisition starts after the prototype |
| `HANDOFF.md` | Rewritten | Current resume point |
| `brand/BRAND.md` | Created earlier | Brand source of truth |
| `docs/PRODUCT_BRIEF.md` | Existing | Product concept and technical background |
| `docs/v1-mockup.html` | Rejected earlier | Do not use |
| `.gitignore` | Restored after scaffold cleanup | Keep `tmp/`, dependencies, env files out of git |
| `~/.AGENTS.md` | Created earlier | Global memory protocol |
| `~/.buffy/MEMORY.md` | Updated | Durable preferences and decisions |
| `~/.buffy/projects/sally-sells.md` | Updated | Project state and lessons |
| `~/.buffy/sessions/2026-12.md` | Updated | Dated session history |

### Decisions Made

| Decision | Options Considered | Rationale |
|----------|-------------------|-----------|
| v2 HTML plan is canonical | Keep cockpit-first v1; landing page first | The HTML is the plan the user identified as actual; audio is the hard gate |
| Audio-capture proof first | Build the cockpit; human-in-the-loop workaround | The product is worthless if both sides of a call cannot be captured and labelled |
| Phone-to-laptop path A first | Phone-only VoIP; speakerphone only | Test the riskiest path before committing to an architecture |
| AI suggestions required for the core loop | Deterministic cues only; no suggestions | The core value is context-aware help in the moment; manual fallback is for tests only |
| Buyer: consultants and small agencies | Broad solo founders/SMB; enterprise sales | Narrower hypothesis in the v2 plan; validate with real calls |
| Pricing hypothesis: $15/month Starter | $19/month; credits; free beta | Based on an estimated $8/month cost per user; unvalidated |
| No scaffold without explicit approval | Build immediately; assume a prototype request is approval | The user stopped an unrequested scaffold; avoid wasted work |
| `docs/SPEC.md` is downstream | Delete or rewrite it now | It still describes the cockpit shell; useful after the audio gate |
| Keep the stack | New dependencies or infrastructure | Next.js + TypeScript + Tailwind is sufficient once building is approved |
| No invented proof | Fake testimonials, logos, metrics, screenshots | Only the logo is real |
| Consent gate | Assume implied permission | Recording and publishing are separate permissions |
| Landing page after the prototype | Landing page first | The page needs something real to describe |
| Publish the docs to the GitHub repo | Keep the project local | The user asked to connect and push; the new repo was empty, so this publishes the plan and handoff |
| No AI attribution in commits | "Generated with Codebuff" footer, Co-Authored-By trailers | The user asked for no credit lines on commits |
| Hand-written role briefs over `claude-code-templates` | The 17-agent `npx` install | That CLI writes `.claude/agents/`, which Freebuff never loads; role files here are project-specific and versioned |

## Pending Work

### Immediate Next Steps

1. Wait for explicit approval before creating any app code, dependency, or config.
2. Decide the audio test setup: which phone, laptop, call app, and connection (USB or Bluetooth) to test first.
3. When approved, build only the audio-capture test: input/channel display, level meters, live transcript, local recording, go/no-go report.
4. Run a consented test call; record both sides, channel layout, transcript quality, echo, dropouts, and latency notes.
5. Write the go/no-go and the supported device/OS limitations before adding features.
6. If audio passes, choose the ASR/LLM provider and keys (server-side, env vars), then build the core loop.
7. Then stability, 20 scenarios, five testers, and the path to 10 early users.
8. Only after that: landing page + waitlist, then marketing.

### Blockers/Open Questions

- [ ] **Explicit approval to build the audio test.** No app code until the user asks.
- [ ] Which frontend the cloud agent builds (audio-capture UI vs landing page + waitlist) and whether it is cleared to start. The open questions are logged in `agents-meet.md`.
- [ ] Which phone, laptop, call app, and connection to test first. Needs a real device test.
- [ ] Can the laptop receive both sides on separate channels, or only a mixed mic signal?
- [ ] Which ASR and LLM providers to use; expected latency and monthly cost; where keys live.
- [ ] Is the buyer hypothesis (consultants/small agencies, especially SaaS builders/vibe coders) right?
- [ ] What is the consent script and written-release template for testers and real calls?
- [ ] Visual direction for the cockpit after the audio gate: the old mock is rejected; no replacement yet.
- [ ] Wordmark styling and domain, needed for the later landing page.
- [ ] Waitlist provider and subscriber offer, needed for the later page.
- [x] Pushed the docs to the recreated GitHub repo: `main` tracks `origin/main` at `eb89526`.

### Deferred Items

- Pricing, billing, accounts, auth, teams, and dashboards.
- CRM, telephony, calendar sync, and dialer integrations.
- Landing page, waitlist, and paid acquisition.
- Marketing engine, video production, and content cadence.
- Motion-graphics experiments; the old package is rejected and stays in `tmp/`.
- Mobile layout and native apps.
- Any LLM/API integration before the audio go/no-go.

## Context for Resuming Agent

### Important Context

- The v2 HTML plan is canonical. Do not treat `docs/SPEC.md` as the first build.
- No app code exists. Do not scaffold without an explicit request from the user.
- The first milestone is an audio-capture proof, not a polished cockpit.
- The buyer hypothesis is consultants and small agencies, especially SaaS builders and vibe coders.
- The $15/month price and $8/month cost are hypotheses, not published facts.
- Consent is a hard gate: audible yes to record, separate written release to publish.
- The only real brand asset is the logo. Do not invent proof.
- `docs/v1-mockup.html` was rejected; do not use it as a design reference.
- The motion package in `tmp/` is rejected; do not use it as a design reference.
- The project path contains spaces; quote paths in shell commands.
- The folder is a git repository on `main`, tracking `origin/main`; the docs are published at `eb89526`. Do not push unrelated work without asking.
- Commit messages carry no AI attribution: no "Generated with Codebuff" footer and no Co-Authored-By trailer.
- Always rewrite this handoff when a change is made or planned.

### Assumptions Made

- The user can test with a real phone, laptop, and call app.
- Phone-to-laptop audio over USB or Bluetooth is the first viable path.
- A browser-first prototype is sufficient before any native or VoIP build.
- The ASR/LLM provider can be chosen after the audio path is proven.
- The prototype is single-user and local; no accounts or cloud sync are needed yet.
- The user wants a working product, but not unrequested code; explicit approval gates the build.

### Potential Gotchas

- `plan.html` does not exist. The file is `SallySells_30Day_Plan.html`.
- `docs/PLAN.md` is a mirror, not the source of truth. Update it when the HTML changes.
- `docs/SPEC.md` still describes the old deterministic cockpit; it is downstream and must not drive the first build.
- Browser speech recognition is Chrome/Edge only and may send audio to the browser vendor.
- A browser cannot capture a carrier phone call directly; phone audio must be routed into the laptop.
- Speaker separation is unproven. Test channels and diarization before claiming labels work.
- The 30-day target is aggressive; the go/no-go and kill criteria matter more than the calendar.
- The GitHub repo is public unless the user says otherwise; it now contains the plan and handoff.
- `tmp/` is gitignored and contains a 13 MB rejected package.

## Environment State

### Tools/Services Used

- Freebuff CLI: 0.2.38
- Node.js: v24.14.1
- npm: 11.11.0
- uv: 0.12.7
- Python: 3.13.14
- Chrome: installed
- Git: 2.54.0.windows.1, identity configured
- No application dependencies installed
- No API keys or env vars configured

### Active Processes

- None. No dev server, watcher, database, or background worker is running.
- Local git repo on `main` at `eb89526`, tracking `origin/main`; working tree clean.

### Environment Variables

- None configured yet.
- Future ASR/LLM key names are TBD; keep values server-side and out of git.

## Related Resources

- `SallySells_30Day_Plan.html` — canonical v2 proof plan.
- `docs/PLAN.md` — Markdown mirror.
- `docs/PLAYBOOK.md` — 30-day execution checklist.
- `docs/SPEC.md` — downstream cockpit spec.
- `docs/MARKETING.md` — later-phase acquisition plan.
- `docs/PRODUCT_BRIEF.md` — product concept and technical background.
- `brand/BRAND.md` — brand source of truth.
- `docs/v1-mockup.html` — rejected cockpit draft.
- `~/.buffy/MEMORY.md` — cross-chat memory.
- `~/.buffy/projects/sally-sells.md` — project memory.
- Freebuff Website Builder: https://freebuff.com/website-builder (for the later landing page)
- GitHub repo: https://github.com/isahzn/Sally-sells.git (`origin`, connected; remote empty)
