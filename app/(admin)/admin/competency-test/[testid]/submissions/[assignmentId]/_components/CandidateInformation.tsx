import { User, Briefcase } from "lucide-react";

interface Props {
  candidate: {
    fullName: string;
    email: string;
    phone: string;
  };
  jobTitle: string;
}

export default function CandidateInformation({
  candidate,
  jobTitle,
}: Props) {
  const items = [
    { label: "Full Name", value: candidate.fullName },
    { label: "Email", value: candidate.email },
    { label: "Phone", value: candidate.phone },
    { label: "Applied Position", value: jobTitle },
  ];

  return (
    <section className="rounded-xl border bg-white p-6">
      <div className="mb-5 flex items-center gap-2">
        <User size={20} className="text-blue-600" />
        <h2 className="font-semibold text-gray-900">
          Candidate Information
        </h2>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item.label}>
            <p className="text-xs font-medium uppercase text-gray-400">
              {item.label}
            </p>
            <p className="mt-1 text-sm font-medium text-gray-800">
              {item.value || "—"}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}