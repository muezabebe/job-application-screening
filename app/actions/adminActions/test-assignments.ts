"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { CompetencyTestStatus } from "@prisma/client";
import { requireAdmin } from "./_lib/auth";
import { getErrorMessage } from "./_lib/errors";

interface AssignTestInput {
  testId: string;
  applicationIds: string[];
}

// Return only applicants who applied for a job connected to this test.
// The test must already be published, and existing assignments are excluded.
export async function getEligibleApplicants(testId: string) {
  await requireAdmin();

  const validTestId =
    typeof testId === "string" ? testId.trim() : "";

  if (!validTestId) {
    throw new Error("A valid competency test ID is required.");
  }

  const test = await prisma.competencyTest.findUnique({
    where: { id: validTestId },
    select: {
      id: true,
      status: true,
      jobs: {
        select: { id: true },
      },
    },
  });

  if (!test) {
    throw new Error("Competency test not found.");
  }

  if (test.status !== CompetencyTestStatus.PUBLISHED) {
    throw new Error("Only published tests can be assigned.");
  }

  const jobIds = test.jobs.map((job) => job.id);

  if (jobIds.length === 0) {
    return [];
  }

  return prisma.application.findMany({
    where: {
      jobId: { in: jobIds },
      testAssignments: {
        none: {
          testId: validTestId,
        },
      },
    },
    select: {
      id: true,
      candidate: {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      },
      job: {
        select: {
          id: true,
          title: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

// Assign a published test to selected applications.
// Eligibility is checked again inside the transaction so that a client
// cannot submit application IDs belonging to unrelated job postings.
export async function assignCompetencyTest(input: AssignTestInput) {
  try {
    await requireAdmin();

    const testId =
      typeof input?.testId === "string" ? input.testId.trim() : "";

    if (!testId) {
      throw new Error("A valid competency test ID is required.");
    }

    if (
      !Array.isArray(input?.applicationIds) ||
      input.applicationIds.length === 0
    ) {
      throw new Error("Select at least one applicant.");
    }

    const applicationIds = [
      ...new Set(
        input.applicationIds
          .filter((id): id is string => typeof id === "string")
          .map((id) => id.trim())
          .filter(Boolean)
      ),
    ];

    if (applicationIds.length === 0) {
      throw new Error("Select at least one valid applicant.");
    }

    if (applicationIds.length !== input.applicationIds.length) {
      throw new Error("The selected applicant list contains invalid entries.");
    }

    await prisma.$transaction(async (tx) => {
      const test = await tx.competencyTest.findUnique({
        where: { id: testId },
        select: {
          id: true,
          status: true,
          jobs: {
            select: { id: true },
          },
        },
      });

      if (!test) {
        throw new Error("Competency test not found.");
      }

      if (test.status !== CompetencyTestStatus.PUBLISHED) {
        throw new Error("Only published tests can be assigned.");
      }

      const jobIds = test.jobs.map((job) => job.id);

      if (jobIds.length === 0) {
        throw new Error("No job postings are connected to this test.");
      }

      const eligibleApplications = await tx.application.findMany({
        where: {
          id: { in: applicationIds },
          jobId: { in: jobIds },
          testAssignments: {
            none: { testId },
          },
        },
        select: { id: true },
      });

      if (eligibleApplications.length !== applicationIds.length) {
        throw new Error(
          "One or more selected applicants are not eligible or have already been assigned."
        );
      }

      const result = await tx.testAssignment.createMany({
        data: eligibleApplications.map((application) => ({
          testId,
          applicationId: application.id,
        })),
        skipDuplicates: true,
      });

      if (result.count !== eligibleApplications.length) {
        throw new Error(
          "Some assignments could not be created. Refresh the page and try again."
        );
      }
    });

    revalidatePath("/admin/competency-test");
    revalidatePath(`/admin/competency-test/${testId}`);
    revalidatePath("/admin/applications");

    return {
      success: true,
      message: "Competency test assigned successfully.",
    };
  } catch (error) {
    console.error("Failed to assign competency test:", error);

    return {
      success: false,
      message: getErrorMessage(
        error,
        "Failed to assign competency test."
      ),
    };
  }
}
