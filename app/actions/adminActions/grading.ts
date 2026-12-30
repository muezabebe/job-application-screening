"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/app/auth";
import { revalidatePath } from "next/cache";

//Grading Actions


interface QuestionGrade {
  questionId: string;
  pointsAwarded: number;
  feedback: string;
}

export async function gradeSubmission(
  assignmentId: string,
  grades: QuestionGrade[]
) {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, message: "Please sign in." };
  }

  const admin = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true, status: true },
  });

  if (
    !admin ||
    admin.role !== "ADMIN" ||
    admin.status !== "ACTIVE"
  ) {
    return { success: false, message: "Administrator access required." };
  }

  const assignment = await prisma.testAssignment.findUnique({
    where: { id: assignmentId },
    include: {
      test: {
        include: {
          questions: {
            include: {
              options: true,
              answers: {
                where: { assignmentId },
                include: { selectedOption: true },
              },
            },
          },
        },
      },
    },
  });

  if (
    !assignment ||
    !["SUBMITTED", "GRADED"].includes(assignment.status)
  ) {
    return { success: false, message: "Submission not found or not ready for grading." };
  }

  const gradeMap = new Map(
    grades.map((grade) => [grade.questionId, grade])
  );

  const totalPossible = assignment.test.questions.reduce(
    (total, question) => total + question.points,
    0
  );

  if (totalPossible <= 0) {
    return { success: false, message: "This test has no available points." };
  }

  let totalEarned = 0;
  const now = new Date();

  try {
    await prisma.$transaction(async (tx) => {
      for (const question of assignment.test.questions) {
        const answer = question.answers[0];
        const submittedGrade = gradeMap.get(question.id);

        const isObjective =
          question.type === "MULTIPLE_CHOICE" ||
          question.type === "TRUE_FALSE";

        let pointsAwarded = 0;
        let feedback = submittedGrade?.feedback?.trim() || "";

        if (isObjective) {
          // Objective questions are graded automatically.
          pointsAwarded =
            answer?.selectedOption?.isCorrect
              ? question.points
              : 0;
        } else {
          // Written questions are graded by the administrator.
          if (!submittedGrade) {
            throw new Error(`Missing grade for question: ${question.id}`);
          }

          pointsAwarded = Number(submittedGrade.pointsAwarded);

          if (
            !Number.isFinite(pointsAwarded) ||
            pointsAwarded < 0 ||
            pointsAwarded > question.points
          ) {
            throw new Error(
              `Invalid marks for question ${question.order}. Maximum: ${question.points}`
            );
          }
        }

        totalEarned += pointsAwarded;

        await tx.testAnswer.upsert({
          where: {
            assignmentId_questionId: {
              assignmentId,
              questionId: question.id,
            },
          },
          create: {
            assignmentId,
            questionId: question.id,
            pointsAwarded,
            feedback,
            gradedAt: now,
          },
          update: {
            pointsAwarded,
            feedback,
            gradedAt: now,
          },
        });
      }

      const finalScore = Number(
        ((totalEarned / totalPossible) * 100).toFixed(2)
      );

      await tx.testAssignment.update({
        where: { id: assignmentId },
        data: {
          score: finalScore,
          status: "GRADED",
        },
      });
    });

    revalidatePath(
      `/admin/competency-test/${assignment.testId}/submissions`
    );

    revalidatePath(
      `/admin/competency-test/${assignment.testId}/submissions/${assignmentId}`
    );

    return {
      success: true,
      message: "Submission graded successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to grade this submission.",
    };
  }
}
