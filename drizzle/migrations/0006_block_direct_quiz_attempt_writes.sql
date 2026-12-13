-- Quiz results must come only from public.grade_quiz (SECURITY DEFINER), never from a client-supplied row.
DROP POLICY IF EXISTS "Users insert own quiz attempts" ON public.quiz_attempts;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.quiz_attempts FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.quiz_attempts TO authenticated;
GRANT ALL ON public.quiz_attempts TO service_role;