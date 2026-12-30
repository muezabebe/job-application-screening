"use server";

import { auth } from "@/app/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type { CandidateProfileInput } from "./types";

export async function updateCandidateProfile(
  data: CandidateProfileInput
) {
  try {
    // 1. Verify authentication
    const session = await auth();

    if (!session?.user?.id) {
      return {
        success: false,
        message: "Please sign in to update your profile.",
      };
    }

    // 2. Verify the current user's database account
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
      },
    });

    if (
      !user ||
      user.role !== "APPLICANT" ||
      user.status !== "ACTIVE"
    ) {
      return {
        success: false,
        message: "You are not authorized to update this profile.",
      };
    }

    // 3. Validate the submitted information
    const fullName = data.fullName?.trim();
    const phone = data.phone?.trim();
    const location = data.location?.trim();
    const department = data.department?.trim();
    const professionalTitle = data.professionalTitle?.trim();
    const bioSummary = data.bioSummary?.trim() || "";

    if (
      !fullName ||
      !phone ||
      !location ||
      !department ||
      !professionalTitle
    ) {
      return {
        success: false,
        message: "Please fill in all required fields.",
      };
    }

    if (
      fullName.length > 100 ||
      phone.length > 30 ||
      location.length > 150 ||
      department.length > 100 ||
      professionalTitle.length > 100 ||
      bioSummary.length > 2000
    ) {
      return {
        success: false,
        message: "One or more fields exceed the allowed length.",
      };
    }

    if (
      !Number.isInteger(data.yearsOfExperience) ||
      data.yearsOfExperience < 0 ||
      data.yearsOfExperience > 60
    ) {
      return {
        success: false,
        message: "Please enter a valid number of experience years.",
      };
    }

    // 4. Find only the candidate belonging to this user
    const candidate = await prisma.candidate.findFirst({
      where: {
        OR: [
          { userId: user.id },
          ...(user.email
            ? [{ email: user.email, userId: null }]
            : []),
        ],
      },
      select: {
        id: true,
        userId: true,
      },
    });

    if (!candidate) {
      return {
        success: false,
        message: "Candidate profile not found.",
      };
    }

    // 5. Update the candidate's own profile
    await prisma.candidate.update({
      where: {
        id: candidate.id,
      },
      data: {
        fullName,
        phone,
        location,
        department,
        professionalTitle,
        yearsOfExperience: data.yearsOfExperience,
        bioSummary,
        ...(candidate.userId === null
          ? { userId: user.id }
          : {}),
      },
    });

    // 6. Refresh the applications page
    revalidatePath("/applications");

    return {
      success: true,
      message: "Your profile has been updated successfully.",
    };
  } catch (error) {
    console.error("Update candidate profile error:", error);

    return {
      success: false,
      message: "Something went wrong while updating your profile.",
    };
  }
}
