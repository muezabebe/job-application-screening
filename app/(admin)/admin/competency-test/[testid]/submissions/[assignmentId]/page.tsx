import { auth } from "@/app/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";

import SubmissionHeader from "./_components/SubmissionHeader";
import CandidateInformation from "./_components/CandidateInformation";
import TestInformation from "./_components/TestInformation";
import GradeSubmissionForm from "./_components/GradeSubmissionForm";

interface ReviewPageProps {
  params: Promise<{
    testid: string;
    assignmentId: string;
  }>;
}

export default async function SubmissionReviewPage({
  params,
}: ReviewPageProps) {
  const { testid, assignmentId } = await params;

  // Verify administrator
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const admin = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      role: true,
      status: true,
    },
  });

  if (
    !admin ||
    admin.role !== "ADMIN" ||
    admin.status !== "ACTIVE"
  ) {
    redirect("/jobs");
  }

  // Fetch submission and answers
  const assignment = await prisma.testAssignment.findFirst({
    where: {
      id: assignmentId,
      testId: testid,
      status: {
        in: ["SUBMITTED", "GRADED"],
      },
    },
    include: {
      application: {
        include: {
          candidate: {
            select: {
              fullName: true,
              email: true,
              phone: true,
            },
          },
          job: {
            select: {
              title: true,
            },
          },
        },
      },
      test: {
        include: {
          questions: {
            orderBy: {
              order: "asc",
            },
            include: {
              options: true,
              answers: {
                where: {
                  assignmentId,
                },
                include: {
                  selectedOption: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!assignment) {
    notFound();
  }

  const totalQuestions = assignment.test.questions.length;

  const answeredCount = assignment.test.questions.filter(
    (question) => question.answers.length > 0
  ).length;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-7">
        <SubmissionHeader status={assignment.status} />

        <CandidateInformation
          candidate={assignment.application.candidate}
          jobTitle={assignment.application.job.title}
        />

        <TestInformation
          title={assignment.test.title}
          description={assignment.test.description}
          duration={assignment.test.duration}
          totalQuestions={totalQuestions}
          answeredCount={answeredCount}
          submittedAt={assignment.submittedAt}
          score={assignment.score}
        />

        <section>
          <div className="mb-5">
            <h2 className="text-xl font-bold text-gray-900">
              Review Candidate Answers
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Objective questions are graded automatically.
              Award marks and provide feedback for written questions.
            </p>
          </div>

          <GradeSubmissionForm
            assignmentId={assignment.id}
            questions={assignment.test.questions}
            status={assignment.status}
          />
        </section>
      </div>
    </div>
  );
}