"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "./_lib/auth";
import { getErrorMessage } from "./_lib/errors";
import { parseJobForm } from "./_lib/form";
import { refreshJobPages } from "./_lib/revalidate";
import type { FormState } from "./types";

// CREATE
export async function adminCreateJobPosting(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  try {
    await requireAdmin();

    await prisma.jobPosting.create({
      data: parseJobForm(formData),
    });

    refreshJobPages();

    return { success: true, error: null };
  } catch (error) {
    console.error("Failed to create job posting:", error);

    return {
      success: false,
      error: getErrorMessage(error, "Failed to publish job."),
    };
  }
}

// READ ONE
export async function adminGetJobPostingById(jobId: string) {
  try {
    await requireAdmin();

    if (!jobId?.trim()) return null;

    return await prisma.jobPosting.findUnique({
      where: { id: jobId },
    });
  } catch (error) {
    console.error("Failed to fetch job posting:", error);
    return null;
  }
}

// UPDATE
export async function adminUpdateJobPosting(
  jobId: string,
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  try {
    await requireAdmin();

    if (!jobId?.trim()) {
      throw new Error("A valid job ID is required.");
    }

    await prisma.jobPosting.update({
      where: { id: jobId },
      data: parseJobForm(formData),
    });

    refreshJobPages();

    return { success: true, error: null };
  } catch (error) {
    console.error("Failed to update job posting:", error);

    return {
      success: false,
      error: getErrorMessage(error, "Failed to update job."),
    };
  }
}

// DELETE
export async function adminDeleteJobPosting(
  jobId: string
): Promise<FormState> {
  try {
    await requireAdmin();

    if (!jobId?.trim()) {
      throw new Error("A valid job ID is required.");
    }

    await prisma.jobPosting.delete({
      where: { id: jobId },
    });

    refreshJobPages();

    return { success: true, error: null };
  } catch (error) {
    console.error("Failed to delete job posting:", error);

    return {
      success: false,
      error: getErrorMessage(error, "Failed to delete job."),
    };
  }
}

// HIDE / UNHIDE
export async function adminToggleJobVisibility(
  jobId: string,
  isHidden: boolean
): Promise<FormState> {
  try {
    await requireAdmin();

    if (!jobId?.trim()) {
      throw new Error("A valid job ID is required.");
    }

    if (typeof isHidden !== "boolean") {
      throw new Error("Invalid visibility value.");
    }

    await prisma.jobPosting.update({
      where: { id: jobId },
      data: { isHidden },
    });

    refreshJobPages();

    return { success: true, error: null };
  } catch (error) {
    console.error("Failed to change job visibility:", error);

    return {
      success: false,
      error: getErrorMessage(
        error,
        "Failed to change visibility."
      ),
    };
  }
}
