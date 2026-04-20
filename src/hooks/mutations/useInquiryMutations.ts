import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  submitInquiry,
  updateInquiryStatus,
  type InquiryInput,
  type InquiryStatus,
} from "@/lib/supabase";
import { queryKeys } from "@/lib/queryKeys";

export function useSubmitInquiry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: InquiryInput) => submitInquiry(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.inquiries.all }),
  });
}

export function useUpdateInquiryStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: InquiryStatus }) =>
      updateInquiryStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.inquiries.all }),
  });
}
