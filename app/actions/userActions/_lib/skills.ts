export function parseSkills(skillsRaw: string) {
  let extractedSkills: string[] = [];

  if (skillsRaw) {
    try {
      const parsed = JSON.parse(skillsRaw);

      if (Array.isArray(parsed)) {
        extractedSkills = parsed.filter(
          (skill): skill is string => typeof skill === "string",
        );
      }
    } catch {
      extractedSkills = skillsRaw
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);
    }
  }

  return extractedSkills;
}
