import { useQuery } from "@tanstack/react-query";
import { getFAQs, type FAQ } from "@/lib/supabase";
import { queryKeys } from "@/lib/queryKeys";

export function useFAQs() {
  return useQuery<FAQ[]>({
    queryKey: queryKeys.faqs.all,
    queryFn: getFAQs,
  });
}
