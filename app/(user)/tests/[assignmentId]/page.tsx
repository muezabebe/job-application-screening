import { auth } from "@/app/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";

import TestHeader from "./_components/TestHeader";
import TestInstructions from "./_components/TestInstructions";

interface TestPageProps {
  params: Promise<{
    assignmentId: string;
  }>;
}

export default async function CandidateTestPage({
  params,
}: TestPageProps) {
  const { assignmentId } = await params;

  // 1. Authenticate candidate
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  // 2. Verify current account
  const user = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      id: true,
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

  // 3. Find assignment belonging to this candidate
  const assignment = await prisma.testAssignment.findFirst({
    where: {
      id: assignmentId,
      application: {
        candidate: {
          userId: user.id,
        },
      },
      test: {
        status: "PUBLISHED",
      },
    },
    include: {
      test: {
        include: {
          questions: {
            orderBy: {
              order: "asc",
            },
            include: {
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
      answers: true,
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

  // 5. Check deadline
  if (
    assignment.deadline &&
    assignment.deadline.getTime() < Date.now()
  ) {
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

        <TestInstructions
          assignment={assignment}
        />
      </div>
    </div>
  );
}