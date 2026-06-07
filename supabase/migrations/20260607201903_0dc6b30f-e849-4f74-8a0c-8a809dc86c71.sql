
CREATE TABLE public.site_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid
);

GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read site settings"
  ON public.site_settings FOR SELECT
  USING (true);

CREATE POLICY "Admins can insert site settings"
  ON public.site_settings FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update site settings"
  ON public.site_settings FOR UPDATE
  TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins can delete site settings"
  ON public.site_settings FOR DELETE
  TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE TRIGGER site_settings_set_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Seed defaults
INSERT INTO public.site_settings (key, value) VALUES
  ('website', jsonb_build_object(
    'site_name', 'Silav Weddings',
    'tagline', 'Plan your perfect day',
    'contact_email', '',
    'support_phone', '',
    'logo_url', '',
    'footer_text', '© Silav Weddings'
  )),
  ('theme', jsonb_build_object(
    'primary', '#8B5CF6',
    'secondary', '#F59E0B',
    'accent', '#E9E2FF',
    'background', '#FAFAFA',
    'foreground', '#111827',
    'card', '#FFFFFF',
    'border', '#E5E7EB',
    'destructive', '#EF4444',
    'radius', '1rem',
    'font_heading', 'Outfit',
    'font_body', 'Figtree'
  ))
ON CONFLICT (key) DO NOTHING;
