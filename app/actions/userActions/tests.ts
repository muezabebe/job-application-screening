"use server";

import { prisma } from "@/lib/prisma";
import { getAuthorizedAssignment, getExpiryTime } from "./_lib/assignment";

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
