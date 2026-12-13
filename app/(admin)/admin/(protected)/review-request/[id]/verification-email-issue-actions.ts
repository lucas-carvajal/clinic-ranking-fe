"use server";

import { revalidatePath } from "next/cache";

import { requireAdminUser } from "@/lib/admin/require-admin-user";
import { ApiError } from "@/lib/api/errors";
import { serverPost } from "@/lib/api/server";
import { verificationEmailIssueSchema } from "@/lib/contracts/admin.schema";

export type VerificationEmailIssueActionResult =
  | { kind: "ok" }
  | { kind: "open_issue_exists" }
  | { kind: "error"; message: string };

function isOpenIssueExists(error: ApiError): boolean {
  const { status, code, message } = error.normalized;
  return status === 409 && (code === "open_issue_exists" || message === "open_issue_exists");
}

async function postIssueAction(
  reviewRequestId: string,
  issueId: string,
  action: "resolve" | "unresolve",
): Promise<VerificationEmailIssueActionResult> {
  if (!issueId) {
    return { kind: "error", message: "Ungültige Anfrage." };
  }

  await requireAdminUser(`/admin/review-request/${reviewRequestId}`);

  try {
    await serverPost(`/admin/verification-email-issues/${issueId}/${action}`, undefined, {
      responseSchema: verificationEmailIssueSchema,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      if (action === "unresolve" && isOpenIssueExists(error)) {
        revalidatePath(`/admin/review-request/${reviewRequestId}`);
        revalidatePath("/admin/review-requests");
        return { kind: "open_issue_exists" };
      }
      const { status, message } = error.normalized;
      if (status === 401 || status === 403) {
        return {
          kind: "error",
          message:
            "Nicht autorisiert oder Sitzung abgelaufen. Bitte erneut anmelden und die Aktion wiederholen.",
        };
      }
      return { kind: "error", message };
    }
    return { kind: "error", message: "Unerwarteter Fehler." };
  }

  revalidatePath(`/admin/review-request/${reviewRequestId}`);
  revalidatePath("/admin/review-requests");
  return { kind: "ok" };
}

export async function resolveVerificationEmailIssue(
  reviewRequestId: string,
  issueId: string,
): Promise<VerificationEmailIssueActionResult> {
  return postIssueAction(reviewRequestId, issueId, "resolve");
}

export async function unresolveVerificationEmailIssue(
  reviewRequestId: string,
  issueId: string,
): Promise<VerificationEmailIssueActionResult> {
  return postIssueAction(reviewRequestId, issueId, "unresolve");
}
