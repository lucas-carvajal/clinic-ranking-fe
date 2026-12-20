import { SquarePen } from "lucide-react";
import type { Metadata } from "next";
import { Newsreader } from "next/font/google";
import { PressButton } from "@/components/ui/press-button";

const newsreader = Newsreader({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Startseite",
  description:
    "Das Assistenz Arzt Ranking: Finde das richtige Krankenhaus für deine Facharztweiterbildung und teile deine Erfahrungen mit anderen Ärzten.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Assistenz Arzt Ranking",
    description:
      "Ärzte helfen Ärzten: Finde das richtige Krankenhaus für deine Facharztweiterbildung.",
    url: "/",
    type: "website",
  },
  twitter: {
    title: "Assistenz Arzt Ranking",
    description:
      "Ärzte helfen Ärzten: Finde das richtige Krankenhaus für deine Facharztweiterbildung.",
  },
};

const landingBlocks = [
  {
    title: "Helfe anderen die richtige Entscheidung zu treffen ❤️",
    body: "Berichte von deiner Facharztweiterbildung und helfe in nur 5 Minuten über 5000 Ärzten bei der Entscheidung zur richtigen Weiterbildung!",
    button: "Jetzt Berichten",
    icon: <SquarePen aria-hidden="true" className="size-4.5 sm:size-5" />,
    href: "/app/submit",
  },
  {
    title: "Finde das richtige Krankenhaus für deine Weiterbildung 🏥",
    body: "Informiere dich wo du am besten die nächsten 5 Jahre verbringst und dich für deinen Facharzt ausbilden lässt!",
    button: "Bewertungen Ansehen",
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
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 py-16 sm:px-8 lg:px-10">
      <section className="max-w-4xl">
        <h1 className={`page-title ${newsreader.className}`}>
          Das Assistenz Arzt Ranking
        </h1>
        <h2 className="mt-6 text-2xl leading-tight font-medium text-foreground sm:text-4xl">
          <span className="block">Ärzte helfen Ärzten</span>
          <span className="block">Für eine faire Facharztweiterbildung</span>
        </h2>
      </section>

      <section
        aria-label="Landing page content"
        className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-2"
      >
        {landingBlocks.map((block) => (
          <article
            key={block.title}
            className="flex min-h-64 flex-col justify-between py-4 text-foreground md:px-4"
          >
            <div>
              <h3 className="section-title">{block.title}</h3>
              <p className="mt-5 text-base leading-7 text-muted-foreground">
                {block.body}
              </p>
            </div>
            <PressButton
              href={block.href}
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
