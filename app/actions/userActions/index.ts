// No "use server" here. Each action file already has it.

export type { CandidateProfileInput } from "./types";

export { submitApplication } from "./submit-application";
export { updateCandidateProfile } from "./profile";
export { saveTestAnswer, submitTest } from "./tests";
