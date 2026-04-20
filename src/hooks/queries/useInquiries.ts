import { useQuery } from "@tanstack/react-query";
import { getInquiries, type Inquiry } from "@/lib/supabase";
import { queryKeys } from "@/lib/queryKeys";

export function useInquiries() {
  return useQuery<Inquiry[]>({
    queryKey: queryKeys.inquiries.all,
    queryFn: getInquiries,
  });
}
