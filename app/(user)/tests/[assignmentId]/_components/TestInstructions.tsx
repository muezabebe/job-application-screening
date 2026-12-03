import Link from "next/link";
import { FileText, ArrowRight } from "lucide-react";

interface TestInstructionsProps {
  assignment: {
    id: string;
    status: string;
    test: {
      description: string | null;
      duration: number;
      questions: {
        id: string;
      }[];
    };
  };
}

export default function TestInstructions({
  assignment,
}: TestInstructionsProps) {
  const isResuming = assignment.status === "IN_PROGRESS";

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <FileText className="text-blue-600" size={22} />

        <h2 className="text-lg font-semibold text-gray-900">
          Test Instructions
        </h2>
      </div>

      {assignment.test.description && (
        <p className="mt-4 text-sm leading-6 text-gray-600">
          {assignment.test.description}
        </p>
      )}

      <div className="mt-5 space-y-3 text-sm text-gray-600">
        <p>
          • Total questions: {assignment.test.questions.length}
        </p>

        <p>
          • Duration: {assignment.test.duration} minutes
        </p>

        <p>
          • Read each question carefully before answering.
        </p>

        <p>
          • Submit your answers before the allocated time expires.
        </p>
      </div>

      <div className="mt-6 border-t border-gray-100 pt-5">
        <Link
          href={`/tests/${assignment.id}/start-test`}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          {isResuming ? "Resume Test" : "Start Test"}

          <ArrowRight size={17} />
        </Link>
      </div>
    </section>
  );
}