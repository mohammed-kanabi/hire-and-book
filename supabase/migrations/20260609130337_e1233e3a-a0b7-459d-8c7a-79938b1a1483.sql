
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  name_ar text,
  name_ckb text,
  description text,
  icon text,
  image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.categories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT ALL ON public.categories TO service_role;

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active categories"
  ON public.categories FOR SELECT
  USING (is_active = true OR public.is_admin(auth.uid()));

CREATE POLICY "Admins can insert categories"
  ON public.categories FOR INSERT TO authenticated
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update categories"
  ON public.categories FOR UPDATE TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins can delete categories"
  ON public.categories FOR DELETE TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE TRIGGER categories_set_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.categories (slug, name, name_ar, name_ckb, icon, sort_order) VALUES
  ('photography',   'Photography',   'التصوير',         'وێنەگری',        'Camera',    10),
  ('venue',         'Venue',         'القاعة',          'ھۆڵ',             'MapPin',    20),
  ('catering',      'Catering',      'الضيافة',         'خواردن',          'UtensilsCrossed', 30),
  ('decoration',    'Decoration',    'الديكور',         'ڕازاندنەوە',      'Sparkles',  40),
  ('entertainment', 'Entertainment', 'الترفيه',         'کات بەسەربردن',  'Music',     50),
  ('other',         'Other',         'أخرى',            'ھیتر',           'MoreHorizontal', 60);
