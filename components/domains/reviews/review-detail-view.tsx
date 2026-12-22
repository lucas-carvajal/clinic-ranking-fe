import {
  ArrowLeft,
  BookOpen,
  ChartNoAxesColumn,
  Check,
  ChevronDown,
  Clock3,
  List,
  MapPin,
  X,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import type { ReviewDetail } from "@/lib/contracts/reviews.schema";
import { labelFor, labelsFor } from "@/lib/domains/form-options/display-labels";
import {
  OVERTIME_COMPENSATION_OPTIONS,
  ROTATION_OPTIONS,
  SURGERY_ROLE_OPTIONS,
  TRAINING_QUALITY_OPTIONS,
  WORK_ATMOSPHERE_OPTIONS,
  WORK_STRUCTURE_OPTIONS,
} from "@/lib/domains/form-options/review-field-options";
import { ReviewsListLink } from "./reviews-list-link";
import { ReviewReport } from "./review-report";
import styles from "./review-detail.module.css";

function Section({
  title,
  icon: Icon,
  children,
  expanded,
}: {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
  expanded: boolean;
}) {
  return (
    <details className={styles.section} open={expanded}>
      <summary>
        <Icon size={19} aria-hidden />
        {title}
        <ChevronDown size={18} aria-hidden />
      </summary>
      <div className={styles.card}>{children}</div>
    </details>
  );
}

function Grades({ review }: { review: ReviewDetail }) {
  const grades = [
    ["Theoretisches Wissen", review.gradeTheoreticalKnowledge],
    ["Praktisches Wissen", review.gradePracticalKnowledge],
    ["Arbeitsatmosphäre", review.gradeAtmosphere],
    ["Klinikausstattung", review.gradeFacilities],
    ["Arbeitsbedingungen", review.gradeWorkingConditions],
    ["Familienfreundlichkeit", review.gradeFamilyFriendliness],
  ] as const;
  return (
    <>
      <div className="flex justify-between pb-3 text-xs text-muted-foreground">
        <span>1 · Sehr gut</span>
        <span>6 · Ungenügend</span>
      </div>
      <dl>
        {grades.map(([label, grade]) => (
          <div className={styles.mark} key={label}>
            <dt>{label}</dt>
            <dd>
              <span className={styles.scale} aria-hidden>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <span key={n} data-selected={grade === n} />
                ))}
              </span>
              <b>{grade}</b>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.field}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Tags({
  title,
  labels,
  neutral = false,
}: {
  title: string;
  labels: string[];
  neutral?: boolean;
}) {
  if (!labels.length) return null;
  return (
    <div>
      <h3>{title}</h3>
      <ul className={styles.tags} data-neutral={neutral}>
        {labels.map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ul>
    </div>
  );
}

function Training({ review: r }: { review: ReviewDetail }) {
  const quality = labelsFor(TRAINING_QUALITY_OPTIONS, r.trainingQuality);
  const structure = labelsFor(WORK_STRUCTURE_OPTIONS, r.workStructure);
  return (
    <div className={styles.groups}>
      <div className={styles.years}>
        <div>
          <strong>
            {r.yearOfTraining === 99
              ? "Fertig"
              : numberLabel(r.yearOfTraining, ". Jahr")}
          </strong>
          Weiterbildung
        </div>
        <div>
          <strong>{numberLabel(r.yearAtHospital, ". Jahr")}</strong>An dieser
          Klinik
        </div>
      </div>
      <Tags
        title="Einsatzbereiche"
        labels={labelsFor(ROTATION_OPTIONS, r.rotations)}
      />
      {r.otherRotations.trim() && (
        <div>
          <h3>Weitere Rotationen</h3>
          <p className="whitespace-pre-wrap">{r.otherRotations}</p>
        </div>
      )}
      {r.rotations.includes("surgery") && (
        <>
          <Tags
            title="Rollen im OP"
            labels={labelsFor(SURGERY_ROLE_OPTIONS, r.surgeryRoles)}
          />
          <dl>
            <Field label="Komplexe Eingriffe">
              {r.surgeryComplexProcedures ? "Ja" : "Nein"}
            </Field>
            <Field label="Anteil OP-Zeit">
              {numberLabel(r.surgeryTimePercentage, " %")}
            </Field>
          </dl>
        </>
      )}
      {r.rotations.includes("functionaldiagnostics") && (
        <dl>
          <Field label="Eigenständige Diagnostik">
            {r.ownDiagnosticsExecution ? "Ja" : "Nein"}
          </Field>
          <Field label="Anteil Diagnostik-Zeit">
            {numberLabel(r.diagnosticsTimePercentage, " %")}
          </Field>
        </dl>
      )}
      {quality.length > 0 && (
        <div>
          <h3>Betreuung & Lehre</h3>
          <ul className="space-y-2">
            {quality.map((label) => (
              <li key={label} className="flex gap-2">
                <Check
                  aria-hidden
                  size={16}
                  className="mt-0.5 shrink-0 text-teal-700"
                />
                {label}
              </li>
            ))}
          </ul>
        </div>
      )}
      <Tags title="Weiterbildungsstruktur" labels={structure} />
      <dl>
        <Field label="Ø Weiterbildungsdauer">
          {numberLabel(
            r.averageTrainingTimeYears,
            r.averageTrainingTimeYears === 1 ? " Jahr" : " Jahre",
          )}
        </Field>
        {r.homeUniversity.trim() && (
          <Field label="Heimatuniversität">{r.homeUniversity}</Field>
        )}
        <Field label="Weiterbildungsstätte gewechselt">
          {r.trainingHospitalChanged ? "Ja" : "Nein"}
        </Field>
      </dl>
    </div>
  );
}

// The API uses -1 for an unknown numeric answer. Zero is a valid response.
function numberLabel(value: number, suffix = "") {
  return value >= 0 ? `${value}${suffix}` : "—";
}

function Conditions({
  review: r,
  difference,
}: {
  review: ReviewDetail;
  difference: number | null;
}) {
  const compensation = r.overtimeCompensationType?.trim();
  const maxHours = Math.max(r.weeklyHours, r.contractualHours);
  return (
    <div className={styles.groups}>
      <div>
        <div className="flex items-center justify-between gap-2">
          <strong>Wochenarbeitszeit</strong>
          {difference !== null && difference > 0 && (
            <span className={styles.extra}>+{difference} h</span>
          )}
        </div>
        {difference !== null && maxHours > 0 && (
          <div className={styles.track} aria-hidden data-extra={difference > 0}>
            <div
              style={{
                width: `${(Math.min(r.weeklyHours, r.contractualHours) / maxHours) * 100}%`,
              }}
            />
          </div>
        )}
        {difference !== null && difference > 0 && (
          <div className={styles.key}>
            <span>
              Vereinbart <b>{r.contractualHours} h</b>
            </span>
            <span>
              Zusätzlich <b>{difference} h</b>
            </span>
          </div>
        )}
        <dl>
          {(difference === null || difference <= 0) && (
            <Field label="Vereinbart">
              {numberLabel(r.contractualHours, " h")}
            </Field>
          )}
          <Field label="Tatsächlich pro Woche">
            {numberLabel(r.weeklyHours, " h")}
          </Field>
          <Field label="Sonderdienste pro Monat">
            {numberLabel(r.onCallShiftsPerMonth)}
          </Field>
        </dl>
      </div>
      <div>
        <h3>Überstunden</h3>
        <dl>
          <Field label="Korrekt erfasst">
            {r.correctOvertimeLogging ? (
              <span className="inline-flex items-center gap-1 text-teal-800">
                <Check size={15} aria-hidden />
                Ja
              </span>
            ) : (
              "Nein"
            )}
          </Field>
          {compensation && (
            <Field label="Ausgleich">
              {labelFor(OVERTIME_COMPENSATION_OPTIONS, compensation)}
            </Field>
          )}
        </dl>
      </div>
      <Tags
        title="Arbeitsatmosphäre"
        labels={labelsFor(WORK_ATMOSPHERE_OPTIONS, r.workAtmosphere)}
        neutral
      />
    </div>
  );
}

export function ReviewDetailView({
  review: r,
  embedded = false,
}: {
  review: ReviewDetail;
  embedded?: boolean;
}) {
  const difference =
    r.weeklyHours >= 0 && r.contractualHours >= 0
      ? r.weeklyHours - r.contractualHours
      : null;
  const summaryText = r.textReviewSummary?.trim();
  const recommendation = r.wouldRecommendHospital;
  const date = new Intl.DateTimeFormat("de-DE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(r.dateTime));
  return (
    <div className={styles.review}>
      {!embedded && (
        <nav className={styles.back}>
          <ReviewsListLink>
            <ArrowLeft size={18} aria-hidden />
            Alle Bewertungen
          </ReviewsListLink>
        </nav>
      )}
      <header>
        <h1>{r.hospital}</h1>
        <p className="my-1 font-medium">{r.specialty}</p>
        <div className={styles.meta}>
          <span>
            <MapPin size={15} aria-hidden />
            {r.city === r.state
              ? r.city
              : [r.city, r.state].filter(Boolean).join(", ")}
          </span>
          <time dateTime={r.dateTime}>{date}</time>
        </div>
      </header>
      {!embedded && summaryText && (
        <section
          aria-label="Kurzfazit"
          className="mt-4 border-l-2 border-teal-700 pl-3"
        >
          <p className="text-xs font-semibold tracking-wide text-teal-800 uppercase">
            Kurzfazit
          </p>
          <p className="mt-1 text-base leading-snug font-medium md:text-lg">
            {summaryText}
          </p>
        </section>
      )}
      <section className={styles.summary} aria-label="Überblick">
        <div className={styles.verdict}>
          <div>
            <strong>{r.totalGrade}</strong>Gesamtnote
          </div>
          {recommendation != null && (
            <span data-recommended={recommendation}>
              {recommendation ? (
                <Check size={16} aria-hidden />
              ) : (
                <X size={16} aria-hidden />
              )}
              {recommendation ? "Weiterempfohlen" : "Nicht weiterempfohlen"}
            </span>
          )}
        </div>
        <dl className={styles.stats}>
          <div>
            <dt>pro Woche</dt>
            <dd>{numberLabel(r.weeklyHours, " h")}</dd>
          </div>
          <div>
            <dt>Dienste/Monat</dt>
            <dd>{numberLabel(r.onCallShiftsPerMonth)}</dd>
          </div>
          <div>
            <dt>
              {difference == null
                ? "vereinbart"
                : difference < 0
                  ? "unter Vertrag¹"
                  : difference === 0
                    ? "Mehrarbeit¹"
                    : "über Vertrag¹"}
            </dt>
            <dd>
              {difference == null
                ? numberLabel(r.contractualHours, " h")
                : `${difference > 0 ? "+" : ""}${Math.abs(difference)} h`}
            </dd>
          </div>
        </dl>
      </section>
      {difference !== null && (
        <p className={styles.note}>
          ¹ {r.weeklyHours} Std. tatsächlich, {r.contractualHours} Std.
          vereinbart.
        </p>
      )}
      {r.textReviewTraining.trim() && (
        <section className={styles.report}>
          <h2>Erfahrungsbericht</h2>
          <div className={styles.card}>
            {embedded ? (
              <p>{r.textReviewTraining}</p>
            ) : (
              <ReviewReport text={r.textReviewTraining} />
            )}
          </div>
        </section>
      )}
      <Section title="Einzelnoten" icon={ChartNoAxesColumn} expanded={embedded}>
        <Grades review={r} />
      </Section>
      <Section
        title="Weiterbildung & Rotationen"
        icon={BookOpen}
        expanded={embedded}
      >
        <Training review={r} />
      </Section>
      <Section title="Arbeitsbedingungen" icon={Clock3} expanded={embedded}>
        <Conditions review={r} difference={difference} />
      </Section>
      {r.textReviewApplication.trim() && (
        <Section title="Bewerbungsprozess" icon={List} expanded={embedded}>
          <p className="whitespace-pre-wrap text-base leading-relaxed">
            {r.textReviewApplication}
          </p>
        </Section>
      )}
    </div>
  );
}
