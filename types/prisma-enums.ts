
export const UserRole = {
  ADMIN: "ADMIN",
  APPLICANT: "APPLICANT",
} as const;

export const UserStatus = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
} as const;

export const ApplicationStatus = {
  SUBMITTED: "SUBMITTED",
  UNDER_REVIEW: "UNDER_REVIEW",
  SCREENED: "SCREENED",
  SHORTLISTED: "SHORTLISTED",
  INTERVIEWING: "INTERVIEWING",
  HIRED: "HIRED",
  REJECTED: "REJECTED",
  RESERVE_1: "RESERVE_1",
  RESERVE_2: "RESERVE_2",
  RESERVE_3: "RESERVE_3",
} as const;

export const MatchRating = {
  HIGH: "HIGH",
  MEDIUM: "MEDIUM",
  LOW: "LOW",
  UNQUALIFIED: "UNQUALIFIED",
} as const;

export const QuestionType = {
  MULTIPLE_CHOICE: "MULTIPLE_CHOICE",
  TRUE_FALSE: "TRUE_FALSE",
  SHORT_ANSWER: "SHORT_ANSWER",
  ESSAY: "ESSAY",
} as const;

export const CompetencyTestStatus = {
  DRAFT: "DRAFT",
  PUBLISHED: "PUBLISHED",
  ARCHIVED: "ARCHIVED",
} as const;

export const TestAssignmentStatus = {
  ASSIGNED: "ASSIGNED",
  IN_PROGRESS: "IN_PROGRESS",
  SUBMITTED: "SUBMITTED",
  GRADED: "GRADED",
  EXPIRED: "EXPIRED",
} as const;
