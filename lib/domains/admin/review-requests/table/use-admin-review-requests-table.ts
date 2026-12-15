"use client";

import { useMemo } from "react";

import { adminReviewRequestColumns } from "@/lib/domains/admin/review-requests/table/columns";
import { getCoreRowModel, useReactTable } from "@/lib/table/createTable";

import type { AdminReviewRequestRow } from "./row";

export function useAdminReviewRequestsTable(data: AdminReviewRequestRow[]) {
  const columns = useMemo(() => adminReviewRequestColumns, []);

  return useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
    manualPagination: true,
  });
}
