import { apiFetch, parseJsonResponse } from './api';
import type { UserRole } from '../types/auth';

const PROMOTION_REQUESTS_ENDPOINT = '/api/promotion-requests';

export type PromotionRequestStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED';

export interface PromotionRequestUser {
  id: string;
  name: string;
  email?: string;
  role?: UserRole;
}

export interface PromotionRequest {
  id: string;
  requesterId: string;
  reviewedById: string | null;
  pendingRequesterId: string | null;
  reason: string;
  reviewNote: string | null;
  status: PromotionRequestStatus;
  createdAt: string;
  updatedAt: string;
  reviewedAt: string | null;
  requester?: PromotionRequestUser;
  reviewer: Pick<PromotionRequestUser, 'id' | 'name'> | null;
}

interface PromotionRequestResponse {
  success: boolean;
  message: string;
  request: PromotionRequest;
}

interface GetPromotionRequestsResponse {
  success: boolean;
  requests: PromotionRequest[];
  message?: string;
}

export interface ReviewPromotionRequestInput {
  status: 'APPROVED' | 'REJECTED';
  reviewNote?: string;
}

export async function submitPromotionRequest(
  reason: string,
): Promise<PromotionRequestResponse> {
  const response = await apiFetch(PROMOTION_REQUESTS_ENDPOINT, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });

  return parseJsonResponse<PromotionRequestResponse>(
    response,
    'Unable to submit promotion request.',
  );
}

export async function getMyPromotionRequests(): Promise<
  PromotionRequest[]
> {
  const response = await apiFetch(
    `${PROMOTION_REQUESTS_ENDPOINT}/mine`,
  );

  const data = await parseJsonResponse<GetPromotionRequestsResponse>(
    response,
    'Unable to fetch your promotion requests.',
  );

  return data.requests;
}

export async function getPromotionRequests(): Promise<
  PromotionRequest[]
> {
  const response = await apiFetch(PROMOTION_REQUESTS_ENDPOINT);

  const data = await parseJsonResponse<GetPromotionRequestsResponse>(
    response,
    'Unable to fetch promotion requests.',
  );

  return data.requests;
}

export async function reviewPromotionRequest(
  id: string,
  input: ReviewPromotionRequestInput,
): Promise<PromotionRequestResponse> {
  const response = await apiFetch(
    `${PROMOTION_REQUESTS_ENDPOINT}/${encodeURIComponent(id)}/review`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    },
  );

  return parseJsonResponse<PromotionRequestResponse>(
    response,
    'Unable to review promotion request.',
  );
}