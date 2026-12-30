import prisma from "@/lib/prisma";
import { auth } from "@/app/auth";

// Not a "use server" file, so the browser cannot call this.

export async function requireAdmin() {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized. Please sign in.");
  }

  const admin = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      id: true,
      role: true,
      status: true,
    },
  });

  if (
    !admin ||
    admin.role !== "ADMIN" ||
    admin.status !== "ACTIVE"
  ) {
    throw new Error(
      "Unauthorized. Active administrator access required."
    );
  }

  return admin;
}
