# Admin review lifecycle card

On a review-request detail page, admins see a read-only **Verlauf** card under **Moderation**. It lists every step, marks the current one, and shows the missing-email detour when one exists. Actions stay in Moderation.

## Sub-features

- `lifecycle-submitted-plain` SUBMITTED with no report: `Schritt 1 von 4`, now line waiting on the user, guidance to send the link by hand.
- `lifecycle-submitted-open-email` open missing-email report: beige `E-Mail fehlt` note, now line that the admin must send the link, no extra step.
- `lifecycle-submitted-resolved-email` resolved report while still SUBMITTED: quiet `Nachgefasst` line, step 1 stays current with the waiting now line.
- `lifecycle-later-email-history` past SUBMITTED with a resolved report: collapsed `E-Mail fehlt · erledigt` disclosure on step 1.
- `lifecycle-affiliation-verified` AFFILIATION_VERIFIED: `Schritt 3 von 4`, now line to approve or reject.
- `lifecycle-approved` APPROVED with a future `publishAtDate`: `Schritt 4 von 5`, `optional`, `Veröffentlichung am …`.
- `lifecycle-published` PUBLISHED: four done steps, `Abgeschlossen · Die Bewertung ist veröffentlicht` on the last.
- `lifecycle-rejected` REJECTED: last step is `Abgelehnt`, count stays `Schritt 4 von 4`.
- `lifecycle-no-actions` Verlauf has no buttons. Approve, reject, verify, and copy-link stay in the cards above and below.

## How to get to it (user POV)

- Sign in at `/admin/login`, then open `/admin/review-request/:id`.
- From `/admin/review-requests`, open a row.

## Driving it with control-clinic-ranking

Preconditions:

- Launch with `BACKEND_URL` pointing at `scripts/mock-mail-backend.mjs` (default `:18080`).
- Sign in as any username/password. The mock sets `admin_auth_token`.
- Extra lifecycle fixtures are detail-only. They do not change the list count of 21.

- **Submitted plain.** Open `/admin/review-request/550e8400-e29b-41d4-a716-446655440203`. Heading `Verlauf`. Counter `Schritt 1 von 4`. Current step `Eingereicht` with `Aktuell`. Now line `Wartet auf E-Mail-Bestätigung des Nutzers`. Guidance `Kein Klick? Link erzeugen und per Hand schicken`.
- **Open missing-email.** Open `/admin/review-request/550e8400-e29b-41d4-a716-446655440201`. `role="note"` reads `E-Mail fehlt · gemeldet am 13.12.2026 um 12:16` and hugs its text (not full width). Moderation header and the missing-email note use the same Berlin clock (`13.12.2026` / `12:16`). Now line `Du bist dran: Link per Hand an den Nutzer schicken`. Counter still `Schritt 1 von 4`.
- **Resolved while submitted.** Open `/admin/review-request/550e8400-e29b-41d4-a716-446655440202`. Text `Nachgefasst`. Now line still waiting on the user. No `role="note"`.
- **History at a later step.** Open `/admin/review-request/550e8400-e29b-41d4-a716-446655440204`. Counter `Schritt 2 von 4`. Summary `E-Mail fehlt · erledigt`. Expand it. Chevron rotates. Body has `Gemeldet am 16.12.2026 um 22:50` and `als erledigt markiert`. All Verlauf timestamps use `DD.MM.YYYY um HH:mm`.
- **Affiliation verified.** Open `/admin/review-request/550e8400-e29b-41d4-a716-446655440205`. Counter `Schritt 3 von 4`. Now line `Du bist dran: freigeben oder ablehnen`.
- **Approved.** Open `/admin/review-request/550e8400-e29b-41d4-a716-446655440206`. Counter `Schritt 4 von 5`. Labels `Freigegeben`, `optional`, `Veröffentlichung am 15.01.2027`.
- **Published.** Open `/admin/review-request/550e8400-e29b-41d4-a716-446655440207`. Counter `Schritt 4 von 4`. Status `Abgeschlossen · Die Bewertung ist veröffentlicht`. No `Freigegeben` step.
- **Rejected.** Open `/admin/review-request/550e8400-e29b-41d4-a716-446655440208`. Last step `Abgelehnt`. Status `Abgeschlossen · Die Bewertung wurde abgelehnt`.
- **Phone.** Repeat submitted-plain, open missing-email, and rejected at 390px width. The card stays vertical. The open `E-Mail fehlt` chip wraps instead of stretching full width.
- **Proof.** Screenshot each state on laptop (1280). Screenshot submitted-plain and rejected at 390px.

## Gotchas

- Verlauf is under Moderation, not in the header. The header must stay unchanged.
- Freigegeben exists only while status is `APPROVED`. Direct `PUBLISHED` and `REJECTED` stay at four steps.
- The missing-email branch is not a step. Do not treat an extra `E-Mail fehlt` row as a failed count.
- List recipes in `admin-missing-email.md` still expect `Alle 21` and `E-Mail fehlt 1`. Lifecycle extras are omitted from the list.
