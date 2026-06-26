import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { request, upload } from "./client";

export type Profile = {
  name?: string;
  skills?: string;
  role?: string;
  experience?: string;
  job_keywords?: string;
  location?: string;
  remote?: boolean;
  salary_min?: number;
  salary_max?: number;
  resume_text?: string;
};

export const profileQueryKey = ["profile"] as const;

export function useProfile() {
  return useQuery({
    queryKey: profileQueryKey,
    queryFn: () => request<Profile>("/profile"),
    staleTime: 60_000,
  });
}

export function useSaveProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (profile: Profile) =>
      request<{ status: string }>("/profile", { method: "POST", body: profile }),
    onSuccess: (data) => {
      qc.setQueryData(profileQueryKey, (prev: Profile | undefined) => ({ ...(prev ?? {}), ...data }) as Profile);
      // The backend persists the whole object server-side; just refresh.
      qc.invalidateQueries({ queryKey: profileQueryKey });
    },
  });
}

export function useUploadResume() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => {
      const fd = new FormData();
      fd.append("file", file);
      return upload<{ status: string }>("/upload-resume", fd);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: profileQueryKey }),
  });
}