import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Home from "./(public)/page";

vi.mock("next/font/google", () => ({
  Newsreader: () => ({ className: "newsreader" }),
}));

describe("Home", () => {
  it("renders the landing page hero and content blocks", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { name: "Das Assistenz Arzt Ranking" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Ärzte helfen Ärzten")).toBeInTheDocument();
    const reportLink = screen.getByRole("link", { name: "Anonym berichten" });
    expect(reportLink).toBeInTheDocument();
    expect(reportLink).toHaveAttribute("href", "/app/submit");

    const reviewsLink = screen.getByRole("link", { name: "Bewertungen ansehen" });
    expect(reviewsLink).toBeInTheDocument();
    expect(reviewsLink).toHaveAttribute("href", "/app/reviews");
  });
});
