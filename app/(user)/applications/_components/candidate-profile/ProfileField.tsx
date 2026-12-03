interface ProfileFieldProps {
  label: string;
  value: string;
}

export default function ProfileField({
  label,
  value,
}: ProfileFieldProps) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-medium text-gray-800">
        {value || "Not provided"}
      </p>
    </div>
  );
}