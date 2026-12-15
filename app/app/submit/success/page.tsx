import type { Metadata } from "next";

import { SubmitSuccessView } from "@/components/domains/submit/submit-success-view";

export const metadata: Metadata = {
  title: "Danke für deine Bewertung",
  description:
    "Deine Bewertung wurde eingereicht. Bitte bestätige deine E-Mail-Adresse über den Link in der E-Mail.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/app/submit/success" },
};

export default function AppSubmitSuccessPage() {
  return <SubmitSuccessView />;
}