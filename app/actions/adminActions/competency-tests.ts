"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { CompetencyTestStatus } from "@prisma/client";
import { requireAdmin } from "./_lib/auth";
import { getErrorMessage } from "./_lib/errors";
import type { ActionResult } from "./types";

// CREATE A COMPETENCY TEST AND CONNECT IT TO SELECTED JOB POSTINGS.
// Tests start as DRAFT. Applicants are assigned manually by an admin
// after the test is published.
export async function createCompetencyTest(data: {
  title: string;
  description: string;
  duration: number;
  jobIds: string[];
}): Promise<ActionResult<undefined>> {
  try {
    await requireAdmin();

    const title = data.title?.trim();
    const description = data.description?.trim() ?? "";
    const duration = Number(data.duration);
    const jobIds = [
      ...new Set(
        (Array.isArray(data.jobIds) ? data.jobIds : [])
          .filter((id): id is string => typeof id === "string")
          .map((id) => id.trim())
          .filter(Boolean)
      ),
    ];

    if (!title) {
      throw new Error("Test title is required.");
    }

    if (!Number.isInteger(duration) || duration < 1) {
      throw new Error("Duration must be a positive whole number.");
    }

    if (jobIds.length === 0) {
      throw new Error("Connect this test to at least one job posting.");
    }

    const matchingJobs = await prisma.jobPosting.findMany({
      where: { id: { in: jobIds } },
      select: { id: true },
    });

    if (matchingJobs.length !== jobIds.length) {
      throw new Error("One or more selected job postings could not be found.");
    }

    await prisma.competencyTest.create({
      data: {
        title,
        description: description || null,
        duration,
        status: CompetencyTestStatus.DRAFT,
        jobs: {
          connect: jobIds.map((id) => ({ id })),
        },
      },
    });

    revalidatePath("/admin/competency-test");
    revalidatePath("/admin");

    return { success: true };
  } catch (error) {
    console.error("Failed to create competency test:", error);

    return {
      success: false,
      error: getErrorMessage(error, "Failed to create competency test."),
    };
  }
}


// UPDATE TEST DETAILS, STATUS, AND CONNECTED JOB POSTINGS.
// The `jobs` relation is replaced with the selected job IDs.
export async function updateCompetencyTest(data: {
  id: string;
  title: string;
  description: string;
  duration: number;
  status: CompetencyTestStatus;
  jobIds: string[];
}): Promise<ActionResult<undefined>> {
  try {
    await requireAdmin();

    const id = data.id?.trim();
    const title = data.title?.trim();
    const description = data.description?.trim() ?? "";
    const jobIds = [
      ...new Set(
        (Array.isArray(data.jobIds) ? data.jobIds : [])
          .filter((jobId): jobId is string => typeof jobId === "string")
          .map((jobId) => jobId.trim())
          .filter(Boolean)
      ),
    ];

    if (!id) {
      throw new Error("Test ID is required.");
    }

    if (!title) {
      throw new Error("Test title is required.");
    }

    if (!Number.isInteger(data.duration) || data.duration < 1) {
      throw new Error("Duration must be a positive whole number.");
    }

    if (!Object.values(CompetencyTestStatus).includes(data.status)) {
      throw new Error("Invalid test status.");
    }

    if (jobIds.length === 0) {
      throw new Error("Connect this test to at least one job posting.");
    }

    const existingTest = await prisma.competencyTest.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingTest) {
      throw new Error("Competency test not found.");
    }

    const matchingJobs = await prisma.jobPosting.findMany({
      where: { id: { in: jobIds } },
      select: { id: true },
    });

    if (matchingJobs.length !== jobIds.length) {
      throw new Error("One or more selected job postings could not be found.");
    }

    await prisma.competencyTest.update({
      where: { id },
      data: {
        title,
        description: description || null,
        duration: data.duration,
        status: data.status,
        jobs: {
          set: jobIds.map((jobId) => ({ id: jobId })),
        },
      },
    });

    revalidatePath("/admin/competency-test");
    revalidatePath(`/admin/competency-test/${id}`);
    revalidatePath("/jobs");

    return { success: true };
  } catch (error) {
    console.error("Failed to update competency test:", error);

    return {
      success: false,
      error: getErrorMessage(error, "Failed to update competency test."),
    };
  }
}

// DELETE A TEST ONLY WHEN IT HAS NO APPLICANT ASSIGNMENTS.
export async function deleteCompetencyTest(
  testId: string
): Promise<ActionResult<undefined>> {
  try {
    await requireAdmin();

    if (!testId?.trim()) {
      throw new Error("A valid test ID is required.");
    }

    const test = await prisma.competencyTest.findUnique({
      where: { id: testId },
      select: { id: true },
    });

    if (!test) {
      throw new Error("Competency test not found.");
    }

    const assignmentCount = await prisma.testAssignment.count({
      where: { testId },
    });

    if (assignmentCount > 0) {
      throw new Error(
        "This test cannot be deleted because applicants have already been assigned to it. Archive it instead."
      );
    }

    await prisma.competencyTest.delete({
      where: { id: testId },
    });

    revalidatePath("/admin/competency-test");

    return { success: true };
  } catch (error) {
    console.error("Failed to delete competency test:", error);

    return {
      success: false,
      error: getErrorMessage(error, "Failed to delete competency test."),
    };
  }
}
