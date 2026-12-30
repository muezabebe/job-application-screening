"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "./_lib/auth";

/* User management*/


type UserRole = "ADMIN" | "APPLICANT";
type UserStatus = "ACTIVE" | "INACTIVE";

export async function updateUserRole(
  userId: string,
  role: UserRole
) {
  try {
    const admin = await requireAdmin();

    if (!userId || !["ADMIN", "APPLICANT"].includes(role)) {
      return { success: false, message: "Invalid user or role." };
    }

    if (userId === admin.id) {
      return {
        success: false,
        message: "You cannot change your own administrator role.",
      };
    }

    await prisma.$transaction(async (tx) => {
      const target = await tx.user.findUnique({
        where: { id: userId },
        select: { id: true, role: true, status: true },
      });

      if (!target) throw new Error("User not found.");

      if (
        target.role === "ADMIN" &&
        target.status === "ACTIVE" &&
        role !== "ADMIN"
      ) {
        const activeAdmins = await tx.user.count({
          where: { role: "ADMIN", status: "ACTIVE" },
        });

        if (activeAdmins <= 1) {
          throw new Error("You cannot demote the last active administrator.");
        }
      }

      await tx.user.update({
        where: { id: userId },
        data: { role },
      });
    });

    revalidatePath("/admin/users");

    return { success: true, message: "User role updated successfully." };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update user role.",
    };
  }
}

export async function updateUserStatus(
  userId: string,
  status: UserStatus
) {
  try {
    const admin = await requireAdmin();

    if (!userId || !["ACTIVE", "INACTIVE"].includes(status)) {
      return { success: false, message: "Invalid user or status." };
    }

    if (userId === admin.id) {
      return {
        success: false,
        message: "You cannot deactivate your own account.",
      };
    }

    await prisma.$transaction(async (tx) => {
      const target = await tx.user.findUnique({
        where: { id: userId },
        select: { id: true, role: true, status: true },
      });

      if (!target) throw new Error("User not found.");

      if (
        target.role === "ADMIN" &&
        target.status === "ACTIVE" &&
        status === "INACTIVE"
      ) {
        const activeAdmins = await tx.user.count({
          where: { role: "ADMIN", status: "ACTIVE" },
        });

        if (activeAdmins <= 1) {
          throw new Error("You cannot deactivate the last active administrator.");
        }
      }

      await tx.user.update({
        where: { id: userId },
        data: { status },
      });
    });

    revalidatePath("/admin/users");

    return {
      success: true,
      message:
        status === "ACTIVE"
          ? "User account activated successfully."
          : "User account deactivated successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update account status.",
    };
  }
}
