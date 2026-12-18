# Admin moderation progress strip

On a review-request detail page, the **Moderation** card is a single two-band card. Its `#fbf9f4` top band holds the heading, Europe/Berlin header dates, the horizontal progress strip (`aria-label="Fortschritt"`), the conditional `E-Mail fehlt` sub-branch, and the next-step instruction line. A `1px` `#e7d9c3` divider separates it from the white bottom band with E-Mail (`Bestätigt (Link geklickt)` in `#195d3a`), `Veröffentlichung geplant`, and the existing moderation action buttons. There is no separate `Verlauf` card, no top-right status pill, and no standalone gray issue note.

## Sub-features

- `moderation-submitted-plain` SUBMITTED with no report: 4 blocks (`Eingereicht` active in Sand with `AKTUELL`, steps 2–4 upcoming), no sub-branch, instruction `Wartet auf Klick des Nutzers — Kein Klick? Neuen Link erzeugen und per Hand schicken`.
- `moderation-submitted-open-email` open missing-email report: amber `E-Mail fehlt · gemeldet am …` cardlet under step 1 with `Du bist dran: Neuen Link erzeugen und per Hand an den Nutzer schicken` and the `✓ Als erledigt markieren` button directly below; no separate instruction line.
- `moderation-submitted-resolved-email` resolved report while still SUBMITTED: sand pill `✓ Nachgefasst · von … am …` (drops `von …` when `resolvedBy` is null) and waiting instruction `Wartet auf Klick des Nutzers — Nachgefasst; Link wurde per Hand geschickt`.
- `moderation-later-email-history` past SUBMITTED with a resolved report: collapsed `<details>` sand pill `✓ E-Mail fehlt · erledigt` with a rotating chevron; expands to `Gemeldet am … · Erledigt am …` (plus `von …` when present).
- `moderation-email-verified` EMAIL_VERIFIED: step 1 `✓ ERLEDIGT`, step 2 active in Slate Blue, `Bestätigt (Link geklickt)` in `#195d3a`, instruction `Du bist dran: Zugehörigkeit prüfen — Nachweis per E-Mail anfordern`.
- `moderation-affiliation-verified` AFFILIATION_VERIFIED: steps 1–2 done, step 3 active in Petrol, instruction `Du bist dran: Entscheidung treffen — Freigeben, direkt veröffentlichen oder ablehnen`.
- `moderation-approved` APPROVED with `publishAtDate`: 5 blocks with `OPTIONAL · AKTUELL / Freigegeben` active in Forest Green and `SCHRITT 5 / Veröffentlicht` upcoming; instruction `Geplant: Veröffentlichung am <dd.MM.yyyy um HH:mm> — Kann jederzeit direkt veröffentlicht oder abgelehnt werden`.
- `moderation-published` PUBLISHED: 4 blocks on direct publish, or 5 blocks with `✓ ERLEDIGT / Freigegeben` when published after a scheduled `publishAtDate`; last block active with `✓ LIVE / Veröffentlicht` and instruction `Veröffentlicht — Bewertung ist live.`.
- `moderation-rejected` REJECTED: 4 blocks with `✕ ABGELEHNT / Abgelehnt` replacing step 4 and instruction `Abgelehnt — Anfrage wurde abgeschlossen und wird nicht veröffentlicht.`.
- `moderation-phone-layout` below `640px`: strip switches to a 2×2 grid (5th block spans both columns), the desktop L-curve SVG connector is hidden, the detour sits cleanly beneath the grid, and bottom-band fields and action buttons stack full width with zero horizontal overflow at `390px`.

## How to get to it (user POV)

- Sign in at `/admin/login`, then open `/admin/review-request/:id`.
- From `/admin/review-requests`, open a row.

## Driving it with control-clinic-ranking

Preconditions:

- Launch with `BACKEND_URL` pointing at `scripts/mock-mail-backend.mjs` (default `:18080`).
- Sign in as any username/password. The mock sets `admin_auth_token`.
- Extra lifecycle fixtures are detail-only. They do not change the list count of 21.

- **Submitted plain.** Open `/admin/review-request/550e8400-e29b-41d4-a716-446655440203`. Heading `Moderation`, no `Verlauf` heading, no top-right status pill. `ol[aria-label="Fortschritt"]` has 4 items with `Eingereicht` marked `aria-current="step"` and `AKTUELL`. Instruction reads `Wartet auf Klick des Nutzers — Kein Klick? Neuen Link erzeugen und per Hand schicken`. No sub-branch under the strip.
- **Open missing-email.** Open `/admin/review-request/550e8400-e29b-41d4-a716-446655440201`. Desktop shows the `22×28` L-curve SVG into the `role="note"` cardlet `E-Mail fehlt · gemeldet am 13.12.2026 um 12:16` with `Du bist dran: Neuen Link erzeugen und per Hand an den Nutzer schicken` and button `✓ Als erledigt markieren` directly below. No instruction line underneath. Moderation header dates and cardlet use the same `Europe/Berlin` clock.
- **Resolved while submitted.** Open `/admin/review-request/550e8400-e29b-41d4-a716-446655440202`. Sand pill reads `✓ Nachgefasst · von verify-admin am 13.12.2026 um 13:00`. Instruction reads `Wartet auf Klick des Nutzers — Nachgefasst; Link wurde per Hand geschickt`. No `role="note"` and no resolve button.
- **History at a later step.** Open `/admin/review-request/550e8400-e29b-41d4-a716-446655440204`. `E-Mail verifiziert` is `aria-current="step"`. Bottom band shows `Bestätigt (Link geklickt)` in `#195d3a`. Summary pill reads `✓ E-Mail fehlt · erledigt`. Expand it; chevron rotates and body reads `Gemeldet am 16.12.2026 um 22:50 · Erledigt am 16.12.2026 um 23:10 von verify-admin`.
- **Affiliation verified.** Open `/admin/review-request/550e8400-e29b-41d4-a716-446655440205`. Step 3 `Zugehörigkeit geprüft` is active. History pill expands without `von …` (`resolvedBy` is null). Instruction reads `Du bist dran: Entscheidung treffen — Freigeben, direkt veröffentlichen oder ablehnen`.
- **Approved.** Open `/admin/review-request/550e8400-e29b-41d4-a716-446655440206`. 5 items; step 4 is `OPTIONAL · AKTUELL` / `Freigegeben`, step 5 is `SCHRITT 5` / `Veröffentlicht`. Instruction reads `Geplant: Veröffentlichung am 15.01.2027 um 01:00`.
- **Published (scheduled).** Open `/admin/review-request/550e8400-e29b-41d4-a716-446655440207`. Because `publishAtDate` is set on the fixture, 5 items show with `✓ ERLEDIGT` / `Freigegeben` and `✓ LIVE` / `Veröffentlicht` active. Instruction reads `Veröffentlicht — Bewertung ist live.`.
- **Rejected.** Open `/admin/review-request/550e8400-e29b-41d4-a716-446655440208`. 4 items; step 4 is `✕ ABGELEHNT` / `Abgelehnt`. Instruction reads `Abgelehnt — Anfrage wurde abgeschlossen und wird nicht veröffentlicht.`.
- **Phone.** Repeat submitted-plain, open missing-email, approved, and history at `390px` width. Strip is 2×2 (5th block full width on `APPROVED`), the L-curve SVG is hidden, the cardlet/pill sits cleanly below the grid, action buttons are full width, and the card has zero horizontal overflow.
- **Proof.** Screenshot each state on laptop (`1280px`) and key states at `390px`.

## Gotchas

- The progress strip lives inside the top band of **Moderation**; do not look for a separate `Verlauf` card or top-right status badge.
- `Freigegeben` appears as a 5th block for `APPROVED` and for `PUBLISHED` when `publishAtDate` is set. Direct `PUBLISHED` (no `publishAtDate`) and `REJECTED` have 4 blocks.
- The `E-Mail fehlt` sub-branch is not a list item in `ol[aria-label="Fortschritt"]` and renders nothing when `verificationEmailIssue` is null.
- List recipes in `admin-missing-email.md` still expect `Alle 21` and `E-Mail fehlt 1`. Lifecycle extras are omitted from the list.
