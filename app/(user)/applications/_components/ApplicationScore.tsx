import type { ApplicationWithDetails } from "./types";

interface ApplicationScoreProps {
  scoreResult: ApplicationWithDetails["scoreResult"];
}

export default function ApplicationScore({
  scoreResult,
}: ApplicationScoreProps) {
  if (!scoreResult) {
    return (
      <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
        Your application has not been scored yet.
      </div>
    );
  }

  const { technicalScore, behavioralScore } = scoreResult;

  const hasTechnicalScore = technicalScore !== null;
  const hasBehavioralScore = behavioralScore !== null;

  const finalScore =
    hasTechnicalScore && hasBehavioralScore
      ? (technicalScore + behavioralScore) / 2
      : null;

  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <h3 className="mb-3 font-semibold text-gray-800">Application Scores</h3>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-gray-500">Technical Score</p>
          <p className="mt-1 text-lg font-semibold text-gray-800">
            {hasTechnicalScore ? `${technicalScore}%` : "Not available"}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">Behavioral Score</p>
          <p className="mt-1 text-lg font-semibold text-gray-800">
            {hasBehavioralScore ? `${behavioralScore}%` : "Not available"}
          </p>
        </div>
      </div>

      {finalScore !== null && (
        <div className="mt-4 border-t border-gray-100 pt-3">
          <p className="text-xs text-gray-500">Average Score</p>
          <p className="text-xl font-bold text-blue-700">
            {finalScore.toFixed(1)}%
          </p>
        </div>
      )}

      {scoreResult.summary && (
        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          {scoreResult.summary}
        </p>
      )}
    </div>
  );
}