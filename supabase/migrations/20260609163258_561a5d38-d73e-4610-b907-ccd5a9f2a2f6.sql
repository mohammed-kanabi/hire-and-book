
-- 1) Vendor availability (date blocking)
CREATE TABLE IF NOT EXISTS public.vendor_availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT FALSE,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (vendor_id, date)
);
CREATE INDEX IF NOT EXISTS vendor_availability_vendor_date_idx
  ON public.vendor_availability (vendor_id, date);

GRANT SELECT ON public.vendor_availability TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.vendor_availability TO authenticated;
GRANT ALL ON public.vendor_availability TO service_role;

ALTER TABLE public.vendor_availability ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view availability"
  ON public.vendor_availability FOR SELECT
  USING (true);

CREATE POLICY "Vendor owners manage availability"
  ON public.vendor_availability FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.vendors v
    WHERE v.id = vendor_availability.vendor_id AND v.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.vendors v
    WHERE v.id = vendor_availability.vendor_id AND v.user_id = auth.uid()
  ));

CREATE TRIGGER set_vendor_availability_updated_at
  BEFORE UPDATE ON public.vendor_availability
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


-- 2) Vendor packages (tiered)
CREATE TABLE IF NOT EXISTS public.vendor_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  tier TEXT NOT NULL CHECK (tier IN ('basic','standard','premium')),
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  currency TEXT NOT NULL DEFAULT 'USD',
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS vendor_packages_vendor_idx
  ON public.vendor_packages (vendor_id, sort_order);

GRANT SELECT ON public.vendor_packages TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.vendor_packages TO authenticated;
GRANT ALL ON public.vendor_packages TO service_role;

ALTER TABLE public.vendor_packages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone views active packages"
  ON public.vendor_packages FOR SELECT
  USING (is_active = true OR EXISTS (
    SELECT 1 FROM public.vendors v
    WHERE v.id = vendor_packages.vendor_id AND v.user_id = auth.uid()
  ));

CREATE POLICY "Vendor owners manage packages"
  ON public.vendor_packages FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.vendors v
    WHERE v.id = vendor_packages.vendor_id AND v.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.vendors v
    WHERE v.id = vendor_packages.vendor_id AND v.user_id = auth.uid()
  ));

CREATE TRIGGER set_vendor_packages_updated_at
  BEFORE UPDATE ON public.vendor_packages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


-- 3) Wedding budgets (one per couple/user)
CREATE TABLE IF NOT EXISTS public.wedding_budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  total_budget NUMERIC(12,2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  wedding_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.wedding_budgets TO authenticated;
GRANT ALL ON public.wedding_budgets TO service_role;

ALTER TABLE public.wedding_budgets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners read budget"
  ON public.wedding_budgets FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "Owners write budget"
  ON public.wedding_budgets FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE TRIGGER set_wedding_budgets_updated_at
  BEFORE UPDATE ON public.wedding_budgets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


-- 4) Wedding budget items (line items per category)
CREATE TABLE IF NOT EXISTS public.wedding_budget_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_id UUID NOT NULL REFERENCES public.wedding_budgets(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  vendor_id UUID REFERENCES public.vendors(id) ON DELETE SET NULL,
  label TEXT NOT NULL,
  estimated_cost NUMERIC(12,2) NOT NULL DEFAULT 0,
  paid_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  is_paid BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wedding_budget_items_budget_idx
  ON public.wedding_budget_items (budget_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.wedding_budget_items TO authenticated;
GRANT ALL ON public.wedding_budget_items TO service_role;

ALTER TABLE public.wedding_budget_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners read items"
  ON public.wedding_budget_items FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "Owners write items"
  ON public.wedding_budget_items FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE TRIGGER set_wedding_budget_items_updated_at
  BEFORE UPDATE ON public.wedding_budget_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
