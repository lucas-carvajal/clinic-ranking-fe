import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PressButton } from "./press-button";

describe("PressButton", () => {
  it("renders a single link for navigation and forwards custom colors", () => {
    render(
      <PressButton
        href="/app/reviews"
        fillColor="#087366"
        shadowColor="#05473f"
      >
        Bewertungen Ansehen
      </PressButton>,
    );
    const link = screen.getByRole("link", { name: "Bewertungen Ansehen" });
    expect(link).toHaveAttribute("href", "/app/reviews");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(link.style.getPropertyValue("--press-fill")).toBe("#087366");
    expect(link.style.getPropertyValue("--press-shadow")).toBe("#05473f");
  });

  it("runs an action without submitting a surrounding form", () => {
    const onClick = vi.fn();
    render(<PressButton onClick={onClick}>Speichern</PressButton>);
    const button = screen.getByRole("button", { name: "Speichern" });
    expect(button).toHaveAttribute("type", "button");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("supports native form and disabled states", () => {
    render(
      <PressButton type="submit" disabled>
        Absenden
      </PressButton>,
    );
    const button = screen.getByRole("button", { name: "Absenden" });
    expect(button).toHaveAttribute("type", "submit");
    expect(button).toBeDisabled();
  });

  it("applies neutral and surface tone tokens", () => {
    render(
      <>
        <PressButton tone="neutral">Weiter</PressButton>
        <PressButton tone="surface" disabled>
          Zurück
        </PressButton>
      </>,
    );
    const primary = screen.getByRole("button", { name: "Weiter" });
    const secondary = screen.getByRole("button", { name: "Zurück" });

    expect(primary.className).toContain("--press-neutral-fill");
    expect(primary.className).toContain("--press-neutral-shadow");
    expect(secondary.className).toContain("--press-surface-fill");
    expect(secondary.className).toContain("--press-surface-shadow");
    expect(secondary.className).toContain("--press-disabled-fill");
    expect(secondary).toBeDisabled();
  });

  it("supports hero, md, and sm size presets", () => {
    render(
      <>
        <PressButton size="md">Mittel</PressButton>
        <PressButton size="sm">Klein</PressButton>
      </>,
    );
    expect(screen.getByRole("button", { name: "Mittel" }).className).toContain("h-11");
    expect(screen.getByRole("button", { name: "Klein" }).className).toContain("h-10");
  });
});
