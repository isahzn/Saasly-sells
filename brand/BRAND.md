# Sally Sells — Brand Reference

Salvaged from the motion package. Motion references, audio, and style-bible material were discarded; this file is the brand source of truth.

## Product

**Sally Sells** — an AI co-pilot for cold calling.

## Logo

- **Mark:** rounded-square app tile, white tile, black phone handset, electric-green check mark.
- **Files:** `brand/logo-original.png` (1254×1254 master), `brand/logo-traced-paths.json` (approximate vector paths, same coordinate space; retrace before production use).
- **Discrepancy:** the package README described a black tile with a white handset. The actual master is a white tile with a black handset. Use the asset, not the README.
- **Clear space:** keep at least the width of the handset's earpiece clear on all sides. Do not stretch, recolor the check, or add effects to the tile.

## Palette

| Role | Value | Use |
| --- | --- | --- |
| Black | `#000000` | Primary text, dark surfaces, handset |
| White | `#FFFFFF` | Primary surface, light text |
| Off-white | `#F4F4F2` | Optional soft light surface |
| Electric green | `#5FF90B` | Accent, check mark, key moments only |

- Green is an accent, not a background. Keep it rare and loud — roughly 15% of any composition or less.
- **Speaker colours (approved 2026-12-02, user request).** The call transcript is a chat, and the two sides are told apart by colour, not labels alone: the user's own lines are **blue `#0A6CDF` with white text**, right-aligned; the other person's lines are a **green tint** — `#E6FBD6` with black text in light mode, `#182A0F` with off-white text in dark — left-aligned. Blue is the only secondary colour permitted, and only as a message-bubble fill with white text. No other secondary accent exists; do not introduce one without approval.
- The prototype app ships **light and dark** with equal weight (2026-12-02): page `#FFFFFF` / `#0A0A0A`, ink `#0A0A0A` / `#F4F4F2`, muted `#6B6B6B` / `#8C8C8C`, hairline `#E2E2DE` / `#242424`. Electric green is a fill behind black type, a 2px marker, or a 5px live dot — never small green text on a light surface, where it fails contrast.
- **Radii:** chrome stays tight (6px controls, 10px primary button, 12px cue tabs). Message bubbles are the deliberate exception at 18px with a 6px tail on the sender's side — they are read as messages, not as panels.

## Typography

**v1:** Geist Sans for UI, transcript, and cue text; Geist Mono for labels, timer, and timestamps. Both are free via Google Fonts / `next/font`. Decided 2026-12-01 for the prototype; swap only as a deliberate brand change.

## Voice

Defined in `docs/SPEC.md` §8: plain, first person, no exclamation marks, no "supercharge", no "AI-powered". Product copy is direct; marketing copy inherits it.
