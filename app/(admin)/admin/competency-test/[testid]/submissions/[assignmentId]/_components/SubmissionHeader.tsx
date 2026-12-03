import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface Props {
  status: string;
}

export default function SubmissionHeader({ status }: Props) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <Link
          href="../"
          className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to Submissions
        </Link>

        <h1 className="text-2xl font-bold text-gray-900">
          Submission Review
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Review answers and grade the candidate's performance.
        </p>
      </div>

      <span
        className={`w-fit rounded-full px-4 py-2 text-xs font-semibold ${
          status === "GRADED"
            ? "bg-green-100 text-green-700"
            : "bg-amber-100 text-amber-700"
        }`}
      >
        {status === "GRADED" ? "Graded" : "Awaiting Grading"}
      </span>
    </div>
  );
}