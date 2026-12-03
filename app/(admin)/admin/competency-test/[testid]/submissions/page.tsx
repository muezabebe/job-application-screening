
import { auth } from "@/app/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ClipboardList,
  Eye,
  Users,
  CheckCircle2,
  Clock,
} from "lucide-react";

interface SubmissionsPageProps {
  params: Promise<{
    testid: string;
  }>;
}

export default async function SubmissionsPage({
  params,
}: SubmissionsPageProps) {
  const { testid } = await params;

  // 1. Verify administrator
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

  // 2. Get competency test and submitted assignments
  const test = await prisma.competencyTest.findUnique({
    where: { id: testid },
    select: {
      id: true,
      title: true,
      duration: true,
      status: true,
      assignments: {
        where: {
          status: {
            in: ["SUBMITTED", "GRADED"],
          },
        },
        include: {
          application: {
            include: {
              candidate: {
                select: {
                  id: true,
                  fullName: true,
                  email: true,
                  phone: true,
                },
              },
              job: {
                select: {
                  id: true,
                  title: true,
                },
              },
            },
          },
          _count: {
            select: {
              answers: true,
            },
          },
        },
        orderBy: {
          submittedAt: "desc",
        },
      },
    },
  });

  if (!test) {
    notFound();
  }

  const submissions = test.assignments;

  const totalSubmissions = submissions.length;

  const pendingCount = submissions.filter(
    (item) => item.status === "SUBMITTED"
  ).length;

  const gradedCount = submissions.filter(
    (item) => item.status === "GRADED"
  ).length;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Back navigation */}
        <Link
          href={`/competency-tests/${test.id}`}
          className="inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to Competency Test
        </Link>

        {/* Page header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Test Submissions
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Review candidate submissions for{" "}
              <span className="font-medium text-gray-700">
                {test.title}
              </span>
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700">
            <ClipboardList size={17} className="text-blue-600" />
            {totalSubmissions} Submissions
          </span>
        </div>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Submissions"
            value={totalSubmissions}
            icon={<Users size={20} />}
          />

          <StatCard
            title="Awaiting Grading"
            value={pendingCount}
            icon={<Clock size={20} />}
          />

          <StatCard
            title="Graded"
            value={gradedCount}
            icon={<CheckCircle2 size={20} />}
          />
        </div>

        {/* Submission table */}
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-5">
            <h2 className="font-semibold text-gray-900">
              Candidate Submissions
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Select a candidate to review their submitted answers.
            </p>
          </div>

          {submissions.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <ClipboardList
                size={38}
                className="mx-auto text-gray-300"
              />

              <h3 className="mt-4 font-semibold text-gray-900">
                No Submissions Yet
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Candidate submissions will appear here after
                they complete their assigned tests.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Candidate</th>
                    <th className="px-5 py-4">Applied Position</th>
                    <th className="px-5 py-4">Submitted Date</th>
                    <th className="px-5 py-4">Answers</th>
                    <th className="px-5 py-4">Score</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {submissions.map((assignment) => (
                    <tr
                      key={assignment.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">
                          {assignment.application.candidate.fullName}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {assignment.application.candidate.email}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-700">
                        {assignment.application.job.title}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {assignment.submittedAt
                          ? new Date(
                              assignment.submittedAt
                            ).toLocaleDateString()
                          : "—"}
                      </td>

                      <td className="px-5 py-4 text-gray-700">
                        {assignment._count.answers}
                      </td>

                      <td className="px-5 py-4 font-medium text-gray-700">
                        {assignment.score !== null
                          ? assignment.score
                          : "Not graded"}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            assignment.status === "GRADED"
                              ? "bg-green-50 text-green-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {assignment.status === "GRADED"
                            ? "Graded"
                            : "Awaiting Grading"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`submissions/${assignment.id}`}
                          className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-50"
                        >
                          <Eye size={15} />
                          Review
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <span className="text-blue-600">{icon}</span>
      </div>

      <p className="mt-3 text-2xl font-bold text-gray-900">
        {value}
      </p>
    </div>
  );
}
