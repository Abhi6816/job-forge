import { useQuery } from "@tanstack/react-query";
import { request } from "./client";
import type { Job } from "./jobs";

export type Recommendation = Job & { reason?: string | null };

export const recommendationsQueryKey = ["recommendations"] as const;

export function useRecommendations() {
  return useQuery({
    queryKey: recommendationsQueryKey,
    queryFn: () => request<Recommendation[]>("/recommendations"),
    staleTime: 30_000,
  });
}