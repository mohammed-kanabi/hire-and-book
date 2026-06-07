
-- Enums
CREATE TYPE public.business_type AS ENUM ('catering','photography','decoration','venue','entertainment','other');
CREATE TYPE public.verification_status AS ENUM ('pending','approved','rejected');

-- ============== vendors ==============
CREATE TABLE public.vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  business_name text NOT NULL,
  business_type public.business_type NOT NULL DEFAULT 'other',
  description text,
  address text,
  city text,
  state text,
  country text,
  postal_code text,
  website text,
  cover_image_url text,
  verification_status public.verification_status NOT NULL DEFAULT 'pending',
  rating numeric(3,2) NOT NULL DEFAULT 0,
  total_reviews integer NOT NULL DEFAULT 0,
  is_featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id)
);

GRANT SELECT ON public.vendors TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.vendors TO authenticated;
GRANT ALL ON public.vendors TO service_role;

ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view approved vendors"
  ON public.vendors FOR SELECT
  USING (verification_status = 'approved' OR public.is_admin(auth.uid()) OR auth.uid() = user_id);

CREATE POLICY "Owners can insert own vendor"
  ON public.vendors FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id OR public.is_admin(auth.uid()));

CREATE POLICY "Owners or admins can update vendor"
  ON public.vendors FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR public.is_admin(auth.uid()))
  WITH CHECK (auth.uid() = user_id OR public.is_admin(auth.uid()));

CREATE POLICY "Admins can delete vendor"
  ON public.vendors FOR DELETE TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE TRIGGER vendors_set_updated_at
  BEFORE UPDATE ON public.vendors
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX vendors_featured_idx ON public.vendors (is_featured, rating DESC) WHERE verification_status = 'approved';
CREATE INDEX vendors_business_type_idx ON public.vendors (business_type) WHERE verification_status = 'approved';

-- ============== vendor_services ==============
CREATE TABLE public.vendor_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  price numeric(12,2) NOT NULL DEFAULT 0,
  duration text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.vendor_services TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.vendor_services TO authenticated;
GRANT ALL ON public.vendor_services TO service_role;

ALTER TABLE public.vendor_services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view services of approved vendors"
  ON public.vendor_services FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.vendors v
    WHERE v.id = vendor_id
      AND (v.verification_status = 'approved' OR public.is_admin(auth.uid()) OR v.user_id = auth.uid())
  ));

CREATE POLICY "Vendor owners or admins manage services"
  ON public.vendor_services FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.vendors v
    WHERE v.id = vendor_id AND (v.user_id = auth.uid() OR public.is_admin(auth.uid()))
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.vendors v
    WHERE v.id = vendor_id AND (v.user_id = auth.uid() OR public.is_admin(auth.uid()))
  ));

CREATE TRIGGER vendor_services_set_updated_at
  BEFORE UPDATE ON public.vendor_services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX vendor_services_vendor_idx ON public.vendor_services (vendor_id);

-- ============== vendor_portfolio ==============
CREATE TABLE public.vendor_portfolio (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  caption text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.vendor_portfolio TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.vendor_portfolio TO authenticated;
GRANT ALL ON public.vendor_portfolio TO service_role;

ALTER TABLE public.vendor_portfolio ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view portfolio of approved vendors"
  ON public.vendor_portfolio FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.vendors v
    WHERE v.id = vendor_id
      AND (v.verification_status = 'approved' OR public.is_admin(auth.uid()) OR v.user_id = auth.uid())
  ));

CREATE POLICY "Vendor owners or admins manage portfolio"
  ON public.vendor_portfolio FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.vendors v
    WHERE v.id = vendor_id AND (v.user_id = auth.uid() OR public.is_admin(auth.uid()))
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.vendors v
    WHERE v.id = vendor_id AND (v.user_id = auth.uid() OR public.is_admin(auth.uid()))
  ));

CREATE TRIGGER vendor_portfolio_set_updated_at
  BEFORE UPDATE ON public.vendor_portfolio
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX vendor_portfolio_vendor_idx ON public.vendor_portfolio (vendor_id);
