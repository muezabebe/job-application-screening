"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, Loader2 } from "lucide-react";

import {
  saveTestAnswer,
  submitTest,
} from "@/app/actions/userActions";

interface TestOption {
  id: string;
  text: string;
}

interface TestQuestion {
  id: string;
  question: string;
  type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "SHORT_ANSWER" | "ESSAY";
  points: number;
  order: number;
  options: TestOption[];
}

interface ExistingAnswer {
  questionId: string;
  selectedOptionId: string | null;
  responseText: string | null;
}

interface TestTakingFormProps {
  assignmentId: string;
  questions: TestQuestion[];
  existingAnswers: ExistingAnswer[];
  initialTimeRemaining: number;
}

interface AnswerValue {
  selectedOptionId?: string;
  responseText?: string;
}

export default function TestTakingForm({
  assignmentId,
  questions,
  existingAnswers,
  initialTimeRemaining,
}: TestTakingFormProps) {
  const router = useRouter();

  const [remaining, setRemaining] = useState(initialTimeRemaining);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>(() => {
    const initial: Record<string, AnswerValue> = {};

    existingAnswers.forEach((answer) => {
      initial[answer.questionId] = {
        selectedOptionId: answer.selectedOptionId ?? undefined,
        responseText: answer.responseText ?? undefined,
      };
    });

    return initial;
  });

  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const submittedRef = useRef(false);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const saveAnswer = useCallback(
    async (questionId: string, answer: AnswerValue) => {
      setSaving(true);
      setMessage("");

      const result = await saveTestAnswer({
        assignmentId,
        questionId,
        selectedOptionId: answer.selectedOptionId,
        responseText: answer.responseText,
      });

      setSaving(false);

      if (!result.success) {
        setMessage(result.message);
      }
    },
    [assignmentId]
  );

  const handleSubmit = useCallback(async () => {
    if (submittedRef.current || submitting) return;

    submittedRef.current = true;
    setSubmitting(true);
    setMessage("");

    // Save all current answers before submitting.
    for (const question of questions) {
      const answer = answers[question.id];

      if (!answer) continue;

      const result = await saveTestAnswer({
        assignmentId,
        questionId: question.id,
        selectedOptionId: answer.selectedOptionId,
        responseText: answer.responseText,
      });

      if (!result.success) {
        submittedRef.current = false;
        setSubmitting(false);
        setMessage(result.message);
        return;
      }
    }

    const result = await submitTest(assignmentId);

    if (!result.success) {
      setSubmitting(false);
      setMessage(result.message);
      return;
    }

    router.push("/applications");
    router.refresh();
  }, [answers, assignmentId, questions, router, submitting]);

  useEffect(() => {
    if (remaining === 0 && !submittedRef.current) {
      void handleSubmit();
    }
  }, [remaining, handleSubmit]);

  const updateAnswer = (
    questionId: string,
    answer: AnswerValue
  ) => {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: answer,
    }));

    void saveAnswer(questionId, answer);
  };

  return (
    <div className="space-y-6">
      {/* Timer */}
      <div className="sticky top-3 z-20 flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <Clock size={18} />
          Time Remaining
        </div>

        <span
          className={`text-lg font-bold tabular-nums ${
            remaining <= 60 ? "text-red-600" : "text-blue-600"
          }`}
        >
          {formatTime(remaining)}
        </span>
      </div>

      {/* Save status */}
      <div className="flex min-h-6 items-center gap-2 text-xs text-gray-500">
        {saving && (
          <>
            <Loader2 size={14} className="animate-spin" />
            Saving answer...
          </>
        )}

        {!saving && !message && (
          <>
            <CheckCircle2 size={14} className="text-green-600" />
            Your answers are saved as you work.
          </>
        )}
      </div>

      {message && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {message}
        </p>
      )}

      {/* Questions */}
      {questions.map((question, index) => {
        const answer = answers[question.id];

        return (
          <section
            key={question.id}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                  Question {index + 1}
                </p>

                <h2 className="mt-2 whitespace-pre-wrap font-medium leading-7 text-gray-900">
                  {question.question}
                </h2>
              </div>

              <span className="shrink-0 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                {question.points} {question.points === 1 ? "point" : "points"}
              </span>
            </div>

            {(question.type === "MULTIPLE_CHOICE" ||
              question.type === "TRUE_FALSE") && (
              <div className="space-y-3">
                {question.options.map((option) => (
                  <label
                    key={option.id}
                    className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-3 transition hover:border-blue-400 hover:bg-blue-50"
                  >
                    <input
                      type="radio"
                      name={question.id}
                      value={option.id}
                      checked={answer?.selectedOptionId === option.id}
                      disabled={submitting}
                      onChange={() =>
                        updateAnswer(question.id, {
                          selectedOptionId: option.id,
                        })
                      }
                      className="h-4 w-4 accent-blue-600"
                    />

                    <span className="text-sm text-gray-700">
                      {option.text}
                    </span>
                  </label>
                ))}
              </div>
            )}

            {question.type === "SHORT_ANSWER" && (
              <input
                type="text"
                value={answer?.responseText ?? ""}
                disabled={submitting}
                onChange={(event) =>
                  setAnswers((previous) => ({
                    ...previous,
                    [question.id]: {
                      responseText: event.target.value,
                    },
                  }))
                }
                onBlur={() =>
                  saveAnswer(question.id, {
                    responseText: answer?.responseText ?? "",
                  })
                }
                placeholder="Write your answer..."
                maxLength={10000}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            )}

            {question.type === "ESSAY" && (
              <textarea
                rows={6}
                value={answer?.responseText ?? ""}
                disabled={submitting}
                onChange={(event) =>
                  setAnswers((previous) => ({
                    ...previous,
                    [question.id]: {
                      responseText: event.target.value,
                    },
                  }))
                }
                onBlur={() =>
                  saveAnswer(question.id, {
                    responseText: answer?.responseText ?? "",
                  })
                }
                placeholder="Write your answer here..."
                maxLength={10000}
                className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            )}
          </section>
        );
      })}

      {/* Submit */}
      <div className="flex justify-end rounded-xl border border-gray-200 bg-white p-5">
        <button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={submitting || remaining === 0}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit Test"}
        </button>
      </div>
    </div>
  );
}