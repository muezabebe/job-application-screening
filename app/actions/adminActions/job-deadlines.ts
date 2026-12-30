"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "./_lib/auth";
import { getErrorMessage } from "./_lib/errors";
import { nonNegativeInteger, parseDeadline } from "./_lib/form";
import { refreshJobPages } from "./_lib/revalidate";
import type { FormState } from "./types";

// SET DEADLINE BY DATE; null clears the deadline.
export async function adminSetJobDeadlineDate(
  jobId: string,
  dateString: string | null
): Promise<FormState> {
  try {
    await requireAdmin();

    if (!jobId?.trim()) {
      throw new Error("A valid job ID is required.");
    }

    await prisma.jobPosting.update({
      where: { id: jobId },
      data: {
        deadline: parseDeadline(dateString),
      },
    });

    refreshJobPages();

    return { success: true, error: null };
  } catch (error) {
    console.error("Failed to set job deadline:", error);

    return {
      success: false,
      error: getErrorMessage(error, "Failed to set deadline."),
    };
  }
}

// SET DEADLINE BY DAYS; zero clears the deadline.
export async function adminSetJobDeadlineDays(
  jobId: string,
  days: number
): Promise<FormState> {
  try {
    await requireAdmin();

    if (!jobId?.trim()) {
      throw new Error("A valid job ID is required.");
    }

    const validDays = nonNegativeInteger(days, "Days");

    let deadline: Date | null = null;

    if (validDays > 0) {
      deadline = new Date();
      deadline.setDate(deadline.getDate() + validDays);
    }

    await prisma.jobPosting.update({
      where: { id: jobId },
      data: { deadline },
    });

    refreshJobPages();

    return { success: true, error: null };
  } catch (error) {
    console.error("Failed to set job deadline by days:", error);

    return {
      success: false,
      error: getErrorMessage(error, "Failed to set deadline."),
    };
  }
}

// ARCHIVE EXPIRED JOBS
export async function adminArchiveExpiredJobs(): Promise<FormState> {
  try {
    await requireAdmin();

    await prisma.jobPosting.updateMany({
      where: {
        deadline: { lt: new Date() },
        isHidden: false,
      },
      data: { isHidden: true },
    });

    refreshJobPages();

    return { success: true, error: null };
  } catch (error) {
    console.error("Failed to archive expired jobs:", error);

    return {
      success: false,
      error: getErrorMessage(
        error,
        "Failed to archive expired jobs."
      ),
    };
  }
}
