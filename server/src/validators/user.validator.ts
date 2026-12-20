import { z } from 'zod';

export const updateUserRoleSchema = z.object({
  role: z.enum(['ADMIN', 'STAFF']),
});

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(100, 'Name cannot exceed 100 characters.'),
});

export const submitPromotionRequestSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(10, 'Please provide at least 10 characters explaining your request.')
    .max(1000, 'Reason cannot exceed 1000 characters.'),
});

export const reviewPromotionRequestSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  reviewNote: z
    .string()
    .trim()
    .max(1000, 'Review note cannot exceed 1000 characters.')
    .optional(),
});

export type UpdateUserRoleInput = z.infer<
  typeof updateUserRoleSchema
>;

export type UpdateProfileInput = z.infer<
  typeof updateProfileSchema
>;

export type SubmitPromotionRequestInput = z.infer<
  typeof submitPromotionRequestSchema
>;

export type ReviewPromotionRequestInput = z.infer<
  typeof reviewPromotionRequestSchema
>;