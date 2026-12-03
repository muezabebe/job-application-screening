import { ClipboardList, Clock } from "lucide-react";

interface Props {
  title: string;
  description: string | null;
  duration: number;
  totalQuestions: number;
  answeredCount: number;
  submittedAt: Date | null;
  score: number | null;
}

export default function TestInformation({
  title,
  description,
  duration,
  totalQuestions,
  answeredCount,
  submittedAt,
  score,
}: Props) {
  return (
    <section className="rounded-xl border bg-white p-6">
      <div className="mb-4 flex items-center gap-2">
        <ClipboardList size={20} className="text-blue-600" />
        <h2 className="font-semibold text-gray-900">
          Test Information
        </h2>
      </div>

      <h3 className="text-lg font-semibold">{title}</h3>

      {description && (
        <p className="mt-2 text-sm text-gray-500">
          {description}
        </p>
      )}

      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Stat label="Questions" value={totalQuestions} />
        <Stat label="Answered" value={answeredCount} />
        <Stat label="Duration" value={`${duration} min`} />
      </div>

      <div className="mt-5 flex flex-wrap gap-5 border-t pt-4 text-sm text-gray-500">
        <span className="flex items-center gap-2">
          <Clock size={15} />
          Submitted:{" "}
          {submittedAt
            ? new Date(submittedAt).toLocaleString()
            : "—"}
        </span>

        <span>
          Current Score:{" "}
          {score !== null ? `${score}/100` : "Not graded"}
        </span>
      </div>
    </section>
  );
}

function Stat({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-lg bg-gray-50 p-4">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-2 text-xl font-bold text-gray-900">
        {value}
      </p>
    </div>
  );
}