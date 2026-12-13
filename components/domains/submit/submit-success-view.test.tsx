import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SUCCESS_SESSION_KEY } from "@/lib/domains/submit/success/constants";
import type { SuccessSession } from "@/lib/domains/submit/success/session";

vi.mock("@/lib/domains/submit/success/report-missing-email", () => ({
  reportMissingVerificationEmail: vi.fn(),
}));

import { reportMissingVerificationEmail } from "@/lib/domains/submit/success/report-missing-email";

import { SubmitSuccessView } from "./submit-success-view";

const SESSION: SuccessSession = {
  id: "550e8400-e29b-41d4-a716-446655440099",
  email: "arzt@example.com",
  verificationEmail: "off",
  submittedAt: "2026-12-13T11:00:00.000Z",
  step: "sent",
  timerStartedAt: Date.now() - 31_000,
};

function writeSession(overrides: Partial<SuccessSession> = {}) {
  sessionStorage.setItem(SUCCESS_SESSION_KEY, JSON.stringify({ ...SESSION, ...overrides }));
}

afterEach(() => {
  sessionStorage.clear();
  vi.mocked(reportMissingVerificationEmail).mockReset();
});

describe("SubmitSuccessView", () => {
  it("shows the unlocked missing-email trigger after the wait", async () => {
    writeSession();
    render(<SubmitSuccessView />);

    const trigger = await screen.findByRole("button", { name: "Ich habe keine E-Mail erhalten" });
    expect(trigger).toBeEnabled();
    expect(screen.queryByText(/Verfügbar in/)).toBeNull();
  });

  it("locks the trigger and shows a countdown before 30 seconds", async () => {
    writeSession({ timerStartedAt: Date.now() });
    render(<SubmitSuccessView />);

    const trigger = await screen.findByRole("button", { name: "Ich habe keine E-Mail erhalten" });
    expect(trigger).toBeDisabled();
    expect(trigger).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByText(/Verfügbar in \d+ Sekunden?/)).toBeInTheDocument();
  });

  it("opens the address check from the unlocked trigger", async () => {
    const user = userEvent.setup();
    writeSession();
    render(<SubmitSuccessView />);

    await user.click(await screen.findByRole("button", { name: "Ich habe keine E-Mail erhalten" }));

    expect(await screen.findByRole("heading", { name: "Stimmt diese Adresse?" })).toBeInTheDocument();
    expect(screen.getByText(/arzt@/)).toBeInTheDocument();
  });

  it("reports a matching address and lands on the notified state", async () => {
    const user = userEvent.setup();
    vi.mocked(reportMissingVerificationEmail).mockResolvedValue({});
    writeSession({ step: "check-address" });
    render(<SubmitSuccessView />);

    await user.click(await screen.findByRole("button", { name: "Ja, die Adresse stimmt" }));

    expect(await screen.findByRole("heading", { name: "Danke für deine Rückmeldung" })).toBeInTheDocument();
    expect(reportMissingVerificationEmail).toHaveBeenCalledWith(SESSION.id);
  });

  it("goes to the wrong-address cards without posting", async () => {
    const user = userEvent.setup();
    writeSession({ step: "check-address" });
    render(<SubmitSuccessView />);

    await user.click(await screen.findByRole("button", { name: "Nein, die Adresse ist falsch" }));

    expect(await screen.findByRole("heading", { name: "Kein Problem" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "E-Mail an Support" })).toHaveAttribute(
      "href",
      "mailto:kontakt@example.de",
    );
    expect(screen.getByRole("link", { name: "Neu einreichen" })).toHaveAttribute(
      "href",
      "/app/submit",
    );
    expect(reportMissingVerificationEmail).not.toHaveBeenCalled();
  });

  it("keeps state 4 after a remount", async () => {
    writeSession({ step: "support-notified" });
    const { unmount } = render(<SubmitSuccessView />);
    expect(await screen.findByRole("heading", { name: "Danke für deine Rückmeldung" })).toBeInTheDocument();
    unmount();
    render(<SubmitSuccessView />);
    expect(await screen.findByRole("heading", { name: "Danke für deine Rückmeldung" })).toBeInTheDocument();
  });

  it("shows an alert when reporting fails and keeps the buttons", async () => {
    const user = userEvent.setup();
    vi.mocked(reportMissingVerificationEmail).mockRejectedValue(new Error("nope"));
    writeSession({ step: "check-address" });
    render(<SubmitSuccessView />);

    await user.click(await screen.findByRole("button", { name: "Ja, die Adresse stimmt" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/Das hat leider nicht geklappt/);
    expect(screen.getByRole("button", { name: "Ja, die Adresse stimmt" })).toBeEnabled();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Nein, die Adresse ist falsch" })).toBeEnabled(),
    );
  });
});
