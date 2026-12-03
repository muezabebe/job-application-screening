import TestAssignmentCard from "./TestAssignmentCard";
import type { ApplicationWithDetails } from "./types";

interface CompetencyTestListProps {
  assignments: ApplicationWithDetails["testAssignments"];
}

export default function CompetencyTestList({
  assignments,
}: CompetencyTestListProps) {
  if (assignments.length === 0) {
    return (
      <div className="rounded-lg bg-gray-50 p-4">
        <h3 className="font-semibold text-gray-800">Competency Tests</h3>
        <p className="mt-1 text-sm text-gray-500">
          No competency tests have been assigned to this application yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-gray-800">
        Competency Tests ({assignments.length})
      </h3>

      {assignments.map((assignment) => (
        <TestAssignmentCard
          key={assignment.id}
          assignment={assignment}
        />
      ))}
    </div>
  );
}