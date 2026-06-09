
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TABLE public.home_category_tiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tile_key TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  sub TEXT NOT NULL DEFAULT '',
  badge TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  variant TEXT NOT NULL DEFAULT 'default',
  span_class TEXT NOT NULL DEFAULT 'h-56 sm:h-72',
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.home_category_tiles TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.home_category_tiles TO authenticated;
GRANT ALL ON public.home_category_tiles TO service_role;

ALTER TABLE public.home_category_tiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active tiles"
  ON public.home_category_tiles FOR SELECT
  USING (is_active OR public.is_admin(auth.uid()));

CREATE POLICY "Admins manage tiles"
  ON public.home_category_tiles FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE TRIGGER trg_home_category_tiles_updated_at
  BEFORE UPDATE ON public.home_category_tiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.home_category_tiles (tile_key, label, sub, badge, image_url, variant, span_class, sort_order) VALUES
  ('photographers', 'Photographers', 'Verified pros', '',
   'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&q=80&w=800',
   'default', 'h-56 sm:h-72', 10),
  ('venues', 'Venues', 'Browse beautiful venues for every celebration', 'Popular',
   'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&q=80&w=1200',
   'featured', 'col-span-2 h-56 sm:h-72 md:col-span-2 md:row-span-2 md:h-auto md:min-h-[576px]', 20),
  ('entertainment', 'Entertainment', 'Verified pros', '',
   'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=800',
   'default', 'h-56 sm:h-72', 30),
  ('caterers', 'Caterers', 'Verified pros', '',
   'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&q=80&w=800',
   'default', 'col-span-2 h-56 sm:h-80 lg:col-span-2', 40),
  ('decoration', 'Decoration', 'Verified pros', '',
   'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&q=80&w=800',
   'default', 'col-span-2 h-56 sm:h-80 md:col-span-1 lg:col-span-2', 50),
  ('other', 'All other vendors', 'Discover all the pros behind every great event', 'Featured',
   'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1200',
   'wide', 'col-span-4 h-72 sm:h-80 md:col-span-3 lg:col-span-4', 60);
