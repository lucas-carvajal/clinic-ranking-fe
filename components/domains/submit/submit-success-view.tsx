"use client";

import {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Check, Info, Mail } from "lucide-react";

import { PressButton } from "@/components/ui/press-button";
import { Spinner } from "@/components/ui/spinner";
import {
  MISSING_EMAIL_UNLOCK_ANNOUNCEMENT,
  SUPPORT_EMAIL,
  SUPPORT_MAILTO,
} from "@/lib/domains/submit/success/constants";
import { reportMissingVerificationEmail } from "@/lib/domains/submit/success/report-missing-email";
import {
  getSuccessSessionServerSnapshot,
  getSuccessSessionSnapshot,
  patchSuccessSession,
  subscribeSuccessSession,
  type SuccessSession,
} from "@/lib/domains/submit/success/session";
import {
  deriveSuccessView,
  formatUnlockCountdown,
  type SuccessView,
} from "@/lib/domains/submit/success/view-model";

const FEEDBACK_HREF = "/app/feedback?type=submission_feedback";

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function SubmitSuccessView() {
  const isClient = useIsClient();
  const session = useSyncExternalStore(
    subscribeSuccessSession,
    getSuccessSessionSnapshot,
    getSuccessSessionServerSnapshot,
  );
  const [now, setNow] = useState(() => Date.now());
  const view = deriveSuccessView(isClient ? session : null, now);
  const ticking = isClient && view.kind === "sent" && view.remainingSec > 0;

  useEffect(() => {
    if (!ticking) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [ticking]);

  const goTo = useCallback((step: SuccessSession["step"]) => {
    patchSuccessSession({ step });
  }, []);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-6 sm:px-6 sm:py-8">
      <div className="m-auto w-full max-w-2xl shrink-0 space-y-6 text-center wrap-anywhere">
        <div className="border-border bg-cream-surface rounded-xl border p-5 sm:p-8 md:p-12">
          {!isClient ? (
            <div className="flex justify-center py-8">
              <Spinner label="Lade…" />
            </div>
          ) : (
            <SuccessCardBody view={view} session={session} onGoTo={goTo} />
          )}
        </div>

        <div className="border-border bg-cream-surface rounded-xl border p-6 md:p-8">
          <p className="text-foreground mb-4 leading-relaxed">
            Wenn du Feedback zum Bewertungsprozess hast, lass es uns gerne
            wissen :)
          </p>
          <PressButton
            href={FEEDBACK_HREF}
            tone="surface"
            size="md"
            className="w-full sm:w-auto"
          >
            Feedback geben!
          </PressButton>
        </div>
      </div>
    </div>
  );
}

function SuccessCardBody({
  view,
  session,
  onGoTo,
}: {
  view: SuccessView;
  session: SuccessSession | null;
  onGoTo: (step: SuccessSession["step"]) => void;
}) {
  switch (view.kind) {
    case "anonymous":
      return <AnonymousState />;
    case "sent":
      return (
        <SentState
          remainingSec={view.remainingSec}
          onMissingEmail={() => onGoTo("check-address")}
        />
      );
    case "check-address":
      return (
        <CheckAddressState
          session={session}
          onConfirmed={() => onGoTo("support-notified")}
          onWrong={() => onGoTo("wrong-address")}
          onBack={() => onGoTo("sent")}
        />
      );
    case "wrong-address":
      return <WrongAddressState onBack={() => onGoTo("check-address")} />;
    case "support-notified":
      return <SupportNotifiedState />;
    default: {
      const _exhaustive: never = view;
      return _exhaustive;
    }
  }
}

function MintCheckIcon() {
  return (
    <div className="mb-8 flex justify-center">
      <div
        className="bg-success/20 flex h-20 w-20 items-center justify-center rounded-full"
        aria-hidden
      >
        <Check className="text-foreground h-10 w-10 stroke-[2.5]" />
      </div>
    </div>
  );
}

function EnvelopeIcon() {
  return (
    <div className="mb-8 flex justify-center">
      <div
        className="flex h-20 w-20 items-center justify-center rounded-full bg-foreground/[0.04]"
        aria-hidden
      >
        <Mail className="text-foreground h-10 w-10" />
      </div>
    </div>
  );
}

function Title({ children }: { children: ReactNode }) {
  return (
    <h1 className="text-foreground mb-6 text-3xl font-bold tracking-tight md:text-4xl">
      {children}
    </h1>
  );
}

function Lead({ children }: { children: ReactNode }) {
  return (
    <p className="text-muted-foreground text-lg leading-relaxed">{children}</p>
  );
}

function AnonymousState() {
  return (
    <>
      <MintCheckIcon />
      <Title>Danke für deine Bewertung! ❤️</Title>
      <Lead>
        Bitte bestätige deine E-Mail-Adresse über den Link in der E-Mail, die
        wir dir geschickt haben. Schau auch im Spam-Ordner nach.
      </Lead>
      <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
        Ist keine E-Mail angekommen, schreib uns bitte an{" "}
        <a
          href={SUPPORT_MAILTO}
          className="text-foreground font-bold underline underline-offset-4"
        >
          {SUPPORT_EMAIL}
        </a>
        .
      </p>
    </>
  );
}

function SentState({
  remainingSec,
  onMissingEmail,
}: {
  remainingSec: number;
  onMissingEmail: () => void;
}) {
  const unlocked = remainingSec === 0;
  const announcement = unlocked ? MISSING_EMAIL_UNLOCK_ANNOUNCEMENT : "";

  return (
    <>
      <MintCheckIcon />
      <Title>Danke für deine Bewertung! ❤️</Title>
      <Lead>
        Wir haben dir eine E-Mail mit einem Bestätigungslink geschickt. Bitte
        öffne den Link, um deine E-Mail-Adresse zu bestätigen.
      </Lead>
      <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
        Keine E-Mail da? Schau bitte auch im Spam-Ordner nach.
      </p>
      <div className="mt-6 flex flex-col items-center">
        <PressButton
          tone="neutral"
          size="md"
          className="h-auto min-h-11 w-full whitespace-normal py-2"
          disabled={!unlocked}
          aria-disabled={unlocked ? undefined : true}
          onClick={onMissingEmail}
        >
          Ich habe keine E-Mail erhalten
        </PressButton>
        {!unlocked ? (
          <p className="text-foreground/64 mt-2 tabular-nums">
            {formatUnlockCountdown(remainingSec)}
          </p>
        ) : null}
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
      </div>
    </>
  );
}

function EmailAddressPill({ email }: { email: string }) {
  const at = email.indexOf("@");
  const local = at === -1 ? email : email.slice(0, at + 1);
  const domain = at === -1 ? "" : email.slice(at + 1);

  return (
    <p className="mx-auto my-6 max-w-full rounded-lg bg-foreground/[0.04] px-4 py-3 text-left font-medium break-words">
      {local}
      {domain ? <wbr /> : null}
      {domain}
    </p>
  );
}

function CheckAddressState({
  session,
  onConfirmed,
  onWrong,
  onBack,
}: {
  session: SuccessSession | null;
  onConfirmed: () => void;
  onWrong: () => void;
  onBack: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(false);

  const confirm = async () => {
    if (!session || submitting) return;
    setError(false);
    setSubmitting(true);
    try {
      await reportMissingVerificationEmail(session.id);
      onConfirmed();
    } catch {
      setError(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <EnvelopeIcon />
      <Title>Stimmt diese Adresse?</Title>
      <EmailAddressPill email={session?.email ?? ""} />
      <Lead>An diese Adresse haben wir den Bestätigungslink geschickt.</Lead>

      {error ? (
        <div
          role="alert"
          className="border-border mt-6 flex items-start gap-3 rounded-xl border bg-foreground/[0.04] px-4 py-3 text-left text-sm leading-relaxed"
        >
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>
            Das hat leider nicht geklappt. Bitte versuch es gleich noch einmal.
          </p>
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-3">
        <PressButton
          tone="neutral"
          size="md"
          className="h-auto min-h-11 w-full whitespace-normal py-2"
          disabled={submitting}
          onClick={confirm}
        >
          {submitting ? (
            <span className="inline-flex items-center gap-2">
              <Spinner size="sm" label="Wird gesendet…" />
              Wird gesendet…
            </span>
          ) : (
            "Ja, die Adresse stimmt"
          )}
        </PressButton>
        <PressButton
          tone="surface"
          size="md"
          className="h-auto min-h-11 w-full whitespace-normal py-2"
          disabled={submitting}
          onClick={onWrong}
        >
          Nein, die Adresse ist falsch
        </PressButton>
      </div>

      <button
        type="button"
        className="text-foreground/64 mt-4 inline-flex min-h-11 items-center underline-offset-4 hover:text-foreground hover:underline"
        disabled={submitting}
        onClick={onBack}
      >
        Zurück
      </button>
    </>
  );
}

function WrongAddressState({ onBack }: { onBack: () => void }) {
  return (
    <>
      <EnvelopeIcon />
      <Title>Kein Problem</Title>
      <Lead>
        Über diesen Weg ändern wir nichts an deiner Bewertung. Du hast zwei
        Möglichkeiten:
      </Lead>
      <div className="mt-6 grid grid-cols-1 gap-4 text-left sm:grid-cols-2">
        <div className="border-border rounded-xl border p-5">
          <h2 className="text-foreground mb-2 text-lg font-semibold">
            Schreib uns
          </h2>
          <p className="text-muted-foreground mb-4 text-sm leading-relaxed">
            Schick uns eine E-Mail an {SUPPORT_EMAIL} und nenne uns die richtige
            Adresse. Wir ändern sie dann bei deiner Bewertung.
          </p>
          <PressButton
            href={SUPPORT_MAILTO}
            tone="neutral"
            size="md"
            className="h-auto min-h-11 w-full whitespace-normal py-2"
          >
            E-Mail an Support
          </PressButton>
        </div>
        <div className="border-border rounded-xl border p-5">
          <h2 className="text-foreground mb-2 text-lg font-semibold">
            Neu einreichen
          </h2>
          <p className="text-muted-foreground mb-4 text-sm leading-relaxed">
            Du kannst die Bewertung auch mit der richtigen Adresse neu
            einreichen. Dabei entsteht eine neue Bewertung. Die bisherige bleibt
            eingereicht.
          </p>
          <PressButton
            href="/app/submit"
            tone="surface"
            size="md"
            className="h-auto min-h-11 w-full whitespace-normal py-2"
          >
            Neu einreichen
          </PressButton>
        </div>
      </div>
      <button
        type="button"
        className="text-foreground/64 mt-4 inline-flex min-h-11 items-center underline-offset-4 hover:text-foreground hover:underline"
        onClick={onBack}
      >
        Zurück zur Adressprüfung
      </button>
    </>
  );
}

function SupportNotifiedState() {
  return (
    <>
      <MintCheckIcon />
      <Title>Danke für deine Rückmeldung</Title>
      <Lead>Der Support wurde benachrichtigt und meldet sich bei dir.</Lead>
      <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
        Schau in der Zwischenzeit bitte auch im Spam-Ordner nach.
      </p>
    </>
  );
}
