import { useQuery } from "@tanstack/react-query";
import { getReviews, type Review, type ReviewsOptions } from "@/lib/supabase";
import { queryKeys } from "@/lib/queryKeys";

export function useReviews(options: ReviewsOptions = {}) {
  const { verifiedOnly = true, limit } = options;
  return useQuery<Review[]>({
    queryKey: queryKeys.reviews.list({ verifiedOnly, limit }),
    queryFn: () => getReviews({ verifiedOnly, limit }),
  });
}
