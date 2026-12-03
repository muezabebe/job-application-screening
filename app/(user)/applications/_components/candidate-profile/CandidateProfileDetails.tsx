import { Pencil } from "lucide-react";
import ProfileField from "./ProfileField";

interface Props {
  candidate: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    department: string;
    professionalTitle: string;
    yearsOfExperience: number;
    bioSummary: string | null;
  };
  onEdit: () => void;
}

export default function CandidateProfileDetails({
  candidate,
  onEdit,
}: Props) {
  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-gray-800">
            Personal & Professional Information
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Your registered candidate information.
          </p>
        </div>

        <button
          type="button"
          onClick={onEdit}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
        >
          <Pencil size={15} />
          Edit Profile
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <ProfileField label="Full Name" value={candidate.fullName} />

        <ProfileField label="Email Address" value={candidate.email} />

        <ProfileField label="Phone Number" value={candidate.phone} />

        <ProfileField label="Location" value={candidate.location} />

        <ProfileField label="Department" value={candidate.department} />

        <ProfileField
          label="Professional Title"
          value={candidate.professionalTitle}
        />

        <ProfileField
          label="Years of Experience"
          value={`${candidate.yearsOfExperience} ${
            candidate.yearsOfExperience === 1 ? "year" : "years"
          }`}
        />
      </div>

      {candidate.bioSummary && (
        <div className="mt-6 border-t border-gray-100 pt-5">
          <h3 className="mb-2 text-sm font-medium text-gray-700">
            Professional Summary
          </h3>

          <p className="text-sm leading-6 text-gray-600">
            {candidate.bioSummary}
          </p>
        </div>
      )}
    </>
  );
}