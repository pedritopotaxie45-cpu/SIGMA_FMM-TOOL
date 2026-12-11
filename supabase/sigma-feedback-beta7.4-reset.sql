-- SIGMA FEEDBACK · BETA 7.4
-- Ejecutar una sola vez en Supabase Dashboard > SQL Editor.
-- ADVERTENCIA: elimina TODAS las publicaciones existentes de public.sigma_feedback.
BEGIN;

ALTER TABLE public.sigma_feedback
  ADD COLUMN IF NOT EXISTS autor text;

-- Limpieza solicitada: se vacía el feed anterior para empezar con la regla de nombre obligatorio.
DELETE FROM public.sigma_feedback;

ALTER TABLE public.sigma_feedback
  ALTER COLUMN autor SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'sigma_feedback_autor_length'
      AND conrelid = 'public.sigma_feedback'::regclass
  ) THEN
    ALTER TABLE public.sigma_feedback
      ADD CONSTRAINT sigma_feedback_autor_length
      CHECK (char_length(btrim(autor)) BETWEEN 2 AND 24);
  END IF;
END
$$;

COMMIT;
