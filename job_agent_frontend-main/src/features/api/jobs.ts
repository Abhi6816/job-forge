import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { request } from "./client";

/* ---------- Types ---------- */

export type Job = {
  id: string;
  title: string;
  company: string;
  score: number;
  source: string;
  link?: string | null;
  tailored_resume?: string | null;
  cover_letter?: string | null;
  reason?: string | null;
  applied?: boolean;
  created_at?: string;
};

export type SearchResult = {
  status: string;
  session_id: string;
  pipeline?: Record<string, unknown>;
};

/* ---------- Queries ---------- */

export const jobsQueryKey = (sessionId: string | null) =>
  ["jobs", "session", sessionId] as const;

export function useJobs(sessionId: string | null) {
  return useQuery({
    queryKey: jobsQueryKey(sessionId),
    queryFn: () => request<Job[]>(`/jobs/${sessionId}`),
    enabled: !!sessionId,
    staleTime: 30_000,
  });
}

export const jobDetailQueryKey = (jobId: string | null) =>
  ["jobs", "detail", jobId] as const;

export function useJobDetail(jobId: string | null) {
  return useQuery({
    queryKey: jobDetailQueryKey(jobId),
    queryFn: () => request<Job>(`/job/${jobId}`),
    enabled: !!jobId,
    staleTime: 30_000,
  });
}

/* ---------- Mutations ---------- */

export function useRunSearch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => request<SearchResult>("/search", { method: "POST" }),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["stats"] });
      qc.invalidateQueries({ queryKey: ["recommendations"] });
      qc.invalidateQueries({ queryKey: jobsQueryKey(data.session_id) });
    },
  });
}

export function useGenerateDocuments() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (jobId: string) =>
      request<Job>(`/job/${jobId}/generate`, { method: "POST" }),
    onSuccess: (job) => {
      qc.setQueryData(jobDetailQueryKey(job.id), job);
      qc.invalidateQueries({ queryKey: ["jobs"] });
      qc.invalidateQueries({ queryKey: ["recommendations"] });
    },
  });
}

export function useMarkApplied() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (jobId: string) =>
      request<{ status: string }>(`/apply/${jobId}`, { method: "POST" }),
    // Optimistic update: flip `applied` for every cached job list
    onMutate: async (jobId: string) => {
      await qc.cancelQueries({ queryKey: ["jobs"] });
      const snapshot = qc.getQueriesData<Job[]>({ queryKey: ["jobs"] });
      qc.setQueriesData<Job[]>({ queryKey: ["jobs"] }, (prev) =>
        prev?.map((j) => (j.id === jobId ? { ...j, applied: true } : j)) ?? prev,
      );
      qc.setQueriesData<Job>({ queryKey: ["jobs", "detail", jobId] }, (prev) =>
        prev ? { ...prev, applied: true } : prev,
      );
      return { snapshot };
    },
    onError: (_err, _jobId, ctx) => {
      ctx?.snapshot?.forEach(([key, data]) => qc.setQueryData(key, data));
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["stats"] });
      qc.invalidateQueries({ queryKey: ["jobs"] });
      qc.invalidateQueries({ queryKey: ["recommendations"] });
    },
  });
}