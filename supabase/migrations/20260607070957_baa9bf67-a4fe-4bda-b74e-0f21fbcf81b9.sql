CREATE TABLE public.gallery_preferences (
  user_id uuid NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  autoplay boolean NOT NULL DEFAULT true,
  rotation_x double precision NOT NULL DEFAULT 0,
  rotation_y double precision NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.gallery_preferences TO authenticated;
GRANT ALL ON public.gallery_preferences TO service_role;

ALTER TABLE public.gallery_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own gallery prefs"
  ON public.gallery_preferences FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users insert own gallery prefs"
  ON public.gallery_preferences FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own gallery prefs"
  ON public.gallery_preferences FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own gallery prefs"
  ON public.gallery_preferences FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE TRIGGER set_gallery_preferences_updated_at
  BEFORE UPDATE ON public.gallery_preferences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();