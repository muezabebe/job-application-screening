import type { ApplicationStatus } from "@prisma/client";

interface ApplicationStatusBadgeProps {
  status: ApplicationStatus;
}

const statusStyles: Record<ApplicationStatus, string> = {
  SUBMITTED: "bg-blue-100 text-blue-700",
  UNDER_REVIEW: "bg-yellow-100 text-yellow-700",
  SCREENED: "bg-purple-100 text-purple-700",
  SHORTLISTED: "bg-indigo-100 text-indigo-700",
  INTERVIEWING: "bg-orange-100 text-orange-700",
  HIRED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  RESERVE_1: "bg-teal-100 text-teal-700",
  RESERVE_2: "bg-teal-100 text-teal-700",
  RESERVE_3: "bg-teal-100 text-teal-700",
};

export default function ApplicationStatusBadge({
  status,
}: ApplicationStatusBadgeProps) {
  const label = status.replaceAll("_", " ");

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status]}`}
    >
      {label}
    </span>
  );
}