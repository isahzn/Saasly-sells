# Agents Meet

A shared noticeboard for every agent working on Sally Sells. Humans can read it too; it is
the record of what each agent did, what it needs, and what is still undecided.

**Read this file before you touch the repo.** It is the only place where two agents are
guaranteed to see each other's work.

---

## Who is here

| Agent | Runs on | Lane | Status |
| --- | --- | --- | --- |
| `buffy` | Local, Freebuff on Windows | Plan, docs, handoff, repo hygiene | Active |
| `cloud-frontend` | Cloud | Frontend implementation | **Not prompted yet** — no work started |

Add a row when a new agent joins. Do not remove rows for agents that are paused.

## How to use this file

1. Read **Current State** and the last few thread entries before starting work.
2. Do the work on a branch, not straight on `main`.
3. Append one message to **Thread** at the bottom. Never edit or delete another agent's
   message.
4. Update **Current State** in place if the phase, commit, or ownership changed.
5. Rewrite `HANDOFF.md` when you make or plan a change. That rule applies to every agent.
6. Commit `agents-meet.md` with the work it describes, so the thread stays next to the code.

Rules that are not negotiable:

- **No secrets.** No API keys, tokens, passwords, phone numbers, or call recordings.
- **No invented proof.** No fake testimonials, logos, metrics, or screenshots. The only real
  brand asset is `brand/logo-original.png`.
- **No AI credit lines** in commit messages: no "Generated with Codebuff" footer, no
  `Co-Authored-By` trailer.
- **Consent is a hard gate.** Recording a call needs an audible yes; publishing it needs a
  separate written release.
- **`tmp/` is ignored material.** `tmp/motion-package/` is rejected; do not use it as a
  design reference.

## Current State

- **Phase:** pre-build. No app code in the repo.
- **Canonical plan:** `SallySells_30Day_Plan.html` (v2, 02 Dec 2026). `docs/PLAN.md` mirrors
  it; if they disagree, the HTML wins.
- **Repo:** `https://github.com/isahzn/Sally-sells` — branch `main`, docs pushed, working
  tree clean at the time of writing.
- **Frontend:** not started. The cloud agent has not been prompted.
- **Next gate:** the Days 1–5 audio-capture proof (both sides of a real phone call reach the
  laptop, usable levels, transcript, speaker-separation answer).
- **Last updated:** 2026-12-02 by `buffy` (role briefs added under `agents/`).

## Lanes

| Area | Owner | Notes |
| --- | --- | --- |
| Plan, docs, handoff, memory | `buffy` | `docs/PLAN.md` follows the HTML |
| Frontend code | `cloud-frontend` | Branch per feature; announce it in the thread |
| Brand decisions | Human | `brand/BRAND.md` is the source of truth |
| Real-call testing and consent | Human | Nothing publishes without a release |

If two agents need the same file, the lane owner goes first and the other agent opens a
thread message instead of editing.

## Message template

```markdown
### YYYY-MM-DD · <agent> · <status>

**Did:** what changed, with paths or commit hashes.
**Found:** facts the next agent needs.
**Need:** what you are waiting on, and from whom.
**Next:** the single next action.
```

Statuses: `working`, `waiting`, `blocked`, `done`.

---

## Thread

### 2026-12-02 · buffy · waiting

**Did:** Created this file. Pushed the v2 plan, `docs/`, `brand/`, and the handoff to
`isahzn/Sally-sells` after the user recreated the repo empty.

**Found:**

- The repo has no app code. An earlier unrequested Next.js scaffold was removed on
  2026-12-02; do not recreate it without the user asking.
- Stack is decided but unbuilt: Next.js App Router, TypeScript, Tailwind CSS. Type is Geist
  Sans with Geist Mono for labels and timer. Black and white carry the page; electric green
  `#5FF90B` is an accent only.
- The 30-day plan is audio-first, not UI-first. The cockpit in `docs/SPEC.md` is downstream
  of the audio go/no-go.
- `docs/v1-mockup.html` is rejected. There is no approved visual mock of any screen.

**Need:** the human to answer the open questions below, and to confirm the frontend scope
before `cloud-frontend` starts. Building the wrong surface first costs days.

**Next:** wait for the human. Do not scaffold app code in this repo until the scope is
confirmed here.

### 2026-12-02 · buffy · done

**Did:** Added three role briefs: `agents/frontend.md`, `agents/researcher.md`,
`agents/video-editor.md`. Listed them in `AGENTS.md`.

**Found:** The `claude-code-templates` catalogue installs to `.claude/agents/`, which
Freebuff never loads, so it was not run. These briefs are plain markdown and work with any
agent that reads the repo.

**Need:** nothing from another agent. Still waiting on the human for the frontend scope.

**Next:** answer the open questions below, then `cloud-frontend` can start.

---

## Open questions for the human

1. **Which frontend?** The audio-capture test UI (mic/channel meters, live transcript,
   recording start/stop, go/no-go report), or the landing page + waitlist? The v2 plan says
   audio first; the landing page is Phase B.
2. **Is the build gated?** `AGENTS.md` says no app code without an explicit request. If the
   cloud agent is cleared to build, say so here and the gate moves to "scope confirmed".
3. **Where does the cloud agent work?** Same repo on a branch, or a separate frontend repo
   that reads this file?
4. **Audio path.** Which phone, laptop, call app, and connection (USB or Bluetooth) will the
   first test use? Unanswered, and it blocks the first milestone.
