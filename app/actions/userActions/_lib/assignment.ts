import { auth } from "@/app/auth";
import { prisma } from "@/lib/prisma";

// Not a "use server" file, so the browser cannot call these.

export async function getAuthorizedAssignment(assignmentId: string) {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
    },
  });

  if (
    !user ||
    user.role !== "APPLICANT" ||
    user.status !== "ACTIVE"
  ) {
    return null;
  }

  const candidate = await prisma.candidate.findFirst({
    where: {
      OR: [
        { userId: user.id },
        ...(user.email
          ? [{ email: user.email, userId: null }]
          : []),
      ],
    },
    select: { id: true },
  });

  if (!candidate) return null;

  const assignment = await prisma.testAssignment.findFirst({
    where: {
      id: assignmentId,
      application: {
        candidateId: candidate.id,
      },
    },
    include: {
      test: {
        select: {
          duration: true,
          status: true,
        },
      },
    },
  });

  return assignment;
}

export function getExpiryTime(
  startedAt: Date,
  duration: number,
  assignmentDeadline: Date | null
) {
  const durationExpiry = new Date(
    startedAt.getTime() + duration * 60 * 1000
  );

  if (
    assignmentDeadline &&
    assignmentDeadline.getTime() < durationExpiry.getTime()
  ) {
    return assignmentDeadline;
  }

  return durationExpiry;
}
