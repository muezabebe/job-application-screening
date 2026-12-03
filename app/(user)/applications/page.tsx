import { auth } from "@/app/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

import CandidateProfile from "./_components/CandidateProfile";
import ApplicationCard from "./_components/ApplicationCard";

export default async function ApplicationsPage() {
  // 1. Authenticate the user
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  // 2. Verify the user's current database status and role
  const currentUser = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      role: true,
      status: true,
    },
  });

  if (!currentUser || currentUser.status !== "ACTIVE") {
    redirect("/login");
  }

  if (currentUser.role !== "APPLICANT") {
    redirect("/admin");
  }

  // 3. Find the candidate connected to the authenticated user
  const candidate = await prisma.candidate.findFirst({
    where: {
      OR: [
        {
          userId: session.user.id,
        },
        ...(session.user.email
          ? [
              {
                email: session.user.email,
                userId: null,
              },
            ]
          : []),
      ],
    },
    include: {
      applications: {
        include: {
          job: {
            select: {
              id: true,
              title: true,
              departments: true,
              deadline: true,
            },
          },

          scoreResult: true,

          testAssignments: {
            where: {
              test: {
                is: {
                  status: "PUBLISHED",
                },
              },
            },
            include: {
              test: {
                select: {
                  id: true,
                  title: true,
                  description: true,
                  duration: true,
                },
              },
            },
            orderBy: {
              assignedAt: "desc",
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  // 4. Handle candidate not found
  if (!candidate) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-12">
        <div className="mx-auto max-w-4xl rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold text-gray-900">
            Candidate Profile Not Found
          </h1>

          <p className="mt-2 text-sm text-gray-600">
            We could not find a candidate profile associated with your account.
            Please contact the administrator for assistance.
          </p>
        </div>
      </div>
    );
  }

  // 5. Render the dashboard
  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Page heading */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            My Applications
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Track your job applications, application results, and competency
            tests.
          </p>
        </div>

        {/* Candidate profile */}
        <CandidateProfile candidate={candidate} />

        {/* Applications */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Application History
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                View the status and progress of your applications.
              </p>
            </div>

            <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
              {candidate.applications.length}{" "}
              {candidate.applications.length === 1
                ? "Application"
                : "Applications"}
            </span>
          </div>

          {candidate.applications.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
              <h3 className="font-semibold text-gray-900">
                No Applications Yet
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                You have not submitted any job applications yet.
              </p>

              <a
                href="/jobs"
                className="mt-5 inline-flex rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
              >
                Browse Available Jobs
              </a>
            </div>
          ) : (
            <div className="space-y-6">
              {candidate.applications.map((application) => (
                <ApplicationCard
                  key={application.id}
                  application={application}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}