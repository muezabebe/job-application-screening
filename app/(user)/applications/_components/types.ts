import type { Prisma } from "@prisma/client";

export type ApplicationWithDetails = Prisma.ApplicationGetPayload<{
  include: {
    job: {
      select: {
        id: true;
        title: true;
        departments: true;
        deadline: true;
      };
    };
    scoreResult: true;
    testAssignments: {
      include: {
        test: {
          select: {
            id: true;
            title: true;
            description: true;
            duration: true;
          };
        };
      };
    };
  };
}>;

export type TestAssignmentWithTest = Prisma.TestAssignmentGetPayload<{
  include: {
    test: {
      select: {
        id: true;
        title: true;
        description: true;
        duration: true;
      };
    };
  };
}>;