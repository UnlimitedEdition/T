import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createWork, deleteWork, updateWork, type WorkInput } from "@/lib/supabase";
import { queryKeys } from "@/lib/queryKeys";

export function useCreateWork() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: WorkInput) => createWork(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.works.all }),
  });
}

export function useUpdateWork() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<WorkInput> }) =>
      updateWork(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.works.all }),
  });
}

export function useDeleteWork() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteWork(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.works.all }),
  });
}
