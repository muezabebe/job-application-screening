import { prisma } from "@/lib/prisma";

type SaveCandidateInput = {
  user: { id: string; name: string | null };
  email: string;
  sessionName?: string | null;
  phone: string;
  location: string;
  department: string;
  professionalTitle: string;
  yearsOfExperience: number;
  bioSummary: string;
};

// Finds the candidate for this user, then creates or updates it.
export async function saveCandidate({
  user,
  email,
  sessionName,
  phone,
  location,
  department,
  professionalTitle,
  yearsOfExperience,
  bioSummary,
}: SaveCandidateInput) {
  // 7. Fetch or create Candidate profile using userId
  let candidate = await prisma.candidate.findUnique({
    where: {
      userId: user.id,
    },
  });

  if (!candidate) {
    // Check whether a Candidate already exists with this email
    candidate = await prisma.candidate.findUnique({
      where: {
        email: email,
      },
    });

    if (candidate) {
      // Connect the existing Candidate to this User
      candidate = await prisma.candidate.update({
        where: {
          id: candidate.id,
        },
        data: {
          userId: user.id,
          phone,
          location,
          department,
          professionalTitle,
          yearsOfExperience,
          bioSummary,
        },
      });
    } else {
      // Create a new Candidate profile
      candidate = await prisma.candidate.create({
        data: {
          userId: user.id,
          fullName: user.name || sessionName || "Applicant",
          email: email,
          phone,
          location,
          department,
          professionalTitle,
          yearsOfExperience,
          bioSummary,
        },
      });
    }
  } else {
    // Update the existing Candidate profile
    candidate = await prisma.candidate.update({
      where: {
        id: candidate.id,
      },
      data: {
        email: email,
        phone: phone || candidate.phone,
        location: location || candidate.location,
        department: department || candidate.department,
        professionalTitle: professionalTitle || candidate.professionalTitle,
        yearsOfExperience,
        bioSummary: bioSummary || candidate.bioSummary,
      },
    });
  }

  return candidate;
}
