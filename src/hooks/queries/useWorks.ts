import { useQuery } from "@tanstack/react-query";
import { getWorks, type Work } from "@/lib/supabase";
import { queryKeys } from "@/lib/queryKeys";

export function useWorks(limit?: number) {
  return useQuery<Work[]>({
    queryKey: queryKeys.works.list(limit),
    queryFn: () => getWorks(limit),
  });
}
