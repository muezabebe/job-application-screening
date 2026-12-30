"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "./_lib/auth";
import { getErrorMessage } from "./_lib/errors";
import { nonNegativeInteger } from "./_lib/form";
import type { ActionResult, CandidateSearchFilters } from "./types";

// GET JOB TITLES FROM DATABASE
export async function adminGetJobTitles(): Promise<
  ActionResult<string[]>
> {
  try {
    await requireAdmin();

    const jobs = await prisma.jobPosting.findMany({
      select: { title: true },
      distinct: ["title"],
      orderBy: { title: "asc" },
    });

    return {
      success: true,
      data: jobs.map((job) => job.title),
    };
  } catch (error) {
    console.error("Failed to fetch job titles:", error);

    return {
      success: false,
      error: getErrorMessage(error, "Failed to fetch job titles."),
    };
  }
}

// SEARCH CANDIDATES BY NAME, EXPERIENCE, AND JOB TITLE
export async function adminSearchCandidates(
  filters: CandidateSearchFilters
) {
  try {
    await requireAdmin();

    const search =
      typeof filters?.search === "string"
        ? filters.search.trim()
        : "";

    const minExperience = nonNegativeInteger(
      filters?.minExperience ?? 0,
      "Minimum experience"
    );

    const jobTitle =
      typeof filters?.jobTitle === "string" &&
      filters.jobTitle.trim()
        ? filters.jobTitle.trim()
        : "ALL";

    const candidates = await prisma.candidate.findMany({
      where: {
        ...(search && {
          fullName: {
            contains: search,
            mode: "insensitive",
          },
        }),

        ...(minExperience > 0 && {
          yearsOfExperience: {
            gte: minExperience,
          },
        }),

        ...(jobTitle !== "ALL" && {
          applications: {
            some: {
              job: {
                title: jobTitle,
              },
            },
          },
        }),
      },

      include: {
        applications: {
          include: {
            job: {
              select: {
                id: true,
                title: true,
                departments: true,
              },
            },
            scoreResult: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },

      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return {
      success: true as const,
      data: candidates,
    };
  } catch (error) {
    console.error("Failed to search candidates:", error);

    return {
      success: false as const,
      error: getErrorMessage(
        error,
        "Failed to retrieve candidates."
      ),
    };
  }
}
