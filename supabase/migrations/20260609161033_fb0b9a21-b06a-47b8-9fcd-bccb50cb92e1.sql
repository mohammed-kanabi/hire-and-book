ALTER TABLE public.home_category_tiles
  ADD COLUMN IF NOT EXISTS label_i18n jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS sub_i18n jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS badge_i18n jsonb NOT NULL DEFAULT '{}'::jsonb;

UPDATE public.home_category_tiles
SET label_i18n = jsonb_build_object('en', label)
WHERE NOT (label_i18n ? 'en');

UPDATE public.home_category_tiles
SET sub_i18n = jsonb_build_object('en', sub)
WHERE NOT (sub_i18n ? 'en') AND sub <> '';

UPDATE public.home_category_tiles
SET badge_i18n = jsonb_build_object('en', badge)
WHERE NOT (badge_i18n ? 'en') AND badge <> '';