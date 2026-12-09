import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { Tables } from "@/integrations/supabase/types";

export const useCourseAssignments = (courseId?: string) =>
  useQuery({
    queryKey: ["assignments", courseId],
    queryFn: async () => {
      if (!courseId) return [];
      const { data, error } = await supabase
        .from("assignments")
        .select("*")
        .eq("course_id", courseId)
        .eq("published", true)
        .order("order_index");
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!courseId,
  });

export const useAllAssignments = (courseId?: string) => {
  return useQuery({
    queryKey: ["admin-assignments", courseId],
    queryFn: async () => {
      let q = supabase.from("assignments").select("*").order("order_index");
      if (courseId) q = q.eq("course_id", courseId);
      const { data, error } = await q;
      if (error) throw error;
      return data ?? [];
    },
  });
};

export const useAssignment = (assignmentId?: string) =>
  useQuery({
    queryKey: ["assignment", assignmentId],
    queryFn: async () => {
      if (!assignmentId) return null;
      const { data, error } = await supabase
        .from("assignments")
        .select("*")
        .eq("id", assignmentId)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!assignmentId,
  });

export const useMySubmission = (assignmentId?: string) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["my-submission", assignmentId, user?.id],
    queryFn: async () => {
      if (!assignmentId || !user) return null;
      const { data, error } = await supabase
        .from("submissions")
        .select("*")
        .eq("assignment_id", assignmentId)
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!assignmentId && !!user,
  });
};

export const useAssignmentSubmissions = (assignmentId?: string) => {
  return useQuery({
    queryKey: ["assignment-submissions", assignmentId],
    queryFn: async () => {
      if (!assignmentId) return [];
      const { data, error } = await supabase
        .from("submissions")
        .select("*")
        .eq("assignment_id", assignmentId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      const rows = data ?? [];
      if (!rows.length) return [];
      // submissions.user_id has no foreign key to profiles, so names are looked up separately.
      const { data: people, error: peopleError } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .in("id", [...new Set(rows.map((r) => r.user_id))]);
      if (peopleError) throw peopleError;
      const byId = new Map((people ?? []).map((p) => [p.id, p]));
      return rows.map((r) => ({ ...r, profiles: byId.get(r.user_id) ?? null }));
    },
    enabled: !!assignmentId,
  });
};

export const useSaveSubmission = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      assignmentId,
      content,
      fileUrl,
      status,
    }: {
      assignmentId: string;
      content: string;
      fileUrl?: string;
      status: "draft" | "submitted";
    }) => {
      if (!user) throw new Error("Not authenticated");
      const { data: existing, error: existingError } = await supabase
        .from("submissions")
        .select("id, status")
        .eq("assignment_id", assignmentId)
        .eq("user_id", user.id)
        .maybeSingle();
      if (existingError) throw existingError;
      if (existing && (existing.status === "submitted" || existing.status === "graded")) {
        throw new Error("Submission already finalized");
      }

      const draftPayload = {
        assignment_id: assignmentId,
        user_id: user.id,
        content,
        file_url: fileUrl || null,
        status: "draft" as const,
        submitted_at: null,
      };

      let draft: Tables<"submissions">;
      if (existing) {
        const { data, error } = await supabase
          .from("submissions")
          .update(draftPayload)
          .eq("id", existing.id)
          .select()
          .single();
        if (error) throw error;
        draft = data;
      } else {
        const { data, error } = await supabase
          .from("submissions")
          .insert(draftPayload)
          .select()
          .single();
        if (error) throw error;
        draft = data;
      }

      if (status === "submitted") {
        const { data, error } = await supabase.rpc("submit_assignment", {
          _assignment_id: assignmentId,
        });
        if (error) throw error;
        return data;
      }
      return draft;
    },
    onSuccess: (...[, variables]) => {
      qc.invalidateQueries({ queryKey: ["my-submission", variables.assignmentId, user?.id] });
    },
  });
};

export const useGradeSubmission = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      submissionId,
      grade,
      feedback,
      maxPoints,
    }: {
      submissionId: string;
      grade: number;
      feedback: string;
      maxPoints: number;
    }) => {
      const clamped = Math.max(0, Math.min(grade, maxPoints));
      const { data, error } = await supabase.rpc("grade_submission", {
        _submission_id: submissionId,
        _grade: clamped,
        _feedback: feedback || null,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["assignment-submissions"] });
    },
  });
};

export const useManageAssignment = () => {
  const qc = useQueryClient();
  return {
    create: useMutation({
      mutationFn: async (payload: {
        course_id: string;
        title: string;
        description: string;
        max_points: number;
        due_date?: string | null;
        published?: boolean;
        order_index?: number;
      }) => {
        const { data, error } = await supabase
          .from("assignments")
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        return data;
      },
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ["assignments"] });
        qc.invalidateQueries({ queryKey: ["admin-assignments"] });
      },
    }),
    update: useMutation({
      mutationFn: async ({
        id,
        ...payload
      }: {
        id: string;
        title?: string;
        description?: string;
        max_points?: number;
        due_date?: string | null;
        published?: boolean;
        order_index?: number;
      }) => {
        const { data, error } = await supabase
          .from("assignments")
          .update(payload)
          .eq("id", id)
          .select()
          .single();
        if (error) throw error;
        return data;
      },
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ["assignments"] });
        qc.invalidateQueries({ queryKey: ["admin-assignments"] });
      },
    }),
    remove: useMutation({
      mutationFn: async (id: string) => {
        const { error } = await supabase.from("assignments").delete().eq("id", id);
        if (error) throw error;
      },
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ["assignments"] });
        qc.invalidateQueries({ queryKey: ["admin-assignments"] });
      },
    }),
  };
};
