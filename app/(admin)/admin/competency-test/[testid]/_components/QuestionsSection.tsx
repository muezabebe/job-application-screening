
"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  ListChecks,
} from "lucide-react";

import DeleteQuestionButton from "./DeleteQuestionButton";
import AssignTestForm from "../../_components/AssignTestForm";

interface Question {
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
}

interface QuestionsSectionProps {
  questions: Question[];
  hasAssignments: boolean;
  testStatus: string;
  testId: string;
}

export default function QuestionsSection({
  questions,
  hasAssignments,
  testStatus,
  testId,
}: QuestionsSectionProps) {
  const [isAllExpanded, setIsAllExpanded] = useState(true);
  const [expandedQuestions, setExpandedQuestions] = useState<string[]>([]);

  function toggleAllQuestions() {
    setIsAllExpanded((previous) => !previous);
  }

  function toggleQuestion(questionId: string) {
    setExpandedQuestions((previous) =>
      previous.includes(questionId)
        ? previous.filter((id) => id !== questionId)
        : [...previous, questionId]
    );
  }

  return (
    <section className="rounded-lg border bg-white p-5">
      {/* Main Questions Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ListChecks size={22} className="text-blue-600" />

          <div>
            <h2 className="text-lg font-semibold text-zinc-900">
              Questions
            </h2>
            <p className="text-sm text-zinc-500">
              {questions.length} total questions
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleAllQuestions}
          className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
        >
          {isAllExpanded ? (
            <>
              <ChevronUp size={17} />
              Collapse All
            </>
          ) : (
            <>
              <ChevronDown size={17} />
              Expand All
            </>
          )}
        </button>
      </div>

      {/* All Questions */}
      {isAllExpanded && (
        <div className="mt-5 space-y-3">
          {questions.length === 0 ? (
            <p className="rounded-lg bg-zinc-50 p-4 text-sm text-zinc-500">
              No questions have been added yet.
            </p>
          ) : (
            questions.map((question) => {
              const isQuestionExpanded = expandedQuestions.includes(
                question.id
              );

              return (
                <div
                  key={question.id}
                  className="overflow-hidden rounded-lg border border-zinc-200"
                >
                  {/* Individual Question Header */}
                  <div className="flex items-center gap-3 p-4">
                    <button
                      type="button"
                      onClick={() => toggleQuestion(question.id)}
                      aria-expanded={isQuestionExpanded}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">
                        {question.order}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block font-medium text-zinc-900">
                          {question.question}
                        </span>

                        <span className="mt-1 block text-xs text-zinc-500">
                          {question.type.replace("_", " ")} ·{" "}
                          {question.points} points
                        </span>
                      </span>

                      {isQuestionExpanded ? (
                        <ChevronUp
                          size={19}
                          className="shrink-0 text-zinc-500"
                        />
                      ) : (
                        <ChevronDown
                          size={19}
                          className="shrink-0 text-zinc-500"
                        />
                      )}
                    </button>

                    {!hasAssignments && (
                      <div className="shrink-0">
                        <DeleteQuestionButton questionId={question.id} />
                      </div>
                    )}
                  </div>

                  {/* Individual Question Content */}
                  {isQuestionExpanded && (
                    <div className="border-t border-zinc-100 bg-zinc-50 px-4 py-4 pl-14">
                      {question.options.length > 0 ? (
                        <>
                          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                            Answer Options
                          </p>

                          <div className="space-y-2">
                            {question.options.map((option, index) => (
                              <div
                                key={option.id}
                                className="flex items-center gap-3 rounded-md border border-zinc-200 bg-white px-3 py-2"
                              >
                                <span className="text-xs font-semibold text-zinc-400">
                                  {String.fromCharCode(65 + index)}.
                                </span>

                                <span className="text-sm text-zinc-700">
                                  {option.text}
                                </span>
                              </div>
                            ))}
                          </div>
                        </>
                      ) : (
                        <p className="text-sm text-zinc-500">
                          This question does not have predefined options.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Assignment Form */}
      {testStatus === "PUBLISHED" && (
        <div className="mt-5">
          <AssignTestForm testId={testId} />
        </div>
      )}
    </section>
  );
}
