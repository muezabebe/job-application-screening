"use client";

import { useState } from "react";
import {
  ChevronDown,
  FileText,
  BriefcaseBusiness,
  CalendarDays,
  Award,
  Clock,
} from "lucide-react";

import ApplicationStatusBadge from "./ApplicationStatusBadge";
import ApplicationScore from "./ApplicationScore";
import CompetencyTestList from "./CompetencyTestList";
import { ApplicationWithDetails } from "./types";

interface ApplicationCardProps {
  application: ApplicationWithDetails;
}

export default function ApplicationCard({
  application,
}: ApplicationCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const gradedAssignments = application.testAssignments.filter(
    (assignment) =>
      assignment.status === "GRADED" && assignment.score !== null
  );

  const pendingEvaluation = application.testAssignments.filter(
    (assignment) => assignment.status === "SUBMITTED"
  );

  return (
    <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md">
      {/* Application Header */}
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
        className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-gray-50"
      >
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <BriefcaseBusiness size={22} />
          </div>

          <div className="min-w-0">
            <h3 className="truncate font-semibold text-gray-900">
              {application.job.title}
            </h3>

            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <CalendarDays size={13} />
                Applied{" "}
                {new Date(application.createdAt).toLocaleDateString()}
              </span>

              <span className="flex items-center gap-1">
                <FileText size={13} />
                {application.testAssignments.length} Tests
              </span>

              {gradedAssignments.length > 0 && (
                <span className="flex items-center gap-1 text-green-600">
                  <Award size={13} />
                  {gradedAssignments.length} Graded
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <ApplicationStatusBadge status={application.status} />

          <ChevronDown
            size={20}
            className={`text-gray-500 transition-transform duration-300 ${
              isExpanded ? "rotate-180" : ""
            }`}
          />
        </div>
      </button>

      {/* Expandable Application Details */}
      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
          isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="space-y-6 border-t border-gray-100 p-5">
            {/* Job Information */}
            <section>
              <h4 className="mb-3 text-sm font-semibold text-gray-800">
                Job Information
              </h4>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-gray-400">Position</p>
                  <p className="mt-1 text-sm font-medium text-gray-700">
                    {application.job.title}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Department</p>
                  <p className="mt-1 text-sm font-medium text-gray-700">
                    {application.job.departments.join(", ") || "Not specified"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Application Date</p>
                  <p className="mt-1 text-sm font-medium text-gray-700">
                    {new Date(application.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Deadline</p>
                  <p className="mt-1 text-sm font-medium text-gray-700">
                    {application.job.deadline
                      ? new Date(
                          application.job.deadline
                        ).toLocaleDateString()
                      : "Not specified"}
                  </p>
                </div>
              </div>
            </section>

            {/* Application Score */}
            {application.scoreResult && (
              <section className="border-t border-gray-100 pt-5">
                <h4 className="mb-3 text-sm font-semibold text-gray-800">
                  Application Evaluation
                </h4>

                <ApplicationScore scoreResult={application.scoreResult} />
              </section>
            )}

            {/* Submitted Documents */}
            <section className="border-t border-gray-100 pt-5">
              <h4 className="mb-3 text-sm font-semibold text-gray-800">
                Submitted Documents
              </h4>

              <a
                href={application.documentsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
              >
                <FileText size={16} />
                View Application Document
              </a>
            </section>

            {/* Competency Test Results */}
            {application.testAssignments.length > 0 && (
              <section className="border-t border-gray-100 pt-5">
                <h4 className="mb-3 text-sm font-semibold text-gray-800">
                  Competency Test Results
                </h4>

                <div className="space-y-3">
                  {gradedAssignments.map((assignment) => (
                    <div
                      key={assignment.id}
                      className="flex items-center justify-between gap-4 rounded-lg border border-green-100 bg-green-50/50 p-4"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-700">
                          <Award size={18} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-gray-800">
                            {assignment.test.title}
                          </p>
                          <p className="mt-1 text-xs text-green-700">
                            Evaluation completed
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-xl font-bold tabular-nums text-green-700">
                          {assignment.score?.toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-500">Out of 100</p>
                      </div>
                    </div>
                  ))}

                  {pendingEvaluation.map((assignment) => (
                    <div
                      key={assignment.id}
                      className="flex items-center gap-3 rounded-lg border border-amber-100 bg-amber-50/50 p-4"
                    >
                      <Clock size={18} className="shrink-0 text-amber-600" />

                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {assignment.test.title}
                        </p>
                        <p className="text-xs text-amber-700">
                          Submitted — awaiting evaluation
                        </p>
                      </div>
                    </div>
                  ))}

                  {gradedAssignments.length === 0 &&
                    pendingEvaluation.length === 0 && (
                      <p className="text-sm text-gray-500">
                        No completed test evaluations yet.
                      </p>
                    )}
                </div>
              </section>
            )}

            {/* Competency Tests */}
            <section className="border-t border-gray-100 pt-5">
              <CompetencyTestList
                assignments={application.testAssignments}
              />
            </section>
          </div>
        </div>
      </div>
    </article>
  );
}