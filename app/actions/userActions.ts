"use server";

import { auth } from "@/app/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { Prisma } from "@prisma/client";

export async function submitApplication(jobId: string, formData: FormData) {
  const session = await auth();

  if (!session?.user?.email) {
    return { error: "You must be signed in to submit an application." };
  }

  // 1. Extract Form Data
  const phone = (formData.get("phone") as string) || "";
  const location = (formData.get("location") as string) || "Not Specified";
  const department = (formData.get("department") as string) || "General";
  const professionalTitle =
    (formData.get("professionalTitle") as string) || "Applicant";

  const yearsOfExperience = parseInt(
    (formData.get("yearsOfExperience") as string) || "0",
    10,
  );

  const bioSummary = (formData.get("bioSummary") as string) || "";

  // 2. Parse extracted skills JSON array safely
  const skillsRaw = formData.get("extractedSkills") as string;
  let extractedSkills: string[] = [];

  if (skillsRaw) {
    try {
      const parsed = JSON.parse(skillsRaw);

      if (Array.isArray(parsed)) {
        extractedSkills = parsed.filter(
          (skill): skill is string => typeof skill === "string",
        );
      }
    } catch {
      extractedSkills = skillsRaw
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);
    }
  }

  // 3. Handle Binary File Upload
  const file = formData.get("documentsFile") as File | null;

  if (!file || file.size === 0) {
    return {
      error: "Please upload your merged PDF document (Resume + Certificates).",
    };
  }

  try {
    // 4. Fetch Job Posting
    const job = await prisma.jobPosting.findUnique({
      where: { id: jobId },
      select: {
        minYearsExp: true,
        title: true,
      },
    });

    if (!job) {
      return { error: "The targeted job posting could not be found." };
    }

    // 5. Server-side Experience Guard
    const requiredYears = job.minYearsExp ?? 0;

    if (yearsOfExperience < requiredYears) {
      return {
        error: `Application rejected: This position requires at least ${requiredYears} year${
          requiredYears === 1 ? "" : "s"
        } of experience.`,
      };
    }

    // 6. Find the actual database user
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        id: true,
        name: true,
      },
    });

    if (!user) {
      return {
        error: "Your user account could not be found. Please sign in again.",
      };
    }

    // 7. Fetch or create Candidate profile using userId
    let candidate = await prisma.candidate.findUnique({
      where: {
        userId: user.id,
      },
    });

    if (!candidate) {
      // Check whether a Candidate already exists with this email
      candidate = await prisma.candidate.findUnique({
        where: {
          email: session.user.email,
        },
      });

      if (candidate) {
        // Connect the existing Candidate to this User
        candidate = await prisma.candidate.update({
          where: {
            id: candidate.id,
          },
          data: {
            userId: user.id,
            phone,
            location,
            department,
            professionalTitle,
            yearsOfExperience,
            bioSummary,
          },
        });
      } else {
        // Create a new Candidate profile
        candidate = await prisma.candidate.create({
          data: {
            userId: user.id,
            fullName: user.name || session.user.name || "Applicant",
            email: session.user.email,
            phone,
            location,
            department,
            professionalTitle,
            yearsOfExperience,
            bioSummary,
          },
        });
      }
    } else {
      // Update the existing Candidate profile
      candidate = await prisma.candidate.update({
        where: {
          id: candidate.id,
        },
        data: {
          email: session.user.email,
          phone: phone || candidate.phone,
          location: location || candidate.location,
          department: department || candidate.department,
          professionalTitle: professionalTitle || candidate.professionalTitle,
          yearsOfExperience,
          bioSummary: bioSummary || candidate.bioSummary,
        },
      });
    }

    // 8. Check whether this candidate already applied for this job
    const existingApplication = await prisma.application.findFirst({
      where: {
        jobId,
        candidateId: candidate.id,
      },
      select: {
        id: true,
      },
    });

    if (existingApplication) {
      return {
        error: "You have already applied for this job posting.",
      };
    }

    // 9. Write file to public/uploads directory
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadsDir = path.join(process.cwd(), "public", "uploads");

    await mkdir(uploadsDir, { recursive: true });

    const fileName = `${Date.now()}-${file.name.replace(
      /[^a-zA-Z0-9.-]/g,
      "_",
    )}`;

    const filePath = path.join(uploadsDir, fileName);

    await writeFile(filePath, buffer);

    const documentsUrl = `/uploads/${fileName}`;

    // 10. Create Application record
    await prisma.application.create({
      data: {
        jobId,
        candidateId: candidate.id,
        documentsUrl,
        yearsOfExperience,
        extractedSkills,
        status: "SUBMITTED",
      },
    });

    // 11. Revalidate applications page
    revalidatePath("/applications");

    return { success: true };
  } catch (error: unknown) {
    console.error("Application submission error:", error);

    // Handle Prisma unique constraint errors separately.
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        console.error("Unique constraint details:", error.meta);

        return {
          error:
            "A database record already exists with one of the required unique values. Please check the server terminal for details.",
        };
      }
    }

    return {
      error:
        error instanceof Error
          ? error.message
          : "Failed to submit application. Please try again.",
    };
  }
}


//Applicant update profile

export interface CandidateProfileInput {
  fullName: string;
  phone: string;
  location: string;
  department: string;
  professionalTitle: string;
  yearsOfExperience: number;
  bioSummary: string;
}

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


//Fetching Applicant Test Assignments

async function getAuthorizedAssignment(assignmentId: string) {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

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
    return null;
  }

  const candidate = await prisma.candidate.findFirst({
    where: {
      OR: [
        { userId: user.id },
        ...(user.email
          ? [{ email: user.email, userId: null }]
          : []),
      ],
    },
    select: { id: true },
  });

  if (!candidate) return null;

  const assignment = await prisma.testAssignment.findFirst({
    where: {
      id: assignmentId,
      application: {
        candidateId: candidate.id,
      },
    },
    include: {
      test: {
        select: {
          duration: true,
          status: true,
        },
      },
    },
  });

  return assignment;
}

function getExpiryTime(
  startedAt: Date,
  duration: number,
  assignmentDeadline: Date | null
) {
  const durationExpiry = new Date(
    startedAt.getTime() + duration * 60 * 1000
  );

  if (
    assignmentDeadline &&
    assignmentDeadline.getTime() < durationExpiry.getTime()
  ) {
    return assignmentDeadline;
  }

  return durationExpiry;
}

export async function saveTestAnswer(data: {
  assignmentId: string;
  questionId: string;
  selectedOptionId?: string | null;
  responseText?: string;
}) {
  try {
    const assignment = await getAuthorizedAssignment(data.assignmentId);

    if (
      !assignment ||
      assignment.status !== "IN_PROGRESS" ||
      assignment.test.status !== "PUBLISHED" ||
      !assignment.startedAt
    ) {
      return {
        success: false,
        message: "This test is not available for answering.",
      };
    }

    const expiresAt = getExpiryTime(
      assignment.startedAt,
      assignment.test.duration,
      assignment.deadline
    );

    if (Date.now() >= expiresAt.getTime()) {
      await prisma.testAssignment.update({
        where: { id: assignment.id },
        data: { status: "EXPIRED" },
      });

      return {
        success: false,
        message: "The test time has expired.",
      };
    }

    const question = await prisma.testQuestion.findFirst({
      where: {
        id: data.questionId,
        testId: assignment.testId,
      },
      select: {
        id: true,
        type: true,
      },
    });

    if (!question) {
      return {
        success: false,
        message: "Invalid test question.",
      };
    }

    let selectedOptionId: string | null = null;
    let responseText: string | null = null;

    if (
      question.type === "MULTIPLE_CHOICE" ||
      question.type === "TRUE_FALSE"
    ) {
      if (!data.selectedOptionId) {
        return {
          success: false,
          message: "Please select an answer.",
        };
      }

      const option = await prisma.testOption.findFirst({
        where: {
          id: data.selectedOptionId,
          questionId: question.id,
        },
        select: { id: true },
      });

      if (!option) {
        return {
          success: false,
          message: "Invalid answer option.",
        };
      }

      selectedOptionId = option.id;
    } else {
      if (typeof data.responseText !== "string") {
        return {
          success: false,
          message: "Please provide a written answer.",
        };
      }

      if (data.responseText.length > 10000) {
        return {
          success: false,
          message: "Your answer is too long.",
        };
      }

      responseText = data.responseText;
    }

    await prisma.testAnswer.upsert({
      where: {
        assignmentId_questionId: {
          assignmentId: assignment.id,
          questionId: question.id,
        },
      },
      create: {
        assignmentId: assignment.id,
        questionId: question.id,
        selectedOptionId,
        responseText,
      },
      update: {
        selectedOptionId,
        responseText,
      },
    });

    return {
      success: true,
      message: "Answer saved.",
    };
  } catch (error) {
    console.error("Save test answer error:", error);

    return {
      success: false,
      message: "Unable to save your answer.",
    };
  }
}

export async function submitTest(assignmentId: string) {
  try {
    const assignment = await getAuthorizedAssignment(assignmentId);

    if (
      !assignment ||
      assignment.status !== "IN_PROGRESS" ||
      assignment.test.status !== "PUBLISHED" ||
      !assignment.startedAt
    ) {
      return {
        success: false,
        message: "This test cannot be submitted.",
      };
    }

    const expiresAt = getExpiryTime(
      assignment.startedAt,
      assignment.test.duration,
      assignment.deadline
    );

    if (Date.now() >= expiresAt.getTime()) {
      await prisma.testAssignment.update({
        where: { id: assignment.id },
        data: { status: "EXPIRED" },
      });

      return {
        success: false,
        message: "The test time has expired.",
      };
    }

    const result = await prisma.testAssignment.updateMany({
      where: {
        id: assignment.id,
        status: "IN_PROGRESS",
      },
      data: {
        status: "SUBMITTED",
        submittedAt: new Date(),
      },
    });

    if (result.count === 0) {
      return {
        success: false,
        message: "This test has already been submitted.",
      };
    }

    return {
      success: true,
      message: "Your test has been submitted successfully.",
    };
  } catch (error) {
    console.error("Submit test error:", error);

    return {
      success: false,
      message: "Unable to submit your test.",
    };
  }
}