import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFAQ, deleteFAQ, updateFAQ, type FAQInput } from "@/lib/supabase";
import { queryKeys } from "@/lib/queryKeys";

export function useCreateFAQ() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: FAQInput) => createFAQ(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.faqs.all }),
  });
}

export function useUpdateFAQ() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<FAQInput> }) =>
      updateFAQ(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.faqs.all }),
  });
}

export function useDeleteFAQ() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteFAQ(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.faqs.all }),
  });
}
