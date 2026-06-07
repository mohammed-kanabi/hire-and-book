
CREATE TYPE public.booking_status AS ENUM ('pending','confirmed','completed','cancelled');

CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL,
  vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  service_id UUID REFERENCES public.vendor_services(id) ON DELETE SET NULL,
  event_date TIMESTAMPTZ NOT NULL,
  notes TEXT,
  total_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  status public.booking_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX bookings_customer_idx ON public.bookings(customer_id, created_at DESC);
CREATE INDEX bookings_vendor_idx ON public.bookings(vendor_id, event_date DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.bookings TO authenticated;
GRANT ALL ON public.bookings TO service_role;

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers view own bookings" ON public.bookings FOR SELECT TO authenticated
  USING (auth.uid() = customer_id OR is_admin(auth.uid())
    OR EXISTS (SELECT 1 FROM public.vendors v WHERE v.id = vendor_id AND v.user_id = auth.uid()));

CREATE POLICY "Customers create own bookings" ON public.bookings FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = customer_id);

CREATE POLICY "Customer or vendor or admin update" ON public.bookings FOR UPDATE TO authenticated
  USING (auth.uid() = customer_id OR is_admin(auth.uid())
    OR EXISTS (SELECT 1 FROM public.vendors v WHERE v.id = vendor_id AND v.user_id = auth.uid()))
  WITH CHECK (auth.uid() = customer_id OR is_admin(auth.uid())
    OR EXISTS (SELECT 1 FROM public.vendors v WHERE v.id = vendor_id AND v.user_id = auth.uid()));

CREATE POLICY "Customer or admin delete" ON public.bookings FOR DELETE TO authenticated
  USING (auth.uid() = customer_id OR is_admin(auth.uid()));

CREATE TRIGGER bookings_set_updated_at BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
