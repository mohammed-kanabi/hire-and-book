
CREATE UNIQUE INDEX IF NOT EXISTS bookings_unique_customer_vendor_event
  ON public.bookings(customer_id, vendor_id, event_date);
