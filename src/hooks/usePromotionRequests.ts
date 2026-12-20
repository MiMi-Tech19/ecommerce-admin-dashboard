import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { useAuth } from '../context/AuthContext';

import {
  getMyPromotionRequests,
  getPromotionRequests,
  submitPromotionRequest,
  reviewPromotionRequest,
} from '../services/promotionRequests';

import type {
  ReviewPromotionRequestInput,
} from '../services/promotionRequests';

const MY_REQUESTS_KEY = ['promotionRequests', 'mine'];
const ALL_REQUESTS_KEY = ['promotionRequests', 'all'];

export function useMyPromotionRequests() {
  const {isAuthenticated} = useAuth();

  return useQuery({
    queryKey: MY_REQUESTS_KEY,
    queryFn: getMyPromotionRequests,
    enabled: isAuthenticated,
  });
}

export function usePromotionRequests() {
  const { isAuthenticated, user } = useAuth();

  return useQuery({
    queryKey: ALL_REQUESTS_KEY,
    queryFn: getPromotionRequests,
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });
}

export function useSubmitPromotionRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: submitPromotionRequest,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: MY_REQUESTS_KEY,
        }),
        queryClient.invalidateQueries({
          queryKey: ALL_REQUESTS_KEY,
        }),
      ]);
    },
  });
}

export function useReviewPromotionRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: ReviewPromotionRequestInput;
    }) => reviewPromotionRequest(id, input),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ALL_REQUESTS_KEY,
        }),
        queryClient.invalidateQueries({
          queryKey: MY_REQUESTS_KEY,
        }),
        queryClient.invalidateQueries({
          queryKey: ['users'],
        }),
      ]);
    },
  });
}