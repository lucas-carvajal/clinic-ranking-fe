# Admin missing-email reports

Admins see open “E-Mail fehlt” reports on the review-request list and mark them done on the detail page. Marking done does not change review status.

## Sub-features

- `admin-missing-email-filter` chips `Alle` and `E-Mail fehlt` sync with `?missing_email=1`.
- `admin-missing-email-badge` is a neutral outline pill under the E-Mail column for rows with an open report.
- `admin-copy-link-warning` is one warning above the table, not per row.
- `admin-missing-email-detail` shows the open note plus `Als erledigt markieren`, or the quiet done note plus `Rückgängig machen` while the review is `SUBMITTED`.
- `admin-copy-link-detail-warning` sits under `Link erzeugen und kopieren`.

## How to get to it (user POV)

- Sign in at `/admin/login`, then open `/admin/review-requests`.
- Open a row → `/admin/review-request/:id`.

## Driving it with control-clinic-ranking

Preconditions:

- Launch with `BACKEND_URL` pointing at `scripts/mock-mail-backend.mjs` (default `:18080`).
- Sign in as any username/password. The mock sets `admin_auth_token`.

- **List.** Heading `Bewertungsanfragen`. Chips `Alle 3` and `E-Mail fehlt 1`. Warning about `Link kopieren` replacing the emailed link. Row Klinikum Innenstadt has badge `E-Mail fehlt`.
- **Filtered list.** Choose `E-Mail fehlt`. URL has `missing_email=1`. Subtitle `E-Mail fehlt · 1 Anfrage`. Only the badged row remains.
- **Open detail.** Klinikum Innenstadt. Note `E-Mail fehlt:` and button `Als erledigt markieren`. Under `Link erzeugen und kopieren`: `Achtung: Ein neuer Link ersetzt den Link, den wir per E-Mail geschickt haben.`
- **Done detail.** Klinikum Schwabing. Note `Erledigt · von verify-admin`. Text control `Rückgängig machen`.
- **Proof.** Screenshot unfiltered list, filtered list, open detail, and done detail.

## Gotchas

- List join is on this page of open review requests. The chip count is the number of open issues from `GET /admin/verification-email-issues`.
- Undo is hidden once the review leaves `SUBMITTED`.
- Do not treat a green check on the done note as a status change. The review stays `SUBMITTED` until a verify or moderation action.
