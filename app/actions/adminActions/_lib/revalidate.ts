import { revalidatePath } from "next/cache";

// REVALIDATE PAGES THAT DISPLAY JOB POSTINGS.
export function refreshJobPages() {
  revalidatePath("/admin");
  revalidatePath("/jobs");
  revalidatePath("/admin/applications");
}
