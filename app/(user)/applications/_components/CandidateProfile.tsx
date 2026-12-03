"use client";

import { useState } from "react";

import CandidateProfileHeader from "./candidate-profile/CandidateProfileHeader";
import CandidateProfileDetails from "./candidate-profile/CandidateProfileDetails";
import EditCandidateProfileForm from "./candidate-profile/EditCandidateProfileForm";

interface CandidateProfileProps {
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
}

export default function CandidateProfile({
  candidate,
}: CandidateProfileProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <CandidateProfileHeader
        fullName={candidate.fullName}
        professionalTitle={candidate.professionalTitle}
        email={candidate.email}
        isExpanded={isExpanded}
        onToggle={() => setIsExpanded((prev) => !prev)}
      />

      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
          isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-gray-100 p-5">
            {isEditing ? (
              <>
                <div className="mb-5">
                  <h3 className="text-sm font-semibold text-gray-800">
                    Edit Profile Information
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Update your personal and professional details.
                  </p>
                </div>

                <EditCandidateProfileForm
                  candidate={candidate}
                  onCancel={() => setIsEditing(false)}
                />
              </>
            ) : (
              <CandidateProfileDetails
                candidate={candidate}
                onEdit={() => setIsEditing(true)}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}