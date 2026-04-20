import { useQuery } from "@tanstack/react-query";
import { getMaterials, type Material } from "@/lib/supabase";
import { queryKeys } from "@/lib/queryKeys";

export function useMaterials() {
  return useQuery<Material[]>({
    queryKey: queryKeys.materials.all,
    queryFn: getMaterials,
  });
}
