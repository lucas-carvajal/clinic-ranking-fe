# Verify email

Opening `/verify?token=…` consumes the token immediately. There is no Confirm button.

## Sub-features

- `verify-success` shows `Email bestätigt` after a valid token.
- `verify-already-used` shows the same success view when the backend returns `already_used` (409).
- `verify-dead` shows `Dieser Link funktioniert nicht :(` for missing token, `invalid`, `expired`, and `wrong_status`. Body: `Dieser Link ist ungültig, wurde ersetzt oder ist abgelaufen.`
- `verify-failed` shows `Bestätigung fehlgeschlagen` for server or network errors.

## How to get to it (user POV)

- Open the link from the verification email (`/verify?token=…`).
- Open `/verify` with no query.

## Driving it with control-clinic-ranking

Preconditions:

- Clinic Ranking FE is healthy at the origin from `control-clinic-ranking origin`.
- `control-clinic-ranking doctor` reports `ok=true`.
- Success and `already_used` need a backend (or `scripts/mock-mail-backend.mjs` on `BACKEND_URL`).

- **No token.** Open `/verify`. Heading `Dieser Link funktioniert nicht :(` and dead-link body. No consume POST.
- **Valid token.** Open `/verify?token=clinic-ranking-verify-ok` against the mail mock. Heading `Email bestätigt`. Body `Deine Email ist jetzt bestätigt. Die Bewertung wird in Kürze anonym veröffentlicht. 😉`.
- **Already used.** Open `/verify?token=already_used`. Same success heading and body as a valid token.
- **Invalid / expired.** Open `/verify?token=invalid` and `/verify?token=expired`. Dead-link heading and the replaced/expired body. The body does not say `bereits verwendet`.
- **Proof.** Screenshot success (`already_used`) and dead-link (`invalid` or `expired`).

## Gotchas

- Consume is a server POST to `/review-requests/verify`. It does not go through the browser proxy allowlist.
- `already_used` is success on purpose so a second click on the same mail still reads as confirmed.
