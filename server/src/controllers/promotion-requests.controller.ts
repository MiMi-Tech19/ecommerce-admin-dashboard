import type { Response } from 'express';
import { prisma } from '../config/database.js';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import {
  submitPromotionRequestSchema,
  reviewPromotionRequestSchema,
} from '../validators/user.validator.js';

function hasPrismaCode(error: unknown, code: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === code
  );
}

// Staff: Submit a promotion request.
export async function submitPromotionRequest(
  req: AuthenticatedRequest,
  res: Response,
) {
  const result = submitPromotionRequestSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid promotion request.',
      errors: result.error.flatten(),
    });
  }

  const requesterId = req.user!.userId;

  try {
    const request = await prisma.promotionRequest.create({
      data: {
        requesterId,
        pendingRequesterId: requesterId,
        reason: result.data.reason,
      },
      include: {
        requester: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Promotion request submitted successfully.',
      request,
    });
  } catch (error) {
    if (hasPrismaCode(error, 'P2002')) {
      return res.status(409).json({
        success: false,
        message: 'You already have a pending promotion request.',
      });
    }

    throw error;
  }
}

// Staff: View their own promotion request history.
export async function getMyPromotionRequests(
  req: AuthenticatedRequest,
  res: Response,
) {
  const requests = await prisma.promotionRequest.findMany({
    where: {
      requesterId: req.user!.userId,
    },
    include: {
      reviewer: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return res.status(200).json({
    success: true,
    requests,
  });
}

// Admin: View all promotion requests.
export async function getPromotionRequests(
  _req: AuthenticatedRequest,
  res: Response,
) {
  const requests = await prisma.promotionRequest.findMany({
    include: {
      requester: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      reviewer: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return res.status(200).json({
    success: true,
    requests,
  });
}

// Admin: Approve or reject a promotion request.
export async function reviewPromotionRequest(
  req: AuthenticatedRequest,
  res: Response,
) {
  const requestId = req.params.id;

  if (typeof requestId !== 'string' || !requestId.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Invalid promotion request ID.',
    });
  }

  const result = reviewPromotionRequestSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid review data.',
      errors: result.error.flatten(),
    });
  }

  const { status, reviewNote } = result.data;

  try {
    const outcome = await prisma.$transaction(
      async (tx) => {
        const existingRequest = await tx.promotionRequest.findUnique({
          where: {
            id: requestId,
          },
          include: {
            requester: {
              select: {
                id: true,
                role: true,
              },
            },
          },
        });

        if (!existingRequest) {
          return {
            status: 404,
            body: {
              success: false,
              message: 'Promotion request not found.',
            },
          };
        }

        if (existingRequest.status !== 'PENDING') {
          return {
            status: 409,
            body: {
              success: false,
              message: 'This promotion request has already been reviewed.',
            },
          };
        }

        if (
          status === 'APPROVED' &&
          existingRequest.requester.role !== 'STAFF'
        ) {
          return {
            status: 409,
            body: {
              success: false,
              message: 'This user is already an administrator.',
            },
          };
        }

        // Approval and role promotion happen in the same transaction.
        if (status === 'APPROVED') {
          await tx.user.update({
            where: {
              id: existingRequest.requesterId,
            },
            data: {
              role: 'ADMIN',
            },
          });
        }

        const reviewedRequest = await tx.promotionRequest.update({
          where: {
            id: requestId,
          },
          data: {
            status,
            reviewNote: reviewNote ?? null,
            reviewedById: req.user!.userId,
            reviewedAt: new Date(),
            pendingRequesterId: null,
          },
          include: {
            requester: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
            reviewer: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        });

        return {
          status: 200,
          body: {
            success: true,
            message:
              status === 'APPROVED'
                ? 'Promotion request approved. User is now an administrator.'
                : 'Promotion request rejected.',
            request: reviewedRequest,
          },
        };
      },
      {
        isolationLevel: 'Serializable',
      },
    );

    return res.status(outcome.status).json(outcome.body);
  } catch (error) {
    if (hasPrismaCode(error, 'P2034')) {
      return res.status(409).json({
        success: false,
        message: 'A concurrent review occurred. Please try again.',
      });
    }

    throw error;
  }
}