export type FormState = {
  success?: boolean;
  error?: string | null;
} | null;

export type CandidateSearchFilters = {
  search?: string;
  minExperience?: number;
  jobTitle?: string;
};

export type ActionResult<T> = {
  success: boolean;
  data?: T;
  error?: string;
};
