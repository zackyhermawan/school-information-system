import { AssignmentStatus } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { AssignmentQueryInput, CreateAssignmentInput, UpdateAssignmentInput } from "./assignment.valitaion";
import { SavedAttachment } from "../../services/storage.service";

export const findById =  async (id: string) => {
  return prisma.assignment.findUnique({
    where: { id },
    include: {
      teachingAssignment: {
        select: {
          teacher: {
            select: {
              userId: true
            }
          },
          classGroupId: true
        }
      },
      attachments: {
        orderBy: { createdAt: 'asc' },
      },
      submissions: true
    },
  });
}

export const findManyByTeachingAssignment = async (teachingAssignmentId: string) => {
   return prisma.assignment.findMany({
    where: { teachingAssignmentId },
    include: {
      teachingAssignment: {
        select: {
          classGroup: true,
          subject: true
        }
      },
      _count: { select: { submissions: true, attachments: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export const createAssignment = async (data: CreateAssignmentInput) => {
    return prisma.assignment.create({
      data,
      include: {
        attachments: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
}

export const updateAssignment = async (id: string, data: UpdateAssignmentInput) => {
    return prisma.assignment.update({
      where: { id },
      data,
      include: {
        attachments: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
}

export const updateStatus = async (id: string, status: AssignmentStatus) => {
  return prisma.assignment.update({
    where: {id},
    data: {
      status
    }
  })
}

export const remove = async (id: string) => {
    return prisma.assignment.delete({
      where: { id },
    });
}

export const findAssignmentAttachmentById = async (id: string) => {
  return prisma.assignmentAttachment.findUnique({
    where: { id },
    include: {
      assignment: {
        select: {
          teachingAssignment: {
            select: {
              teacher: {
                select: {
                  userId: true
                }
              }
            }
          }
        }
      }
    }
  });
};

export const findAssignmentAttachmentsByAssignmentId = async (assignmentId: string) => {
  return prisma.assignmentAttachment.findMany({
    where: { assignmentId },
    orderBy: { createdAt: 'asc' },
  });
};

export const countAssignmentAttachments = async (assignmentId: string) => {
  return prisma.assignmentAttachment.count({
    where: { assignmentId },
  });
};

export const createAssignmentAttachments = async (assignmentId: string, attachments: SavedAttachment[]) => {
  await prisma.assignmentAttachment.createMany({
    data: attachments.map((item) => ({
      assignmentId,
      ...item,
    })),
  });

  return findAssignmentAttachmentsByAssignmentId(assignmentId);
};

export const deleteAssignmentAttachmentById = async (attachmentId: string) => {
  return prisma.assignmentAttachment.delete({
    where: { id: attachmentId },
  });
};

export const findManyForStudent = async (teachingAssignmentId: string) => {
   return prisma.assignment.findMany({
    where: { 
      teachingAssignmentId,
      status: {
        in: ["PUBLISHED", "CLOSED"]
      }
     },
    include: {
      _count: { select: { submissions: true, attachments: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export const findStudentAndClassGroup = (userId: string, classGroupId: string) => {
    return prisma.studentEnrollment.findFirst({
        where: {
            student: {
              userId
            },
            classGroupId
        },
        include: {
            student: true,
            classGroup: true,
        }
    })
}

export const findVerifiedChildEnrollment = async (parentUserId: string, studentId: string, classGroupId: string) => {
  return prisma.studentEnrollment.findFirst({
    where: {
      studentId,
      classGroupId,
      student: {
        guardians: {
          some: {
            parent: {
              userId: parentUserId,
            },
          },
        },
      },
    },
    select: {
      id: true,
      studentId: true,
      classGroupId: true,
    },
  });
};

export const findManyForStudentWithSubmission = async (teachingAssignmentId: string, studentEnrollmentId: string) => {
  return prisma.assignment.findMany({
    where: {
      teachingAssignmentId,
      status: {
        in: ['PUBLISHED', 'CLOSED'],
      },
    },
    include: {
      _count: { select: { attachments: true } },
      submissions: {
        where: { studentEnrollmentId },
        select: {
          id: true,
          status: true,
          submittedAt: true,
          reviewedAt: true,
          _count: { select: { attachments: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
};