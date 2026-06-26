import { useQuery } from "@tanstack/react-query";
import { request } from "./client";

export type DashboardStats = {
  jobs_matched: number;
  applications: number;
  avg_ai_score: number | null;
};

export const statsQueryKey = ["stats"] as const;

export function useStats() {
  return useQuery({
    queryKey: statsQueryKey,
    queryFn: () => request<DashboardStats>("/dashboard-stats"),
    staleTime: 15_000,
  });
}