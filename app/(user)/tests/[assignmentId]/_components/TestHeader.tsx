import { Clock, BriefcaseBusiness, ClipboardList } from "lucide-react";

interface TestHeaderProps {
  title: string;
  jobTitle: string;
  duration: number;
}

export default function TestHeader({
  title,
  jobTitle,
  duration,
}: TestHeaderProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
          <ClipboardList size={26} />
        </div>

        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">
            {title}
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Competency Assessment
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2">
        <div className="flex items-center gap-3">
          <BriefcaseBusiness size={18} className="text-gray-400" />

          <div>
            <p className="text-xs text-gray-400">Applied Position</p>
            <p className="text-sm font-medium text-gray-800">
              {jobTitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Clock size={18} className="text-gray-400" />

          <div>
            <p className="text-xs text-gray-400">Test Duration</p>
            <p className="text-sm font-medium text-gray-800">
              {duration} minutes
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}