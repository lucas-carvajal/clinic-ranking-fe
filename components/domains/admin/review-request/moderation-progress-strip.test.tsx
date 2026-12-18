import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: mockRefresh }),
}));

vi.mock(
  "@/app/(admin)/admin/(protected)/review-request/[id]/verification-email-issue-actions",
  () => ({
    resolveVerificationEmailIssue: vi.fn(),
  }),
);

import { resolveVerificationEmailIssue } from "@/app/(admin)/admin/(protected)/review-request/[id]/verification-email-issue-actions";
import type { ModerationProgressSource } from "@/lib/domains/admin/review-request/build-moderation-progress";

import {
  ModerationProgressStrip,
  ModerationProgressStripSkeleton,
} from "./moderation-progress-strip";

const REQUEST_ID = "550e8400-e29b-41d4-a716-446655440011";
const ISSUE_ID = "550e8400-e29b-41d4-a716-446655440020";

function renderStrip(overrides: Partial<ModerationProgressSource> = {}) {
  return render(
    <ModerationProgressStrip
      reviewRequestId={REQUEST_ID}
      source={{
        requestStatus: "SUBMITTED",
        publishAtDate: null,
        verificationEmailIssue: null,
        ...overrides,
      }}
    />,
  );
}

describe("ModerationProgressStrip", () => {
  beforeEach(() => {
    mockRefresh.mockReset();
    vi.mocked(resolveVerificationEmailIssue).mockReset();
    vi.mocked(resolveVerificationEmailIssue).mockResolvedValue({ kind: "ok" });
  });

  it("renders nothing for unknown status", () => {
    const { container } = renderStrip({ requestStatus: "UNKNOWN_STATE" });
    expect(container).toBeEmptyDOMElement();
  });

  it("renders SUBMITTED plain with accessible list, 2x2 mobile grid, and no detour", () => {
    const { container } = renderStrip();

    const list = screen.getByRole("list", { name: "Fortschritt" });
    expect(list.tagName).toBe("OL");
    expect(list).toHaveClass("grid-cols-2", "sm:grid-cols-4");

    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(4);
    expect(items[0]).toHaveAttribute("aria-current", "step");
    expect(items[0]).toHaveTextContent("AKTUELL");
    expect(items[0]).toHaveTextContent("Eingereicht");
    expect(items[1]).not.toHaveAttribute("aria-current");
    expect(items[1]).toHaveTextContent("SCHRITT 2");
    expect(items[1]).toHaveClass("text-[rgba(21,21,21,0.60)]");

    expect(container.querySelector("svg")).toBeNull();
    expect(screen.queryByRole("note")).toBeNull();
    expect(container.querySelector("details")).toBeNull();

    expect(screen.getByText("Wartet auf Klick des Nutzers")).toBeInTheDocument();
    expect(
      screen.getByText(/Kein Klick\? Neuen Link erzeugen und per Hand schicken/),
    ).toBeInTheDocument();
  });

  it("renders open 'E-Mail fehlt' detour with desktop-only L-curve SVG and resolves via action", async () => {
    const user = userEvent.setup();
    const { container } = renderStrip({
      verificationEmailIssue: {
        id: ISSUE_ID,
        reportedAt: "2026-12-16T21:50:00.000Z",
        resolvedAt: null,
        resolvedBy: null,
      },
    });

    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("width", "22");
    expect(svg).toHaveAttribute("height", "28");
    expect(svg).toHaveClass("hidden", "sm:block", "ml-[14px]");

    const path = svg?.querySelector("path");
    expect(path).toHaveAttribute("d", "M1 0 V14 Q1 22 9 22 H21");
    expect(path).toHaveAttribute("stroke", "#d97706");
    expect(path).toHaveAttribute("stroke-width", "1.5");
    expect(path).toHaveAttribute("stroke-linecap", "round");

    const note = screen.getByRole("note");
    expect(note).toHaveTextContent("E-Mail fehlt · gemeldet am 16.12.2026 um 22:50");
    expect(note).toHaveTextContent(
      "Du bist dran: Neuen Link erzeugen und per Hand an den Nutzer schicken",
    );
    expect(screen.queryByText("Wartet auf Klick des Nutzers")).toBeNull();

    const resolveButton = screen.getByRole("button", {
      name: "✓ Als erledigt markieren",
    });
    expect(resolveButton).toHaveClass("shadow-none");
    await user.click(resolveButton);

    await waitFor(() =>
      expect(resolveVerificationEmailIssue).toHaveBeenCalledWith(
        REQUEST_ID,
        ISSUE_ID,
      ),
    );
    expect(mockRefresh).toHaveBeenCalledTimes(1);
  });

  it("shows error alert when resolving the open issue fails", async () => {
    const user = userEvent.setup();
    vi.mocked(resolveVerificationEmailIssue).mockResolvedValue({
      kind: "error",
      message: "Backend error",
    });

    renderStrip({
      verificationEmailIssue: {
        id: ISSUE_ID,
        reportedAt: "2026-12-16T21:50:00.000Z",
        resolvedAt: null,
        resolvedBy: null,
      },
    });

    await user.click(
      screen.getByRole("button", { name: "✓ Als erledigt markieren" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Das hat leider nicht geklappt. Die Meldung ist noch offen.",
    );
    expect(mockRefresh).not.toHaveBeenCalled();
  });

  it("renders resolved SUBMITTED pill with and without resolvedBy", () => {
    const { container, rerender } = renderStrip({
      verificationEmailIssue: {
        id: ISSUE_ID,
        reportedAt: "2026-12-16T21:50:00.000Z",
        resolvedAt: "2026-12-16T22:01:00.000Z",
        resolvedBy: "Lucas",
      },
    });

    expect(container.querySelector("svg path")).toHaveAttribute(
      "stroke",
      "#c98a2e",
    );
    expect(
      screen.getByText("✓ Nachgefasst · von Lucas am 16.12.2026 um 23:01"),
    ).toBeInTheDocument();
    expect(screen.getByText("Wartet auf Klick des Nutzers")).toBeInTheDocument();
    expect(
      screen.getByText(/Nachgefasst; Link wurde per Hand geschickt/),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Als erledigt markieren/ }),
    ).toBeNull();

    rerender(
      <ModerationProgressStrip
        reviewRequestId={REQUEST_ID}
        source={{
          requestStatus: "SUBMITTED",
          verificationEmailIssue: {
            id: ISSUE_ID,
            reportedAt: "2026-12-16T21:50:00.000Z",
            resolvedAt: "2026-12-16T22:01:00.000Z",
            resolvedBy: null,
          },
        }}
      />,
    );
    expect(
      screen.getByText("✓ Nachgefasst · am 16.12.2026 um 23:01"),
    ).toBeInTheDocument();
  });

  it("renders EMAIL_VERIFIED history as a collapsible group with rotating chevron", () => {
    const { container } = renderStrip({
      requestStatus: "EMAIL_VERIFIED",
      verificationEmailIssue: {
        id: ISSUE_ID,
        reportedAt: "2026-12-16T21:50:00.000Z",
        resolvedAt: "2026-12-16T22:06:00.000Z",
        resolvedBy: "Lucas",
      },
    });

    const details = container.querySelector("details");
    expect(details).toHaveClass("group");
    expect(screen.getByText("✓ E-Mail fehlt · erledigt")).toBeInTheDocument();
    const detailsText = screen.getByText(
      "Gemeldet am 16.12.2026 um 22:50 · Erledigt am 16.12.2026 um 23:06 von Lucas",
    );
    expect(detailsText).toBeInTheDocument();
    expect(detailsText).toHaveClass("text-[rgba(21,21,21,0.64)]");

    const chevron = details?.querySelector("summary svg");
    expect(chevron).toHaveClass(
      "group-open:rotate-180",
      "motion-reduce:transition-none",
    );

    const connectorSvg = container.querySelector("svg[width='22']");
    expect(connectorSvg).toHaveClass("hidden", "sm:block");
    expect(connectorSvg?.querySelector("path")).toHaveAttribute(
      "stroke",
      "#c98a2e",
    );

    expect(
      screen.getByText("Du bist dran: Zugehörigkeit prüfen"),
    ).toBeInTheDocument();
  });

  it("renders AFFILIATION_VERIFIED as 4 blocks with step 3 active", () => {
    renderStrip({ requestStatus: "AFFILIATION_VERIFIED" });

    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(4);
    expect(items[2]).toHaveAttribute("aria-current", "step");
    expect(items[2]).toHaveTextContent("Zugehörigkeit geprüft");
    expect(
      screen.getByText("Du bist dran: Entscheidung treffen"),
    ).toBeInTheDocument();
  });

  it("renders APPROVED as 5 blocks with 5th block spanning 2 cols on mobile", () => {
    renderStrip({
      requestStatus: "APPROVED",
      publishAtDate: "2026-12-20T09:00:00.000Z",
    });

    const list = screen.getByRole("list", { name: "Fortschritt" });
    expect(list).toHaveClass("grid-cols-2", "sm:grid-cols-5");

    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(5);
    expect(items[3]).toHaveAttribute("aria-current", "step");
    expect(items[3]).toHaveTextContent("OPTIONAL · AKTUELL");
    expect(items[3]).toHaveTextContent("Freigegeben");
    expect(items[4]).toHaveClass("col-span-2", "sm:col-span-1");
    expect(items[4]).toHaveTextContent("SCHRITT 5");
    expect(
      screen.getByText("Geplant: Veröffentlichung am 20.12.2026"),
    ).toBeInTheDocument();
  });

  it("renders direct PUBLISHED (4 blocks) and scheduled PUBLISHED (5 blocks with Freigegeben done)", () => {
    const { rerender } = renderStrip({
      requestStatus: "PUBLISHED",
      publishAtDate: null,
    });

    let items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(4);
    expect(items[3]).toHaveAttribute("aria-current", "step");
    expect(items[3]).toHaveTextContent("✓ LIVE");
    expect(items[3]).toHaveTextContent("Veröffentlicht");
    expect(screen.queryByText("Freigegeben")).toBeNull();

    rerender(
      <ModerationProgressStrip
        reviewRequestId={REQUEST_ID}
        source={{
          requestStatus: "PUBLISHED",
          publishAtDate: "2026-12-20T09:00:00.000Z",
          verificationEmailIssue: null,
        }}
      />,
    );

    const list = screen.getByRole("list", { name: "Fortschritt" });
    expect(list).toHaveClass("grid-cols-2", "sm:grid-cols-5");
    items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(5);
    expect(items[3]).toHaveTextContent("✓ ERLEDIGT");
    expect(items[3]).toHaveTextContent("Freigegeben");
    expect(items[4]).toHaveAttribute("aria-current", "step");
    expect(items[4]).toHaveTextContent("✓ LIVE");
    expect(items[4]).toHaveClass("col-span-2", "sm:col-span-1");
  });

  it("renders REJECTED with Abgelehnt replacing step 4", () => {
    renderStrip({ requestStatus: "REJECTED" });

    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(4);
    expect(items[3]).toHaveAttribute("aria-current", "step");
    expect(items[3]).toHaveTextContent("✕ ABGELEHNT");
    expect(items[3]).toHaveTextContent("Abgelehnt");
    expect(screen.queryByText("Veröffentlicht")).toBeNull();
    expect(
      screen.getByText(/Anfrage wurde abgeschlossen und wird nicht veröffentlicht\./),
    ).toBeInTheDocument();
  });

  it("renders 4 neutral skeleton blocks with no spinners", () => {
    const { container } = render(<ModerationProgressStripSkeleton />);
    const grid = container.firstElementChild;
    expect(grid).toHaveClass("grid-cols-2", "sm:grid-cols-4");
    const blocks = grid?.children ?? [];
    expect(blocks).toHaveLength(4);
    for (const block of blocks) {
      expect(block).toHaveClass("bg-white", "border-[#e5e0d5]");
    }
    expect(container.querySelector("[role='status']")).toBeNull();
  });
});
