import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewService } from '../services/reviewService';
import { toast } from 'sonner';

export const useProductReviews = (productId: string, params?: any) => {
  return useQuery({
    queryKey: ['reviews', 'product', productId, params],
    queryFn: () => reviewService.getProductReviews(productId, params),
    enabled: !!productId
  });
};

export const useProductRatingSummary = (productId: string) => {
  return useQuery({
    queryKey: ['reviews', 'summary', productId],
    queryFn: () => reviewService.getProductRatingSummary(productId),
    enabled: !!productId
  });
};

export const useReviewEligibility = (productId: string) => {
  return useQuery({
    queryKey: ['reviews', 'eligibility', productId],
    queryFn: () => reviewService.checkEligibility(productId),
    enabled: !!productId,
    retry: false
  });
};

export const useCustomerReviews = () => {
  return useQuery({
    queryKey: ['reviews', 'customer'],
    queryFn: () => reviewService.getCustomerReviews()
  });
};

export const useAdminReviews = (params?: any) => {
  return useQuery({
    queryKey: ['reviews', 'admin', params],
    queryFn: () => reviewService.getAdminReviews(params)
  });
};

export const useCreateReview = (productId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => reviewService.createReview(productId, data),
    onSuccess: () => {
      toast.success('Review submitted successfully! It will be visible after moderation.');
      queryClient.invalidateQueries({ queryKey: ['reviews', 'eligibility', productId] });
      queryClient.invalidateQueries({ queryKey: ['reviews', 'customer'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    }
  });
};

export const useUpdateReview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string, data: any }) => reviewService.updateReview(id, data),
    onSuccess: () => {
      toast.success('Review updated! It is pending moderation.');
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update review');
    }
  });
};

export const useDeleteReview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reviewService.deleteReview(id),
    onSuccess: () => {
      toast.success('Review deleted');
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
    }
  });
};

export const useModerateReview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action, reason }: { id: string, action: 'approve' | 'reject' | 'hide', reason?: string }) => 
      reviewService.moderateReview(id, action, reason),
    onSuccess: (_, variables) => {
      toast.success(`Review ${variables.action}d successfully`);
      queryClient.invalidateQueries({ queryKey: ['reviews', 'admin'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Moderation failed');
    }
  });
};
