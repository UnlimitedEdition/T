import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createMaterial,
  deleteMaterial,
  updateMaterial,
  type MaterialInput,
} from "@/lib/supabase";
import { queryKeys } from "@/lib/queryKeys";

export function useCreateMaterial() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: MaterialInput) => createMaterial(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.materials.all }),
  });
}

export function useUpdateMaterial() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<MaterialInput> }) =>
      updateMaterial(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.materials.all }),
  });
}

export function useDeleteMaterial() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteMaterial(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.materials.all }),
  });
}
