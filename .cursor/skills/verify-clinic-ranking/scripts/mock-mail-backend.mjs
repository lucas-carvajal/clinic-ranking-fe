#!/usr/bin/env node
import http from "node:http";
import { randomUUID } from "node:crypto";
import { URL } from "node:url";

const HOST = process.env.CLINIC_RANKING_VERIFY_MOCK_HOST || "127.0.0.1";
const PORT = Number(process.env.CLINIC_RANKING_VERIFY_MOCK_PORT || 18080);
const COOKIE = "admin_auth_token=mail-1-mock; Path=/; HttpOnly; SameSite=Lax";

const ID = {
  openIssue: "550e8400-e29b-41d4-a716-446655440101",
  doneIssue: "550e8400-e29b-41d4-a716-446655440102",
  historyIssue: "550e8400-e29b-41d4-a716-446655440103",
  autoCloseIssue: "550e8400-e29b-41d4-a716-446655440104",
  openReview: "550e8400-e29b-41d4-a716-446655440201",
  doneReview: "550e8400-e29b-41d4-a716-446655440202",
  plainReview: "550e8400-e29b-41d4-a716-446655440203",
  historyReview: "550e8400-e29b-41d4-a716-446655440204",
  affiliationReview: "550e8400-e29b-41d4-a716-446655440205",
  approvedReview: "550e8400-e29b-41d4-a716-446655440206",
  publishedReview: "550e8400-e29b-41d4-a716-446655440207",
  rejectedReview: "550e8400-e29b-41d4-a716-446655440208",
};

const SUBMIT_FIELDS = {
  state: "Bayern",
  city: "München",
  hospital: "Klinikum Innenstadt",
  specialty: "Innere Medizin",
  isCustomState: false,
  isCustomCity: false,
  isCustomHospital: false,
  isCustomSpecialty: false,
  yearOfTraining: 3,
  yearAtHospital: 2,
  homeUniversity: "LMU",
  trainingHospitalChanged: false,
  rotations: ["generalWard"],
  otherRotations: "",
  surgeryRoles: ["firstAssist"],
  surgeryComplexProcedures: false,
  surgeryTimePercentage: 20,
  ownDiagnosticsExecution: true,
  diagnosticsTimePercentage: 25,
  trainingQuality: ["structuredOnboarding"],
  workStructure: ["structuredTrainingProgram"],
  averageTrainingTimeYears: 6,
  workAtmosphere: ["niceColleagues"],
  weeklyHours: 50,
  contractualHours: 42,
  overtimeCompensationType: null,
  correctOvertimeLogging: true,
  onCallShiftsPerMonth: 3,
  gradeTheoreticalKnowledge: 2,
  gradePracticalKnowledge: 2,
  gradeAtmosphere: 3,
  gradeFacilities: 2,
  gradeWorkingConditions: 3,
  gradeFamilyFriendliness: 4,
  totalGrade: 3,
  wouldRecommendHospital: true,
  textReviewTraining: "Solide Weiterbildung.",
  textReviewApplication: "Online-Bewerbung.",
  email: "arzt@example.com",
};

const issues = new Map();
const reviews = new Map();
const detailOnlyReviews = new Map();

function issueRecord(id, reviewRequestId, resolvedAt, resolvedBy) {
  return {
    id,
    reviewRequestId,
    reportedAt: "2026-12-13T11:16:00.000Z",
    resolvedAt,
    resolvedBy,
  };
}

function addReview(id, hospital, issueId) {
  reviews.set(id, {
    id,
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-01T10:00:00.000Z",
    requestStatus: "SUBMITTED",
    ...SUBMIT_FIELDS,
    hospital,
    verificationEmailIssue: issueId ? issues.get(issueId) : null,
  });
}

function addDetailOnly(id, hospital, fields) {
  detailOnlyReviews.set(id, {
    id,
    createdAt: "2026-12-16T21:44:00.000Z",
    updatedAt: "2026-12-16T22:06:00.000Z",
    requestStatus: "SUBMITTED",
    ...SUBMIT_FIELDS,
    hospital,
    verificationEmailIssue: null,
    ...fields,
  });
}

function seed() {
  issues.set(
    ID.openIssue,
    issueRecord(ID.openIssue, ID.openReview, null, null),
  );
  issues.set(
    ID.doneIssue,
    issueRecord(ID.doneIssue, ID.doneReview, "2026-12-13T12:00:00.000Z", "verify-admin"),
  );
  issues.set(ID.historyIssue, {
    id: ID.historyIssue,
    reviewRequestId: ID.historyReview,
    reportedAt: "2026-12-16T21:50:00.000Z",
    resolvedAt: "2026-12-16T22:10:00.000Z",
    resolvedBy: "verify-admin",
  });
  issues.set(ID.autoCloseIssue, {
    id: ID.autoCloseIssue,
    reviewRequestId: ID.affiliationReview,
    reportedAt: "2026-12-16T21:50:00.000Z",
    resolvedAt: "2026-12-16T22:00:00.000Z",
    resolvedBy: null,
  });

  for (let i = 1; i <= 18; i += 1) {
    const n = String(i).padStart(2, "0");
    addReview(`550e8400-e29b-41d4-a716-4466554403${n}`, `Füllklinik ${n}`, null);
  }
  addReview(ID.doneReview, "Klinikum Schwabing", ID.doneIssue);
  addReview(ID.plainReview, "Uniklinik Augsburg", null);
  addReview(ID.openReview, "Klinikum Innenstadt", ID.openIssue);

  addDetailOnly(ID.historyReview, "Klinikum Rechts der Isar", {
    requestStatus: "EMAIL_VERIFIED",
    verificationEmailIssue: issues.get(ID.historyIssue),
  });
  addDetailOnly(ID.affiliationReview, "Klinikum Großhadern", {
    requestStatus: "AFFILIATION_VERIFIED",
    verificationEmailIssue: issues.get(ID.autoCloseIssue),
  });
  addDetailOnly(ID.approvedReview, "Klinikum Bogenhausen", {
    requestStatus: "APPROVED",
    publishAtDate: "2027-01-15T00:00:00.000Z",
  });
  addDetailOnly(ID.publishedReview, "Klinikum Passau", {
    requestStatus: "PUBLISHED",
    publishAtDate: "2026-12-10T00:00:00.000Z",
  });
  addDetailOnly(ID.rejectedReview, "Klinikum Rosenheim", {
    requestStatus: "REJECTED",
  });
}

seed();

function json(res, status, body, extraHeaders = {}) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(payload),
    "cache-control": "no-store",
    ...extraHeaders,
  });
  res.end(payload);
}

function apiError(res, status, code, message) {
  json(res, status, { status, code, message, error: code, details: null });
}

function hasAdminCookie(req) {
  return (req.headers.cookie || "").includes("admin_auth_token=mail-1-mock");
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function openIssues() {
  return [...issues.values()].filter((issue) => issue.resolvedAt === null);
}

async function handle(req, res) {
  const url = new URL(req.url || "/", `http://${HOST}:${PORT}`);
  const { pathname } = url;
  const method = req.method || "GET";

  if (method === "GET" && pathname === "/health") {
    json(res, 200, { ok: true });
    return;
  }

  if (method === "POST" && pathname === "/auth/login") {
    json(res, 200, { username: "verify-admin", expiresAt: "2027-01-01T00:00:00.000Z" }, {
      "set-cookie": COOKIE,
    });
    return;
  }

  if (method === "GET" && pathname === "/admin/me") {
    if (!hasAdminCookie(req)) {
      apiError(res, 401, "unauthorized", "unauthorized");
      return;
    }
    json(res, 200, { loggedIn: true, username: "verify-admin" });
    return;
  }

  if (method === "POST" && pathname === "/reviews") {
    const body = await readJsonBody(req);
    json(res, 201, {
      id: randomUUID(),
      email: typeof body.email === "string" ? body.email : "arzt@example.com",
      verificationEmail: "sent",
      submittedAt: new Date().toISOString(),
    });
    return;
  }

  const reportMatch = /^\/review-requests\/([^/]+)\/verification-email-issues$/.exec(pathname);
  if (method === "POST" && reportMatch) {
    json(res, 201, issueRecord(randomUUID(), reportMatch[1], null, null));
    return;
  }

  if (method === "POST" && pathname === "/review-requests/verify") {
    const body = await readJsonBody(req);
    const token = typeof body.token === "string" ? body.token : "";
    if (token === "clinic-ranking-verify-ok") {
      json(res, 200, { ok: true });
      return;
    }
    if (token === "already_used") {
      apiError(res, 409, "already_used", "already_used");
      return;
    }
    if (token === "expired" || token === "invalid" || token === "wrong_status") {
      apiError(res, 400, token, token);
      return;
    }
    apiError(res, 400, "invalid", "invalid");
    return;
  }

  if (method === "GET" && pathname === "/admin/verification-email-issues") {
    json(res, 200, { data: openIssues() });
    return;
  }

  if (method === "GET" && pathname === "/admin/review-requests") {
    const page = Math.max(1, Number.parseInt(url.searchParams.get("page") || "1", 10) || 1);
    const requestedSize = Number.parseInt(url.searchParams.get("page_size") || "20", 10);
    const pageSize = Math.min(100, Math.max(1, Number.isFinite(requestedSize) ? requestedSize : 20));
    const all = [...reviews.values()].map((review) => ({
      id: review.id,
      requestStatus: review.requestStatus,
      dateTime: review.createdAt,
      state: review.state,
      city: review.city,
      hospital: review.hospital,
      specialty: review.specialty,
      totalGrade: review.totalGrade,
    }));
    const totalItems = all.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const start = (page - 1) * pageSize;
    json(res, 200, {
      data: all.slice(start, start + pageSize),
      pagination: {
        page,
        pageSize,
        totalItems,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    });
    return;
  }

  const detailMatch = /^\/admin\/review-requests\/([^/]+)$/.exec(pathname);
  if (method === "GET" && detailMatch) {
    const review = reviews.get(detailMatch[1]) ?? detailOnlyReviews.get(detailMatch[1]);
    if (!review) {
      apiError(res, 404, "not_found", "not found");
      return;
    }
    json(res, 200, review);
    return;
  }

  const linkMatch = /^\/admin\/review-requests\/([^/]+)\/verification-link$/.exec(pathname);
  if (method === "POST" && linkMatch) {
    json(res, 200, {
      url: `http://127.0.0.1/verify?token=generated-${linkMatch[1]}`,
    });
    return;
  }

  const resolveMatch = /^\/admin\/verification-email-issues\/([^/]+)\/resolve$/.exec(pathname);
  if (method === "POST" && resolveMatch) {
    const issue = issues.get(resolveMatch[1]);
    if (!issue) {
      apiError(res, 404, "not_found", "not found");
      return;
    }
    issue.resolvedAt = new Date().toISOString();
    issue.resolvedBy = "verify-admin";
    const review = reviews.get(issue.reviewRequestId);
    if (review) review.verificationEmailIssue = issue;
    json(res, 200, issue);
    return;
  }

  apiError(res, 404, "not_found", `no mock handler for ${method} ${pathname}`);
}

const server = http.createServer((req, res) => {
  handle(req, res).catch((error) => {
    apiError(res, 500, "BACKEND_ERROR", error instanceof Error ? error.message : "mock error");
  });
});

server.listen(PORT, HOST, () => {
  process.stdout.write(`ready http://${HOST}:${PORT}\n`);
});
