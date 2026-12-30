import { Prisma } from "@prisma/client";

// CONVERT DATABASE / RUNTIME ERRORS INTO USER-FACING MESSAGES.
export function getErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") {
      return "The requested record was not found.";
    }

    if (error.code === "P2002") {
      return "A record with these unique values already exists.";
    }

    if (error.code === "P2003") {
      return "This operation conflicts with related records.";
    }
  }

  return error instanceof Error ? error.message : fallback;
}
