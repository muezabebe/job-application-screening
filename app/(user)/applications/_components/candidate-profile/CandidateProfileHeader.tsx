import { ChevronDown, UserRound } from "lucide-react";

interface Props {
  fullName: string;
  professionalTitle: string;
  email: string;
  isExpanded: boolean;
  onToggle: () => void;
}

export default function CandidateProfileHeader({
  fullName,
  professionalTitle,
  email,
  isExpanded,
  onToggle,
}: Props) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isExpanded}
      className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-gray-50"
    >
      <div className="flex min-w-0 items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
          <UserRound size={24} />
        </div>

        <div className="min-w-0">
          <h2 className="truncate font-semibold text-gray-900">
            {fullName}
          </h2>

          <p className="truncate text-sm text-gray-500">
            {professionalTitle}
          </p>

          <p className="mt-1 truncate text-xs text-gray-400">
            {email}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className="hidden text-sm text-blue-600 sm:inline">
          {isExpanded ? "Show less" : "View profile"}
        </span>

        <ChevronDown
          size={20}
          className={`text-gray-500 transition-transform duration-300 ${
            isExpanded ? "rotate-180" : ""
          }`}
        />
      </div>
    </button>
  );
}