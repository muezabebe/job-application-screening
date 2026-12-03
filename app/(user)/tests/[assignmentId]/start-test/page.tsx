import { auth } from "@/app/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";

import TestHeader from "../_components/TestHeader";
import TestTakingForm from "./_components/TestTakingForm";

interface StartTestPageProps {
  params: Promise<{
    assignmentId: string;
  }>;
}

export default async function StartTestPage({
  params,
}: StartTestPageProps) {
  const { assignmentId } = await params;

  // 1. Authenticate the candidate
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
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

  if (!user || user.status !== "ACTIVE") {
    redirect("/login");
  }

  if (user.role !== "APPLICANT") {
    redirect("/admin");
  }

  // 2. Find the candidate profile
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

  if (!candidate) {
    redirect("/applications");
  }

  // 3. Find the candidate's assignment
  const assignment = await prisma.testAssignment.findFirst({
    where: {
      id: assignmentId,
      application: {
        candidateId: candidate.id,
      },
      test: {
        status: "PUBLISHED",
      },
    },
    include: {
      test: {
        include: {
          questions: {
            orderBy: { order: "asc" },
            select: {
              id: true,
              question: true,
              type: true,
              points: true,
              order: true,
              options: {
                select: {
                  id: true,
                  text: true,
                },
              },
            },
          },
        },
      },
      answers: {
        select: {
          questionId: true,
          selectedOptionId: true,
          responseText: true,
        },
      },
      application: {
        include: {
          job: {
            select: {
              title: true,
            },
          },
        },
      },
    },
  });

  if (!assignment) {
    notFound();
  }

  // 4. Check assignment status
  if (
    assignment.status === "SUBMITTED" ||
    assignment.status === "GRADED" ||
    assignment.status === "EXPIRED"
  ) {
    redirect("/applications");
  }

  const now = new Date();

  // 5. Do not start an assignment after its assigned deadline
  if (
    assignment.deadline &&
    assignment.deadline.getTime() <= now.getTime()
  ) {
    await prisma.testAssignment.update({
      where: { id: assignment.id },
      data: { status: "EXPIRED" },
    });

    redirect("/applications");
  }

  // 6. Start the test only once
  if (assignment.status === "ASSIGNED") {
    await prisma.testAssignment.updateMany({
      where: {
        id: assignment.id,
        status: "ASSIGNED",
      },
      data: {
        status: "IN_PROGRESS",
        startedAt: now,
      },
    });
  } else if (
    assignment.status === "IN_PROGRESS" &&
    !assignment.startedAt
  ) {
    // Repair an older in-progress assignment without a start time.
    await prisma.testAssignment.updateMany({
      where: {
        id: assignment.id,
        status: "IN_PROGRESS",
        startedAt: null,
      },
      data: {
        startedAt: now,
      },
    });
  }

  // 7. Reload assignment after starting it
  const activeAssignment = await prisma.testAssignment.findUnique({
    where: { id: assignment.id },
    select: {
      status: true,
      startedAt: true,
      deadline: true,
    },
  });

  if (
    !activeAssignment ||
    activeAssignment.status !== "IN_PROGRESS" ||
    !activeAssignment.startedAt
  ) {
    redirect("/applications");
  }

  // 8. Calculate remaining time using the server start time
  const durationExpiry = new Date(
    activeAssignment.startedAt.getTime() +
      assignment.test.duration * 60 * 1000
  );

  const expiresAt =
    activeAssignment.deadline &&
    activeAssignment.deadline.getTime() < durationExpiry.getTime()
      ? activeAssignment.deadline
      : durationExpiry;

  const timeRemaining = Math.ceil(
    (expiresAt.getTime() - Date.now()) / 1000
  );

  if (timeRemaining <= 0) {
    await prisma.testAssignment.update({
      where: { id: assignment.id },
      data: { status: "EXPIRED" },
    });

    redirect("/applications");
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <TestHeader
          title={assignment.test.title}
          jobTitle={assignment.application.job.title}
          duration={assignment.test.duration}
        />

        <TestTakingForm
          assignmentId={assignment.id}
          questions={assignment.test.questions}
          existingAnswers={assignment.answers}
          initialTimeRemaining={timeRemaining}
        />
      </div>
    </div>
  );
}