import { prisma } from "../../lib/prisma";
import { SavedAttachment } from "../../services/storage.service";

export const findEnrollmentById = async (userId: string) => {
  return prisma.studentEnrollment.findFirst({
    where: {
      student: { userId },
    }
  });
};

export const findByAssignmentAndEnrollment = async (assignmentId: string, studentEnrollmentId: string) => {
    return prisma.assignmentSubmission.findUnique({
      where: {
        assignmentId_studentEnrollmentId: {
          assignmentId,
          studentEnrollmentId,
        },
      },
      include: {
        attachments: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
}

export const findManyByAssignment = async (assignmentId: string) => {
    return prisma.assignmentSubmission.findMany({
      where: { assignmentId },
      include: {
        studentEnrollment: true,
        attachments: {
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { submittedAt: 'desc' },
    });
}

export const upsertSubmissionRecord = async (assignmentId: string, studentEnrollmentId: string, attachments: SavedAttachment[]) => {
  const now = new Date();

  return prisma.$transaction(async (tx) => {
    const submission = await tx.assignmentSubmission.upsert({
        where: {
            assignmentId_studentEnrollmentId: {
                assignmentId,
                studentEnrollmentId,
            },
        },
        create: {
            assignmentId,
            studentEnrollmentId,
            status: 'SUBMITTED',
            submittedAt: now,
        },
        update: {
            status: 'SUBMITTED',
            submittedAt: now,
        },
    })

    await tx.submissionAttachment.createMany({
        data: attachments.map((item) => ({
            submissionId: submission.id,
            fileUrl: item.fileUrl,
            fileName: item.fileName,
            mimeType: item.mimeType,
            fileSize: item.fileSize,
        }))
    })

    return tx.assignmentSubmission.findUnique({
        where: {
            id: submission.id
        },
        include: {
            attachments: {
                orderBy: { createdAt: 'asc' }
            }
        }
    })
  })
};
