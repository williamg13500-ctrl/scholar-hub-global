-- Column-level grants instead of a definer view
CREATE OR REPLACE VIEW public.quiz_questions_public
WITH (security_invoker = true) AS
SELECT id, quiz_id, lesson_id, question, question_type, options, order_index, created_at
FROM public.quiz_questions;

CREATE POLICY "Anyone can view quiz question prompts"
ON public.quiz_questions
FOR SELECT
USING (true);

GRANT SELECT (id, quiz_id, lesson_id, question, question_type, options, order_index, created_at)
ON public.quiz_questions TO anon, authenticated;

GRANT SELECT ON public.quiz_questions_public TO anon, authenticated;