// READ AND VALIDATE A REQUIRED STRING FROM FORM DATA.
export function requiredText(
  formData: FormData,
  field: string
): string {
  const value = formData.get(field);

  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${field} is required.`);
  }

  return value.trim();
}

// VALIDATE A NON-NEGATIVE WHOLE NUMBER.
export function nonNegativeInteger(
  value: unknown,
  field: string
): number {
  const parsed =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : NaN;

  if (
    !Number.isInteger(parsed) ||
    !Number.isFinite(parsed) ||
    parsed < 0
  ) {
    throw new Error(`${field} must be a non-negative integer.`);
  }

  return parsed;
}

// VALIDATE AND PARSE A YYYY-MM-DD DEADLINE.
export function parseDeadline(
  value: string | null
): Date | null {
  if (value === null || value.trim() === "") {
    return null;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error("Deadline must use YYYY-MM-DD format.");
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new Error("Invalid deadline date.");
  }

  return date;
}

// EXTRACT AND VALIDATE ALL JOB POSTING FORM FIELDS.
export function parseJobForm(formData: FormData) {
  const title = requiredText(formData, "title");
  const description = requiredText(formData, "description");

  const departments = [
    ...new Set(
      formData
        .getAll("departments")
        .filter(
          (value): value is string =>
            typeof value === "string" && value.trim().length > 0
        )
        .map((value) => value.trim())
    ),
  ];

  if (departments.length === 0) {
    throw new Error("Please select at least one department.");
  }

  const minYearsExp = nonNegativeInteger(
    formData.get("minYearsExp") ?? "0",
    "Minimum years of experience"
  );

  const skillsValue = formData.get("requiredSkills");

  if (
    skillsValue !== null &&
    typeof skillsValue !== "string"
  ) {
    throw new Error("Invalid required skills.");
  }

  const deadlineValue = formData.get("deadline");

  if (
    deadlineValue !== null &&
    typeof deadlineValue !== "string"
  ) {
    throw new Error("Invalid deadline.");
  }

  const requiredSkills = [
    ...new Set(
      (skillsValue ?? "")
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean)
    ),
  ];

  return {
    title,
    description,
    departments,
    minYearsExp,
    requiredSkills,
    deadline: parseDeadline(deadlineValue),
  };
}
