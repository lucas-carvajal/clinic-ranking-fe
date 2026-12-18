# Admin missing-email reports

Admins see open “E-Mail fehlt” reports on the review-request list and mark them done on the detail page. Marking done does not change review status.

## Sub-features

- `admin-missing-email-filter` chips `Alle` and `E-Mail fehlt` sync with `?missing_email=1`.
- `admin-missing-email-badge` is a neutral outline pill under the E-Mail column for rows with an open report.
- `admin-copy-link-warning` is one warning above the table, not per row.
- `admin-missing-email-detail` shows the amber `E-Mail fehlt` cardlet plus `✓ Als erledigt markieren` inside the Moderation progress sub-branch, or the sand `✓ Nachgefasst` pill (and collapsible `✓ E-Mail fehlt · erledigt` history past SUBMITTED) with no undo control.
- `admin-copy-link-detail-warning` sits under `Link erzeugen und kopieren`.

## How to get to it (user POV)

- Sign in at `/admin/login`, then open `/admin/review-requests`.
- Open a row → `/admin/review-request/:id`.

## Driving it with control-clinic-ranking

Preconditions:

- Launch with `BACKEND_URL` pointing at `scripts/mock-mail-backend.mjs` (default `:18080`).
- Sign in as any username/password. The mock sets `admin_auth_token`.

- **List.** Heading `Bewertungsanfragen`. Chips `Alle 21` and `E-Mail fehlt 1`. Warning about `Link kopieren` replacing the emailed link. Page 1 has no `E-Mail fehlt` badge (fillers plus Schwabing and Augsburg). Pager shows `1 / 2`.
- **List page 2.** Choose `Nächste Seite`. Klinikum Innenstadt has badge `E-Mail fehlt`.
- **Filtered list.** Choose `E-Mail fehlt`. URL has `missing_email=1`. Subtitle `E-Mail fehlt · 1 Anfrage`. Only Klinikum Innenstadt remains, even though it lived on unfiltered page 2.
- **Open detail.** Klinikum Innenstadt. Inside the Moderation top band under the 4-block progress strip, cardlet `E-Mail fehlt · gemeldet am 13.12.2026 um 12:16` with `Du bist dran: Neuen Link erzeugen und per Hand an den Nutzer schicken` and button `✓ Als erledigt markieren`. Under `Link erzeugen und kopieren`: `Achtung: Ein neuer Link ersetzt den Link, den wir per E-Mail geschickt haben.`
- **Done detail.** After `✓ Als erledigt markieren`, the sub-branch shows the sand pill `✓ Nachgefasst · von verify-admin am …` and the instruction line `Wartet auf Klick des Nutzers — Nachgefasst; Link wurde per Hand geschickt`. There is no `Rückgängig machen` control.
- **Proof.** Screenshot unfiltered list, filtered list, open detail, and done detail.

## Gotchas

- `?missing_email=1` loads every page of open review requests and paginates the joined set. Unfiltered list still uses one backend page. The `E-Mail fehlt` chip on the unfiltered view is the open-issue count; on the filtered view it is the joined-set count.
- Marking done is final. There is no undo control. The old unresolve route is not called.
- Do not treat a green check on the done note as a status change. The review stays `SUBMITTED` until a verify or moderation action.
- The progress strip and missing-email sub-branch both live in the Moderation top band. See `admin-review-lifecycle.md` for all progress strip states.
