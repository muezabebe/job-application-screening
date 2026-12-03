"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, X } from "lucide-react";

import {
  updateCandidateProfile,
  type CandidateProfileInput,
} from "@/app/actions/userActions";

interface Props {
  candidate: Omit<CandidateProfileInput, "bioSummary"> & {
    email: string;
    bioSummary: string | null;
  };
  onCancel: () => void;
}

export default function EditCandidateProfileForm({
  candidate,
  onCancel,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [error, setError] = useState("");

  const [formData, setFormData] = useState<CandidateProfileInput>({
    fullName: candidate.fullName,
    phone: candidate.phone,
    location: candidate.location,
    department: candidate.department,
    professionalTitle: candidate.professionalTitle,
    yearsOfExperience: candidate.yearsOfExperience,
    bioSummary: candidate.bioSummary ?? "",
  });

  function handleChange(
    field: keyof CandidateProfileInput,
    value: string
  ) {
    setFormData((prev) => ({
      ...prev,
      [field]:
        field === "yearsOfExperience" ? Number(value) : value,
    }));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    startTransition(async () => {
      const result = await updateCandidateProfile(formData);

      if (!result.success) {
        setError(result.message);
        return;
      }

      onCancel();
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Full Name"
          value={formData.fullName}
          onChange={(value) => handleChange("fullName", value)}
          required
        />

        <FormField
          label="Email Address"
          value={candidate.email}
          disabled
        />

        <FormField
          label="Phone Number"
          value={formData.phone}
          onChange={(value) => handleChange("phone", value)}
          required
        />

        <FormField
          label="Location"
          value={formData.location}
          onChange={(value) => handleChange("location", value)}
          required
        />

        <FormField
          label="Department"
          value={formData.department}
          onChange={(value) => handleChange("department", value)}
          required
        />

        <FormField
          label="Professional Title"
          value={formData.professionalTitle}
          onChange={(value) =>
            handleChange("professionalTitle", value)
          }
          required
        />

        <FormField
          label="Years of Experience"
          type="number"
          value={String(formData.yearsOfExperience)}
          onChange={(value) =>
            handleChange("yearsOfExperience", value)
          }
          required
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          Professional Summary
        </label>

        <textarea
          value={formData.bioSummary}
          onChange={(e) =>
            handleChange("bioSummary", e.target.value)
          }
          rows={4}
          maxLength={2000}
          placeholder="Write a short professional summary..."
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <p className="mt-1 text-right text-xs text-gray-400">
          {formData.bioSummary.length}/2000
        </p>
      </div>

      <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <X size={16} />
          Cancel
        </button>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save size={16} />
              Save Changes
            </>
          )}
        </button>
      </div>
    </form>
  );
}

function FormField({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  type?: string;
  required?: boolean;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        required={required}
        disabled={disabled}
        min={type === "number" ? 0 : undefined}
        max={type === "number" ? 60 : undefined}
        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
      />
    </div>
  );
}