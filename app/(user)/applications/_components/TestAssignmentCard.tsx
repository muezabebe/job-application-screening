import Link from "next/link";
import type { TestAssignmentWithTest } from "./types";

interface TestAssignmentCardProps {
  assignment: TestAssignmentWithTest;
}

export default function TestAssignmentCard({
  assignment,
}: TestAssignmentCardProps) {
  const now = new Date();

  const deadlinePassed =
    assignment.deadline !== null &&
    assignment.deadline.getTime() < now.getTime();

  let statusLabel = "Assigned";
  let statusStyle = "bg-blue-100 text-blue-700";
  let canOpen = true;

  if (assignment.status === "GRADED") {
    statusLabel = "Graded";
    statusStyle = "bg-green-100 text-green-700";
    canOpen = false;
  } else if (assignment.status === "SUBMITTED") {
    statusLabel = "Submitted";
    statusStyle = "bg-purple-100 text-purple-700";
    canOpen = false;
  } else if (assignment.status === "EXPIRED" || deadlinePassed) {
    statusLabel = "Expired";
    statusStyle = "bg-red-100 text-red-700";
    canOpen = false;
  } else if (assignment.status === "IN_PROGRESS") {
    statusLabel = "In Progress";
    statusStyle = "bg-yellow-100 text-yellow-700";
  }

  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <h4 className="font-semibold text-gray-800">
            {assignment.test.title}
          </h4>

          {assignment.test.description && (
            <p className="mt-1 text-sm text-gray-500">
              {assignment.test.description}
            </p>
          )}

          <p className="mt-2 text-xs text-gray-500">
            Duration: {assignment.test.duration} minutes
          </p>

          {assignment.deadline && (
            <p className="mt-1 text-xs text-gray-500">
              Deadline: {assignment.deadline.toLocaleString()}
            </p>
          )}
        </div>

        <span
          className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyle}`}
        >
          {statusLabel}
        </span>
      </div>

      <div className="mt-4">
        {canOpen ? (
          <Link
            href={`/tests/${assignment.id}`}
            className="inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            {assignment.status === "IN_PROGRESS"
              ? "Resume Test"
              : "Start Test"}
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="cursor-not-allowed rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-400"
          >
            {statusLabel}
          </button>
        )}
      </div>
    </div>
  );
}