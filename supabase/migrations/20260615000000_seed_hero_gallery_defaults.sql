
-- Seed the dome gallery with the default photos if the table is currently empty.
-- This ensures the admin panel shows the same images the dome displays as its
-- built-in fallback (DEFAULT_IMAGES in DomeGallery.tsx).
DO $$
BEGIN
  IF (SELECT COUNT(*) FROM public.hero_gallery_images) = 0 THEN
    INSERT INTO public.hero_gallery_images (image_url, alt, position, is_active) VALUES
      ('https://images.unsplash.com/photo-1519225421980-715cb0215aed?q=80&w=800&auto=format&fit=crop', 'Wedding ceremony', 0, true),
      ('https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=800&auto=format&fit=crop', 'Wedding planner moment', 1, true),
      ('https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?q=80&w=800&auto=format&fit=crop', 'Outdoor celebration', 2, true),
      ('https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?q=80&w=800&auto=format&fit=crop', 'Couple at sunset', 3, true),
      ('https://images.unsplash.com/photo-1525772764200-be829a350797?q=80&w=800&auto=format&fit=crop', 'Reception table', 4, true),
      ('https://images.unsplash.com/photo-1606800052052-a08af7148866?q=80&w=800&auto=format&fit=crop', 'Bouquet detail', 5, true),
      ('https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?q=80&w=800&auto=format&fit=crop', 'Wedding rings', 6, true),
      ('https://images.unsplash.com/photo-1530023367847-a683933f4172?q=80&w=800&auto=format&fit=crop', 'Cake cutting', 7, true);
  END IF;
END $$;
