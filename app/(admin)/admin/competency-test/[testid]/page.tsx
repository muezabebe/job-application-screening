
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ClipboardList } from "lucide-react";

import CreateQuestionForm from "./_components/CreateQuestionForm";
import QuestionsSection from "./_components/QuestionsSection";
import { EditTestForm } from "../_components/EditTestForm";

interface TestDetailsPageProps {
  params: Promise<{
    testid: string;
  }>;
}

export default async function TestDetailsPage({
  params,
}: TestDetailsPageProps) {
  // =====================================================
  // 1. GET AND VALIDATE TEST ID
  // =====================================================

  const { testid } = await params;

  if (!testid?.trim()) {
    notFound();
  }

  // =====================================================
  // 2. FETCH COMPETENCY TEST DETAILS
  // =====================================================

  const test = await prisma.competencyTest.findUnique({
    where: {
      id: testid.trim(),
    },
    include: {
      questions: {
        orderBy: {
          order: "asc",
        },
        include: {
          options: true,
        },
      },
      jobs: {
        select: {
          id: true,
          title: true,
          departments: true,
        },
      },
      _count: {
        select: {
          assignments: true,
        },
      },
    },
  });

  if (!test) {
    notFound();
  }

  // =====================================================
  // 3. FETCH AVAILABLE JOB POSTINGS
  // =====================================================

  const jobs = await prisma.jobPosting.findMany({
    where: {
      isHidden: false,
    },
    select: {
      id: true,
      title: true,
      departments: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // =====================================================
  // 4. CHECK EXISTING ASSIGNMENTS
  // =====================================================

  const hasAssignments = test._count.assignments > 0;

  // =====================================================
  // 5. RENDER PAGE
  // =====================================================

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-6">
      {/* Navigation */}
      <Link
        href="/admin/competency-test"
        className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
      >
        ← Back to Competency Tests
      </Link>

      {/* Edit Test Settings */}
      <EditTestForm
        test={{
          id: test.id,
          title: test.title,
          description: test.description,
          duration: test.duration,
          status: test.status,
          jobs: test.jobs.map((job) => ({
            id: job.id,
          })),
        }}
        jobs={jobs}
      />

      {/* TEST HEADER */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">
            {test.title}
          </h1>

          <p className="mt-2 text-sm text-zinc-500">
            {test.description || "No description provided."}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            test.status === "PUBLISHED"
              ? "bg-green-100 text-green-700"
              : test.status === "ARCHIVED"
                ? "bg-zinc-100 text-zinc-600"
                : "bg-amber-100 text-amber-700"
          }`}
        >
          {test.status}
        </span>
      </div>

      {/* TEST STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border bg-white p-4">
          <p className="text-sm text-zinc-500">Duration</p>
          <p className="mt-1 text-xl font-semibold text-zinc-900">
            {test.duration} minutes
          </p>
        </div>

        <div className="rounded-lg border bg-white p-4">
          <p className="text-sm text-zinc-500">Questions</p>
          <p className="mt-1 text-xl font-semibold text-zinc-900">
            {test.questions.length}
          </p>
        </div>

        <div className="rounded-lg border bg-white p-4">
          <p className="text-sm text-zinc-500">Assignments</p>
          <p className="mt-1 text-xl font-semibold text-zinc-900">
            {test._count.assignments}
          </p>
        </div>
      </div>

      {/* CONNECTED JOB POSTINGS */}
      <section className="rounded-lg border bg-white p-5">
        <h2 className="text-lg font-semibold text-zinc-900">
          Connected Job Postings
        </h2>

        {test.jobs.length === 0 ? (
          <p className="mt-3 rounded-lg bg-amber-50 p-4 text-sm text-amber-700">
            This test is not connected to any job posting. Connect at least one
            job using the settings above.
          </p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {test.jobs.map((job) => (
              <span
                key={job.id}
                className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700"
              >
                {job.title}
              </span>
            ))}
          </div>
        )}

        <div className="mt-4 flex justify-end">
          <Link
            href={`${test.id}/submissions`}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <ClipboardList size={18} />
            View Submissions
          </Link>
        </div>

        <p className="mt-3 text-xs text-zinc-500">
          Applicants who apply for connected jobs automatically receive this
          test when it is published.
        </p>
      </section>

      {/* QUESTIONS: COLLAPSE ALL + INDIVIDUAL QUESTIONS */}
      <QuestionsSection
        questions={test.questions}
        hasAssignments={hasAssignments}
        testStatus={test.status}
        testId={test.id}
      />

      {/* ADD QUESTION */}
      {!hasAssignments ? (
        <CreateQuestionForm testId={test.id} />
      ) : (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm text-amber-800">
            Questions are locked because applicants have already been assigned
            to this test.
          </p>
        </div>
      )}
    </main>
  );
}
