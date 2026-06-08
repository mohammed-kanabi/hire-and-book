
-- authenticated full CRUD where policies allow
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.bookings, public.conversations, public.gallery_preferences,
  public.hero_gallery_images, public.messages, public.notifications,
  public.profiles, public.rate_limits, public.real_moments,
  public.site_settings, public.support_messages, public.support_threads,
  public.vendor_portfolio, public.vendor_services, public.vendors
TO authenticated;

-- service_role full access
GRANT ALL ON
  public.bookings, public.conversations, public.gallery_preferences,
  public.hero_gallery_images, public.messages, public.notifications,
  public.profiles, public.rate_limits, public.real_moments,
  public.site_settings, public.support_messages, public.support_threads,
  public.vendor_portfolio, public.vendor_services, public.vendors
TO service_role;

-- anon SELECT only on tables with public-read policies
GRANT SELECT ON
  public.hero_gallery_images, public.real_moments, public.site_settings,
  public.vendor_portfolio, public.vendor_services, public.vendors
TO anon;
