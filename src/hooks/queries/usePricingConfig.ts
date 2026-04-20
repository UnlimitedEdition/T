import { useQuery } from "@tanstack/react-query";
import { getPricingConfig, type PricingConfig } from "@/lib/supabase";
import { queryKeys } from "@/lib/queryKeys";

export function usePricingConfig() {
  return useQuery<PricingConfig[]>({
    queryKey: queryKeys.pricing.all,
    queryFn: getPricingConfig,
  });
}
