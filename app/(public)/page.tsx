import type { Metadata } from "next";
import { Newsreader } from "next/font/google";
import { PressButton } from "@/components/ui/press-button";
import styles from "./page.module.css";

const newsreader = Newsreader({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Startseite",
  description:
    "Das Assistenzarzt Ranking: Finde das richtige Krankenhaus für deine Facharztweiterbildung und teile deine Erfahrungen mit anderen Ärzten.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Assistenzarzt Ranking",
    description:
      "Ärzte helfen Ärzten: Finde das richtige Krankenhaus für deine Facharztweiterbildung.",
    url: "/",
    type: "website",
  },
  twitter: {
    title: "Assistenzarzt Ranking",
    description:
      "Ärzte helfen Ärzten: Finde das richtige Krankenhaus für deine Facharztweiterbildung.",
  },
};

const landingBlocks = [
  {
    title: "Hilf anderen, die richtige Entscheidung zu treffen ❤️",
    body: (
      <>
        Berichte anonym von deiner Facharztweiterbildung und hilf{" "}
        <strong className="font-semibold text-foreground">
          in nur 5 Minuten
        </strong>{" "}
        über 5.000 Assistenzärzten bei der Entscheidung zur richtigen
        Weiterbildung!
      </>
    ),
    button: "Anonym berichten",
    tone: "brand" as const,
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5.5 sm:size-6"
        fill="currentColor"
      >
        <g transform="translate(11.5 10) rotate(45)">
          <path d="M-2.7 -4.8V-6.2A1.4 1.4 0 0 1 -1.3 -7.6H1.3A1.4 1.4 0 0 1 2.7 -6.2V-4.8Z" />
          <path d="M-2.7 -3.2H2.7V3.8L0.55 8.1Q0 8.9 -0.55 8.1L-2.7 3.8Z" />
        </g>
        <path
          d="M10.5 19.8Q12 18.3 13.5 19.6T16.5 19.6T19.5 19.6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    ),
    href: "/app/submit",
  },
  {
    title: "Finde das richtige Krankenhaus für deine Weiterbildung 🏥",
    body: (
      <>
        Informiere dich, wo du am besten{" "}
        <strong className="font-semibold text-foreground">
          die nächsten 5 Jahre
        </strong>{" "}
        verbringst und dich für deinen Facharzt ausbilden lässt!
      </>
    ),
    button: "Bewertungen ansehen",
    tone: "neutral" as const,
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 26 24"
        className="size-6 sm:size-7"
        fill="currentColor"
      >
        {[0, 13].map((x) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <path
              fillRule="evenodd"
              d="M6.5 3a5.7 9 0 1 1 0 18 5.7 9 0 1 1 0-18ZM5 8a3 5 0 1 1 0 10 3 5 0 1 1 0-10Z"
            />
            <circle cx="6" cy="10.5" r="1" />
          </g>
        ))}
      </svg>
    ),
    href: "/app/reviews",
  },
];

export default function Home() {
  return (
    <main
      className={`${styles.landing} mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-6xl flex-col justify-center px-8 py-16 lg:px-10`}
    >
      <section className="max-w-4xl">
        <h1
          className={`page-title text-[2rem] leading-[1.12] sm:text-6xl sm:leading-tight ${newsreader.className}`}
        >
          Das Assistenzarzt Ranking
        </h1>
        <h2 className="mt-2.5 text-base leading-snug font-normal text-foreground-secondary sm:mt-4 sm:text-2xl">
          <span>Ärzte helfen Ärzten</span>
          <span className="mx-2 text-muted-foreground/60" aria-hidden="true">
            -
          </span>
          <span>für eine faire Facharztweiterbildung</span>
        </h2>
      </section>

      <section
        aria-label="Landing page content"
        className="contents sm:mt-14 sm:grid sm:grid-cols-1 sm:gap-8 md:grid-cols-2 md:gap-5"
      >
        {landingBlocks.map((block) => (
          <article
            key={block.title}
            className="flex flex-col justify-between text-foreground md:min-h-64 md:px-4 md:py-4"
          >
            <div className="flex flex-1 flex-col">
              <h3 className="text-xl leading-tight font-semibold tracking-normal text-foreground sm:text-2xl">
                {block.title}
              </h3>
              <p className="mt-3 max-w-[38ch] flex-1 text-[15px] leading-snug font-normal text-foreground-secondary sm:text-base sm:leading-relaxed">
                {block.body}
              </p>
            </div>
            <PressButton
              href={block.href}
              tone={block.tone}
              className="mt-10 gap-2.5 self-center sm:gap-3"
            >
              {block.icon}
              {block.button}
            </PressButton>
          </article>
        ))}
      </section>
    </main>
  );
}
