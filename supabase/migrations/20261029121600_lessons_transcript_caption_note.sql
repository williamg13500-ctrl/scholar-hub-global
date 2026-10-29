ALTER TABLE public.lessons ADD COLUMN IF NOT EXISTS transcript text;
ALTER TABLE public.lessons ADD COLUMN IF NOT EXISTS video_caption_note text;