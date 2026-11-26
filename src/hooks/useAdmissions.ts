import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export type ApplicationStatus =
  | "submitted"
  | "under_review"
  | "info_requested"
  | "accepted"
  | "rejected"
  | "withdrawn";

export interface Application {
  id: string;
  user_id: string;
  program_slug: string;
  program_name: string;
  school_slug: string | null;
  level: string | null;
  full_name: string;
  email: string;
  country: string | null;
  background: string;
  goals: string;
  prior_experience: string | null;
  time_commitment: string | null;
  status: ApplicationStatus;
  admin_notes: string | null;
  info_request: string | null;
  reviewed_at: string | null;
  decided_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApplicationEvent {
  id: string;
  application_id: string;
  event: string;
  note: string | null;
  created_at: string;
}

export const STATUS_LABEL: Record<ApplicationStatus, string> = {
  submitted: "Submitted",
  under_review: "Under review",
  info_requested: "Information requested",
  accepted: "Accepted",
  rejected: "Not accepted",
  withdrawn: "Withdrawn",
};

export const useMyApplication = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["application", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<Application | null> => {
      const { data, error } = await supabase
        .from("applications" as any)
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(1);
      if (error) throw error;
      return ((data as unknown as Application[]) ?? [])[0] ?? null;
    },
  });
};

export const useApplicationEvents = (applicationId?: string) =>
  useQuery({
    queryKey: ["application-events", applicationId],
    enabled: !!applicationId,
    queryFn: async (): Promise<ApplicationEvent[]> => {
      const { data, error } = await supabase
        .from("application_events" as any)
        .select("*")
        .eq("application_id", applicationId!)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data as unknown as ApplicationEvent[]) ?? [];
    },
  });

export interface ApplicationInput {
  program_slug: string;
  program_name: string;
  school_slug: string | null;
  level: string | null;
  full_name: string;
  email: string;
  country: string;
  background: string;
  goals: string;
  prior_experience: string;
  time_commitment: string;
}

export const useSubmitApplication = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ApplicationInput) => {
      const { error } = await supabase
        .from("applications" as any)
        .insert({ ...input, user_id: user!.id } as any);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["application"] });
    },
  });
};

export const useWithdrawApplication = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("applications" as any)
        .update({ status: "withdrawn" } as any)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["application"] });
      qc.invalidateQueries({ queryKey: ["application-events"] });
    },
  });
};

/** Admissions queue — visible to admins only (enforced by database policy). */
export const useAdmissionsQueue = () =>
  useQuery({
    queryKey: ["admissions-queue"],
    queryFn: async (): Promise<Application[]> => {
      const { data, error } = await supabase
        .from("applications" as any)
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data as unknown as Application[]) ?? [];
    },
  });

export const useReviewApplication = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      applicationId: string;
      status: "under_review" | "info_requested" | "accepted" | "rejected";
      note?: string;
      courseSlugs?: string[];
    }) => {
      const { data, error } = await supabase.rpc("review_application" as any, {
        _application_id: input.applicationId,
        _status: input.status,
        _note: input.note ?? null,
        _course_slugs: input.courseSlugs ?? [],
      } as any);
      if (error) throw error;
      return data as { status: string; enrolled_courses: number; student_id: string | null };
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admissions-queue"] });
      qc.invalidateQueries({ queryKey: ["application"] });
      qc.invalidateQueries({ queryKey: ["application-events"] });
    },
  });
};
