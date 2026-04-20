import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updatePricingConfig, type PricingConfig } from "@/lib/supabase";
import { queryKeys } from "@/lib/queryKeys";

export function useUpdatePricing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: number; patch: Partial<PricingConfig> }) =>
      updatePricingConfig(id, patch),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.pricing.all }),
  });
}
