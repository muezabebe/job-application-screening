"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { ApplicationStatus, MatchRating } from "@prisma/client";
import { requireAdmin } from "./_lib/auth";
import { getErrorMessage } from "./_lib/errors";
import type { ActionResult, FormState } from "./types";

// UPDATE APPLICATION STATUS
export async function adminUpdateApplicationStatus(
  applicationId: string,
  status: string | ApplicationStatus
): Promise<FormState> {
  try {
    await requireAdmin();

    if (!applicationId?.trim()) {
      throw new Error("A valid application ID is required.");
    }

    if (
      typeof status !== "string" ||
      !Object.values(ApplicationStatus).includes(
        status as ApplicationStatus
      )
    ) {
      throw new Error("Invalid application status.");
    }

    await prisma.application.update({
      where: { id: applicationId },
      data: {
        status: status as ApplicationStatus,
      },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/applications");

    return { success: true, error: null };
  } catch (error) {
    console.error("Failed to update application status:", error);

    return {
      success: false,
      error: getErrorMessage(
        error,
        "Failed to update application status."
      ),
    };
  }
}

// DELETE APPLICATION
export async function adminDeleteApplication(
  applicationId: string
): Promise<FormState> {
  try {
    await requireAdmin();

    if (!applicationId?.trim()) {
      throw new Error("A valid application ID is required.");
    }

    await prisma.application.delete({
      where: { id: applicationId },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/applications");

    return { success: true, error: null };
  } catch (error) {
    console.error("Failed to delete application:", error);

    return {
      success: false,
      error: getErrorMessage(
        error,
        "Failed to delete application."
      ),
    };
  }
}

// UPDATE OR CREATE THE MANUAL TECHNICAL / BEHAVIORAL SCORE.
export async function updateApplicationScore(
  applicationId: string,
  fieldName: "technicalScore" | "behavioralScore",
  value: number | null
): Promise<ActionResult<undefined>> {
  try {
    await requireAdmin();

    if (!applicationId?.trim()) {
      throw new Error("A valid application ID is required.");
    }

    if (
      fieldName !== "technicalScore" &&
      fieldName !== "behavioralScore"
    ) {
      throw new Error("Invalid score field.");
    }

    if (
      value !== null &&
      (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < 0 ||
        value > 100
      )
    ) {
      throw new Error("Score must be between 0 and 100.");
    }

    const scoreField =
      fieldName === "technicalScore"
        ? { technicalScore: value }
        : { behavioralScore: value };

    await prisma.scoreResult.upsert({
      where: { applicationId },

      update: scoreField,

      create: {
        applicationId,
        ...scoreField,
        matchRating: MatchRating.MEDIUM,
        skillsMatched: [],
        missingSkills: [],
        summary:
          "Manual profile metrics initialized by reviewer.",
      },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/applications");

    return { success: true };
  } catch (error) {
    console.error("Failed to update application score:", error);

    return {
      success: false,
      error: getErrorMessage(
        error,
        "Failed to update application score."
      ),
    };
  }
}
