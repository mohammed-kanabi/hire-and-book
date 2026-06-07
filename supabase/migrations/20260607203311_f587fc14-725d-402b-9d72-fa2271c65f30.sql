CREATE TABLE public.real_moments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  image_url TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.real_moments TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.real_moments TO authenticated;
GRANT ALL ON public.real_moments TO service_role;

ALTER TABLE public.real_moments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active real moments"
  ON public.real_moments FOR SELECT
  USING (is_active = true OR public.is_admin(auth.uid()));

CREATE POLICY "Admins can insert real moments"
  ON public.real_moments FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update real moments"
  ON public.real_moments FOR UPDATE
  TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins can delete real moments"
  ON public.real_moments FOR DELETE
  TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE TRIGGER real_moments_set_updated_at
  BEFORE UPDATE ON public.real_moments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.real_moments (image_url, caption, position) VALUES
  ('https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80&w=700', '', 0),
  ('https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=700', '', 1),
  ('https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?auto=format&fit=crop&q=80&w=700', '', 2),
  ('https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&q=80&w=700', '', 3),
  ('https://images.unsplash.com/photo-1525772764200-be829a350797?auto=format&fit=crop&q=80&w=700', '', 4);