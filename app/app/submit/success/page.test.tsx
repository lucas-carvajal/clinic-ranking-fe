import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import AppSubmitSuccessPage from "./page";

afterEach(() => {
  sessionStorage.clear();
});

describe("AppSubmitSuccessPage", () => {
  it("renders anonymous thank-you copy and the feedback CTA", async () => {
    render(<AppSubmitSuccessPage />);

    expect(
      await screen.findByRole("heading", { name: /Danke für deine Bewertung/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Bitte bestätige deine E-Mail-Adresse über den Link/i),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Ich habe keine E-Mail erhalten/i })).toBeNull();

    const feedbackLink = screen.getByRole("link", { name: /Feedback geben/i });
    expect(feedbackLink).toHaveAttribute(
      "href",
      "/app/feedback?type=submission_feedback",
    );
  });
});
