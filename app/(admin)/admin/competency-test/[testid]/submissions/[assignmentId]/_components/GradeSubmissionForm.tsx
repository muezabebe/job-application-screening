"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertCircle, Save } from "lucide-react";
import { gradeSubmission } from "@/app/actions/adminActions";

interface ReviewQuestion {
  id: string;
  order: number;
  question: string;
  type: string;
  points: number;
  options: {
    id: string;
    text: string;
    isCorrect: boolean;
  }[];
  answers: {
    selectedOptionId: string | null;
    responseText: string | null;
    pointsAwarded: number | null;
    feedback: string | null;
    selectedOption: {
      id: string;
      text: string;
      isCorrect: boolean;
    } | null;
  }[];
}

interface Props {
  assignmentId: string;
  questions: ReviewQuestion[];
  status: string;
}

export default function GradeSubmissionForm({
  assignmentId,
  questions,
  status,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  const [grades, setGrades] = useState(() => {
    const initial: Record<
      string,
      { points: string; feedback: string }
    > = {};

    questions.forEach((question) => {
      const answer = question.answers[0];

      const objective =
        question.type === "MULTIPLE_CHOICE" ||
        question.type === "TRUE_FALSE";

      const automaticPoints =
        answer?.selectedOption?.isCorrect
          ? question.points
          : 0;

      initial[question.id] = {
        points: String(
          objective
            ? automaticPoints
            : answer?.pointsAwarded ?? 0
        ),
        feedback: answer?.feedback ?? "",
      };
    });

    return initial;
  });

  const totalPossible = useMemo(
    () => questions.reduce((sum, q) => sum + q.points, 0),
    [questions]
  );

  const totalEarned = useMemo(() => {
    return questions.reduce((sum, question) => {
      const objective =
        question.type === "MULTIPLE_CHOICE" ||
        question.type === "TRUE_FALSE";

      const answer = question.answers[0];

      if (objective) {
        return (
          sum +
          (answer?.selectedOption?.isCorrect
            ? question.points
            : 0)
        );
      }

      const value = Number(grades[question.id]?.points || 0);

      return sum + (
        Number.isFinite(value)
          ? Math.min(question.points, Math.max(0, value))
          : 0
      );
    }, 0);
  }, [questions, grades]);

  const percentage =
    totalPossible > 0
      ? (totalEarned / totalPossible) * 100
      : 0;

  function updateGrade(
    questionId: string,
    field: "points" | "feedback",
    value: string
  ) {
    setGrades((previous) => ({
      ...previous,
      [questionId]: {
        ...previous[questionId],
        [field]: value,
      },
    }));
  }

  function handleSubmit() {
    setMessage("");

    const gradeData = questions.map((question) => ({
      questionId: question.id,
      pointsAwarded: Number(grades[question.id]?.points || 0),
      feedback: grades[question.id]?.feedback || "",
    }));

    startTransition(async () => {
      const result = await gradeSubmission(
        assignmentId,
        gradeData
      );

      setMessage(result.message);

      if (result.success) {
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-6">
      {questions.map((question, index) => {
        const answer = question.answers[0];

        const objective =
          question.type === "MULTIPLE_CHOICE" ||
          question.type === "TRUE_FALSE";

        const correct =
          answer?.selectedOption?.isCorrect === true;

        return (
          <section
            key={question.id}
            className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                  Question {index + 1}
                </span>

                <h3 className="mt-2 font-semibold leading-relaxed text-gray-900">
                  {question.question}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  {question.type.replaceAll("_", " ")}
                </p>
              </div>

              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                Maximum: {question.points} marks
              </span>
            </div>

            {objective ? (
              <div className="mt-5 space-y-3">
                {question.options.map((option) => {
                  const selected =
                    answer?.selectedOptionId === option.id;

                  return (
                    <div
                      key={option.id}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm ${
                        option.isCorrect
                          ? "border-green-300 bg-green-50"
                          : selected
                            ? "border-red-300 bg-red-50"
                            : "border-gray-200"
                      }`}
                    >
                      <span className="text-gray-700">
                        {option.text}
                        {selected && (
                          <span className="ml-2 text-xs font-semibold text-blue-700">
                            Candidate's answer
                          </span>
                        )}
                      </span>

                      {option.isCorrect && (
                        <span className="text-xs font-semibold text-green-700">
                          Correct answer
                        </span>
                      )}
                    </div>
                  );
                })}

                <div className="mt-4 flex items-center gap-2 text-sm font-semibold">
                  {correct ? (
                    <CheckCircle2
                      size={17}
                      className="text-green-600"
                    />
                  ) : (
                    <AlertCircle
                      size={17}
                      className="text-red-600"
                    />
                  )}

                  <span className={correct ? "text-green-700" : "text-red-600"}>
                    {correct
                      ? `Automatically awarded ${question.points} marks`
                      : "Automatically awarded 0 marks"}
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Candidate's Response
                  </label>

                  <div className="min-h-24 whitespace-pre-wrap rounded-lg border bg-gray-50 p-4 text-sm leading-relaxed text-gray-700">
                    {answer?.responseText?.trim() ||
                      "No answer submitted."}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Marks Awarded (Maximum: {question.points})
                    </label>

                    <input
                      type="number"
                      min="0"
                      max={question.points}
                      step="0.01"
                      value={grades[question.id]?.points ?? "0"}
                      disabled={status === "GRADED"}
                      onChange={(e) =>
                        updateGrade(
                          question.id,
                          "points",
                          e.target.value
                        )
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Feedback
                    </label>

                    <input
                      type="text"
                      value={grades[question.id]?.feedback ?? ""}
                      disabled={status === "GRADED"}
                      onChange={(e) =>
                        updateGrade(
                          question.id,
                          "feedback",
                          e.target.value
                        )
                      }
                      placeholder="Optional feedback"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
                    />
                  </div>
                </div>
              </div>
            )}
          </section>
        );
      })}

      {/* Score summary */}
      <section className="rounded-xl border border-blue-200 bg-blue-50 p-6">
        <h3 className="font-semibold text-gray-900">
          Grading Summary
        </h3>

        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <div>
            <p className="text-sm text-gray-500">
              Total Possible Marks
            </p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {totalPossible}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Marks Awarded
            </p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {totalEarned.toFixed(2)}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Final Score
            </p>
            <p className="mt-1 text-3xl font-bold text-blue-700">
              {percentage.toFixed(2)}/100
            </p>
          </div>
        </div>

        <div className="mt-5 h-3 overflow-hidden rounded-full bg-white">
          <div
            className="h-full rounded-full bg-blue-600 transition-all"
            style={{
              width: `${Math.min(100, Math.max(0, percentage))}%`,
            }}
          />
        </div>

        {message && (
          <p className="mt-4 text-sm font-medium text-gray-700">
            {message}
          </p>
        )}

        {status !== "GRADED" && (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isPending}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={17} />
            {isPending ? "Saving..." : "Save Final Grade"}
          </button>
        )}

        {status === "GRADED" && (
          <p className="mt-5 text-sm font-medium text-green-700">
            This submission has already been graded.
          </p>
        )}
      </section>
    </div>
  );
}