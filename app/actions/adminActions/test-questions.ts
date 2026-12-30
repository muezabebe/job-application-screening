"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { QuestionType } from "@prisma/client";
import { requireAdmin } from "./_lib/auth";
import { getErrorMessage } from "./_lib/errors";
import type { ActionResult } from "./types";

// CREATE A QUESTION AND ITS ANSWER OPTIONS.
export async function createTestQuestion(data: {
  testId: string;
  question: string;
  type: QuestionType;
  points: number;
  options?: {
    text: string;
    isCorrect: boolean;
  }[];
}): Promise<ActionResult<undefined>> {
  try {
    await requireAdmin();

    const question = data.question.trim();

    if (!data.testId.trim()) {
      throw new Error("Test ID is required.");
    }

    if (!question) {
      throw new Error("Question text is required.");
    }

    if (!Object.values(QuestionType).includes(data.type)) {
      throw new Error("Invalid question type.");
    }

    if (!Number.isFinite(data.points) || data.points <= 0) {
      throw new Error("Points must be greater than zero.");
    }

    const options = data.options ?? [];

    if (
      data.type === QuestionType.MULTIPLE_CHOICE &&
      (options.length < 2 || options.filter(o => o.isCorrect).length !== 1)
    ) {
      throw new Error(
        "Multiple-choice questions need at least two options and exactly one correct answer."
      );
    }

    if (
      data.type === QuestionType.TRUE_FALSE &&
      (options.length !== 2 || options.filter(o => o.isCorrect).length !== 1)
    ) {
      throw new Error("True/False questions need exactly two options and one correct answer.");
    }

    if (
      data.type === QuestionType.SHORT_ANSWER ||
      data.type === QuestionType.ESSAY
    ) {
      if (options.length > 0) {
        throw new Error("Written questions cannot have answer options.");
      }
    }

    if (
      options.some(o => !o.text.trim()) ||
      options.some(o => typeof o.isCorrect !== "boolean")
    ) {
      throw new Error("All options must have valid text and a correct-answer value.");
    }

    const test = await prisma.competencyTest.findUnique({
      where: { id: data.testId },
      select: { id: true },
    });

    if (!test) {
      throw new Error("Competency test not found.");
    }

    const lastQuestion = await prisma.testQuestion.findFirst({
      where: { testId: data.testId },
      orderBy: { order: "desc" },
      select: { order: true },
    });

    const nextOrder = (lastQuestion?.order ?? 0) + 1;

    await prisma.testQuestion.create({
      data: {
        testId: data.testId,
        question,
        type: data.type,
        points: data.points,
        order: nextOrder,
        options: {
          create: options.map(option => ({
            text: option.text.trim(),
            isCorrect: option.isCorrect,
          })),
        },
      },
    });

    revalidatePath(`/admin/competency-test/${data.testId}`);

    return { success: true };
  } catch (error) {
    console.error("Failed to create test question:", error);

    return {
      success: false,
      error: getErrorMessage(error, "Failed to create question."),
    };
  }
}


// DELETE A QUESTION ONLY WHEN THE TEST HAS NO ASSIGNMENTS.
export async function deleteTestQuestion(
  questionId: string
): Promise<ActionResult<undefined>> {
  try {
    await requireAdmin();

    if (!questionId?.trim()) {
      throw new Error("A valid question ID is required.");
    }

    const question = await prisma.testQuestion.findUnique({
      where: { id: questionId },
      select: {
        id: true,
        testId: true,
      },
    });

    if (!question) {
      throw new Error("Question not found.");
    }

    // Prevent modifying tests that already have assignments.
    const assignmentCount = await prisma.testAssignment.count({
      where: { testId: question.testId },
    });

    if (assignmentCount > 0) {
      throw new Error(
        "Questions cannot be deleted after applicants have been assigned to this test."
      );
    }

    await prisma.testQuestion.delete({
      where: { id: questionId },
    });

    revalidatePath(`/admin/competency-test/${question.testId}`);

    return { success: true };
  } catch (error) {
    console.error("Failed to delete question:", error);

    return {
      success: false,
      error: getErrorMessage(error, "Failed to delete question."),
    };
  }
}
