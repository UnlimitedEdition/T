import { useQuery } from "@tanstack/react-query";
import { calculatePrice, type CalculatePriceInput, type PriceBreakdown } from "@/lib/supabase";
import { queryKeys } from "@/lib/queryKeys";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

/**
 * Debounces configurator inputs before hitting the edge function,
 * so dragging a slider doesn't fire a request per keystroke.
 */
export function useCalculatedPrice(
  params: CalculatePriceInput | null,
  { debounceMs = 500 }: { debounceMs?: number } = {},
) {
  const debounced = useDebouncedValue(params, debounceMs);

  return useQuery<PriceBreakdown>({
    queryKey: debounced ? queryKeys.price(debounced) : ["price", "idle"],
    queryFn: () => {
      if (!debounced) throw new Error("Missing configurator params");
      return calculatePrice(debounced);
    },
    enabled: debounced != null,
    staleTime: 30_000,
  });
}
