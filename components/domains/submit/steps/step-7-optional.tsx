"use client";

import Link from "next/link";
import { Controller, useWatch, type UseFormReturn } from "react-hook-form";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BooleanCombobox } from "@/components/domains/submit/boolean-combobox";
import {
  REVIEW_SUMMARY_MAX_LENGTH,
  countUnicodeChars,
} from "@/lib/contracts/submit.schema";
import type { ReviewFormState } from "@/lib/domains/submit/schema";
import { cn } from "@/lib/utils";

const SUMMARY_APPROACHING_THRESHOLD = 120;

export function Step7Optional({ form }: { form: UseFormReturn<ReviewFormState> }) {
  const summaryValue =
    useWatch({
      control: form.control,
      name: "textReviewSummary",
      defaultValue: "",
    }) ?? "";
  const summaryLength = countUnicodeChars(summaryValue);
  const isSummaryOverLimit = summaryLength > REVIEW_SUMMARY_MAX_LENGTH;
  const isSummaryApproaching =
    !isSummaryOverLimit && summaryLength >= SUMMARY_APPROACHING_THRESHOLD;
  const summaryError = form.formState.errors.textReviewSummary?.message;
  const summaryErrorMessage = isSummaryOverLimit
    ? `Das Kurzfazit darf maximal ${REVIEW_SUMMARY_MAX_LENGTH} Zeichen lang sein.`
    : summaryError;

  return (
    <fieldset className="space-y-6">
      <legend className="sr-only">Freiwilliges</legend>

      {/* Weiterempfehlung */}
      <div className="space-y-2">
        <Label htmlFor="wouldRecommendHospital">
          Würdest du dieses Krankenhaus weiterempfehlen?
        </Label>
        <Controller
          control={form.control}
          name="wouldRecommendHospital"
          render={({ field }) => (
            <BooleanCombobox
              id="wouldRecommendHospital"
              value={field.value}
              onChange={field.onChange}
              nullable
            />
          )}
        />
      </div>

      {/* Kurzfazit */}
      <div className="space-y-2 border-t border-border pt-6">
        <div className="flex items-baseline justify-between gap-2">
          <Label htmlFor="textReviewSummary" className="text-base font-semibold">
            Kurzfazit <span className="text-destructive">*</span>
          </Label>
          <span
            id="textReviewSummary-counter"
            aria-live="polite"
            className={cn(
              "text-xs tabular-nums",
              isSummaryOverLimit
                ? "font-semibold text-destructive"
                : isSummaryApproaching
                  ? "font-medium text-amber-700"
                  : "text-muted-foreground",
            )}
          >
            {summaryLength} / {REVIEW_SUMMARY_MAX_LENGTH}
          </span>
        </div>
        <p id="textReviewSummary-hint" className="text-sm text-muted-foreground">
          Fasse deine Erfahrung in einem Satz zusammen – erscheint in der Bewertungsübersicht.
        </p>
        <Input
          id="textReviewSummary"
          type="text"
          placeholder="Deine Erfahrung in einem Satz"
          aria-required="true"
          aria-invalid={Boolean(summaryErrorMessage) || undefined}
          aria-describedby={
            summaryErrorMessage
              ? "textReviewSummary-hint textReviewSummary-counter textReviewSummary-error"
              : "textReviewSummary-hint textReviewSummary-counter"
          }
          className={cn(
            summaryErrorMessage
              ? "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/30"
              : undefined,
          )}
          {...form.register("textReviewSummary", {
            onChange: () => {
              if (form.formState.errors.textReviewSummary) {
                form.clearErrors("textReviewSummary");
              }
            },
          })}
        />
        {summaryErrorMessage ? (
          <p id="textReviewSummary-error" role="alert" className="text-xs text-destructive">
            {summaryErrorMessage}
          </p>
        ) : null}
      </div>

      {/* Ausführliche Bewertung (optional) */}
      <div className="space-y-2 border-t border-border pt-6">
        <Label htmlFor="textReviewTraining" className="text-base font-semibold">
          Ausführliche Bewertung{" "}
          <span className="text-sm font-normal text-muted-foreground">(optional)</span>
        </Label>
        <p className="text-sm text-muted-foreground">
          Schreibe kurz, was dir bei deiner Weiterbildung gefallen hat und was nicht. Erwähne gerne alles, was anderen helfen könnte :)
        </p>
        <Textarea
          id="textReviewTraining"
          placeholder="Deine Bewertung..."
          rows={3}
          className="resize-y"
          {...form.register("textReviewTraining")}
        />
      </div>

      {/* Bewerbungsprozess */}
      <div className="space-y-2 border-t border-border pt-6">
        <h3 className="text-base font-semibold">Wie war der Bewerbungsprozess?</h3>
        <p className="text-sm text-muted-foreground">
          Schreibe kurz, wie du dich beworben hast und wie der Bewerbungsprozess ablief. Gibt es irgendwelche Tipps, die anderen helfen könnten? :)
        </p>
        <Textarea
          id="textReviewApplication"
          placeholder="Deine Bewerbung..."
          rows={3}
          className="resize-y"
          {...form.register("textReviewApplication")}
        />
      </div>

      {/* Veröffentlichungsdatum */}
      <div className="space-y-2 border-t border-border pt-6">
        <h3 className="text-base font-semibold">Datum der Freigabe <span className="text-muted-foreground font-normal text-sm">(optional)</span></h3>
        <p className="text-sm text-muted-foreground">
          Du willst, dass deine Bewertung erst nach einem bestimmten Datum sichtbar wird? Dann gib es hier an.
        </p>
        <Label htmlFor="publishAtDate" className="sr-only">Freigabedatum</Label>
        <Controller
          control={form.control}
          name="publishAtDate"
          render={({ field }) => (
            <Input
              id="publishAtDate"
              type="date"
              value={field.value ?? ""}
              onChange={(e) => field.onChange(e.target.value === "" ? null : e.target.value)}
            />
          )}
        />
      </div>

      {/* E-Mail */}
      <div className="space-y-3 border-t border-border pt-6">
        <div>
          <h3 className="text-base font-semibold">
            Krankenhaus-E-Mail zur Verifikation <span className="text-destructive">*</span>
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Um zu verifizieren, dass du an dem Krankenhaus arbeitest, gib bitte deine
            Krankenhaus-E-Mail-Adresse an.
            <br />
            Wenn du nicht mehr an dem Krankenhaus arbeitest, gib eine andere E-Mail-Adresse an und
            wir werden uns mit dir in Verbindung setzen.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            ⚠️ Dies dient ausschließlich dem Schutz vor Fake-Bewertungen und wird niemals
            veröffentlicht.
          </p>
        </div>
        <Label htmlFor="email">E-Mail-Adresse</Label>
        <Input
          id="email"
          type="email"
          placeholder="deine.email@krankenhaus.de"
          {...form.register("email")}
        />
      </div>

      {/* Terms */}
      <div className="space-y-3 border-t border-border pt-6">
        <div className="flex items-start gap-3">
          <Controller
            control={form.control}
            name="acceptedTerms"
            render={({ field }) => (
              <Checkbox
                id="acceptedTerms"
                checked={field.value}
                onChange={(e) => field.onChange(e.target.checked)}
                className="mt-0.5 shrink-0"
              />
            )}
          />
          <label htmlFor="acceptedTerms" className="cursor-pointer text-sm leading-snug select-none">
            Ich akzeptiere die{" "}
            <Link href="/legal/terms" className="underline underline-offset-2 hover:opacity-70">
              Nutzungsbedingungen
            </Link>{" "}
            und bestätige, dass meine Bewertung wahrheitsgemäß ist und den Inhaltsregeln
            entspricht.{" "}
            <span className="text-destructive">*</span>
          </label>
        </div>
        <p className="text-xs text-muted-foreground">
          Informationen zur Verarbeitung deiner Daten findest du in unserer{" "}
          <Link href="/legal/privacy" className="underline underline-offset-2 hover:opacity-70">
            Datenschutzerklärung
          </Link>
          .
        </p>
      </div>
    </fieldset>
  );
}
