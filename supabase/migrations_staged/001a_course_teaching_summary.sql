-- ============================================================================
-- STAGED MIGRATION — NOT APPLIED. DO NOT RUN WITHOUT EXPLICIT OWNER APPROVAL.
-- File: supabase/migrations_staged/001a_course_teaching_summary.sql
--
-- Purpose: the public course catalogue needs to know whether a published course
-- has teaching. This adds ONE read-only function that returns numbers only
-- (lesson count and minutes per published course) — no lesson ids, titles,
-- objectives or content.
--
-- Additive and safe to apply on its own, BEFORE 001_secure_learning_rls.sql.
-- It changes no table, policy or grant. 001 contains the same function
-- (CREATE OR REPLACE), so applying 001 afterwards is harmless.
-- ============================================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.course_teaching_summary()
RETURNS TABLE (course_id uuid, lesson_count integer, total_minutes integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT c.id,
         count(l.id)::integer,
         COALESCE(sum(l.estimated_minutes), 0)::integer
  FROM public.courses c
  JOIN public.lessons l ON l.course_id = c.id AND l.is_published = true
  JOIN public.modules m ON m.id = l.module_id AND m.course_id = c.id
  WHERE c.published = true
  GROUP BY c.id
$$;

REVOKE ALL ON FUNCTION public.course_teaching_summary() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.course_teaching_summary() TO anon, authenticated, service_role;

COMMIT;
