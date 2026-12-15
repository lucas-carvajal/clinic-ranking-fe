"use server";

import { revalidatePath } from "next/cache";

import { requireAdminUser } from "@/lib/admin/require-admin-user";
import { ApiError } from "@/lib/api/errors";
import { serverPost } from "@/lib/api/server";
import { verificationEmailIssueSchema } from "@/lib/contracts/admin.schema";

export type VerificationEmailIssueActionResult = { kind: "ok" } | { kind: "error"; message: string };

export async function resolveVerificationEmailIssue(
  reviewRequestId: string,
  issueId: string,
): Promise<VerificationEmailIssueActionResult> {
  if (!issueId) {
    return { kind: "error", message: "Ungültige Anfrage." };
  }

  await requireAdminUser(`/admin/review-request/${reviewRequestId}`);

  try {
    await serverPost(`/admin/verification-email-issues/${issueId}/resolve`, undefined, {
      responseSchema: verificationEmailIssueSchema,
    });
  } catch (error) {
    if (error instanceof ApiError) {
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
