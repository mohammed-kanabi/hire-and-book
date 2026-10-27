-- Seed realistic Kurdistan Region wedding vendors, services, packages,
-- portfolio images, and availability so the marketplace has live data.
--
-- Idempotent: the demo vendors are removed (cascading to their services,
-- packages, portfolio and availability) and re-inserted on every run,
-- so applying this migration twice produces the same result.
-- It only ever touches the 22 businesses listed below.

DELETE FROM public.vendors
WHERE business_name IN (
  'Ronak Studio', 'Helîna Photography', 'Zêdan Wedding Films', 'Ava Light Studio',
  'Qasr Almas Grand Hall', 'Divan Hall Sulaymaniyah', 'Bahrka Garden Venue',
  'Serêkanî Wedding Palace', 'Hawraman Hall',
  'Zêrîn Catering', 'Şilan Kitchen', 'Dolma House Catering', 'Kurdistan Royal Catering',
  'Gulistan Décor', 'Nûjen Events Décor', 'Perî Flower & Décor',
  'Dengbêj Live Band', 'Hewlêr DJ & Sound', 'Ziryan Zurna & Dhol',
  'Silav Wedding Planners', 'Bêrîvan Bridal Studio', 'Rojava Henna & Mehndi'
);

INSERT INTO public.vendors (
  user_id, business_name, business_type, description, address, city, state,
  country, postal_code, cover_image_url, verification_status, rating,
  total_reviews, is_featured
)
SELECT
  gen_random_uuid(), s.business_name, s.business_type::public.business_type, s.description,
  s.address, s.city, s.state, 'Iraq', s.postal_code, s.cover_image_url,
  'approved'::public.verification_status, s.rating, s.total_reviews, s.is_featured
FROM (VALUES
  ('Ronak Studio', 'photography',
   'Award-winning wedding photography and cinematic films from Ainkawa, Erbil. Our team covers Kurdish henna nights, govend dancing, and the full ceremony in a candid documentary style.',
   'Ainkawa, 60m Street', 'Erbil', 'Erbil Governorate', '44001',
   'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1200&q=80',
   4.9, 214, true),

  ('Helîna Photography', 'photography',
   'Sulaymaniyah studio specialising in bridal portraits, engagement sessions, and same-day photo edits. We travel across the Kurdistan Region for ceremonies and henna nights.',
   'Salim Street', 'Sulaymaniyah', 'Sulaymaniyah Governorate', '46001',
   'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
   4.7, 96, false),

  ('Zêdan Wedding Films', 'photography',
   'Duhok wedding cinematographers shooting 4K highlight films with drone coverage for outdoor ceremonies in the Duhok mountains. Photo and video teams available together.',
   'Malta District', 'Duhok', 'Duhok Governorate', '42001',
   'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80',
   4.8, 132, false),

  ('Ava Light Studio', 'photography',
   'Zakho photography studio offering pre-wedding shoots, henna night coverage, and premium album printing. Friendly female photographers available on request.',
   'Ibrahim Khalil Road', 'Zakho', 'Duhok Governorate', '42003',
   'https://images.unsplash.com/photo-1595407753234-0882f1e77954?auto=format&fit=crop&w=1200&q=80',
   4.5, 58, false),

  ('Qasr Almas Grand Hall', 'venue',
   'One of Erbil''s largest wedding halls on 60m Street, seating up to 800 guests with a grand stage, LED screens, private bridal suite, and on-site parking.',
   '60m Street, Ainkawa', 'Erbil', 'Erbil Governorate', '44001',
   'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80',
   4.9, 286, true),

  ('Divan Hall Sulaymaniyah', 'venue',
   'Elegant hall in central Sulaymaniyah for up to 500 guests, with in-house sound, stage lighting, and valet parking. Ideal for ceremonies and receptions in one place.',
   'Piramam Street', 'Sulaymaniyah', 'Sulaymaniyah Governorate', '46001',
   'https://images.unsplash.com/photo-1583939411023-14783179e581?auto=format&fit=crop&w=1200&q=80',
   4.6, 143, false),

  ('Bahrka Garden Venue', 'venue',
   'Open-air garden venue in Bahrka with capacity for 600 guests. Perfect for spring and summer weddings under the stars, with a covered stage and lawn seating.',
   'Bahrka Main Road', 'Erbil', 'Erbil Governorate', '44001',
   'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=1200&q=80',
   4.7, 118, false),

  ('Serêkanî Wedding Palace', 'venue',
   'Duhok''s landmark wedding palace featuring two halls, a garden terrace, bridal preparation rooms, and full in-house catering for up to 700 guests.',
   'Serêkanî District', 'Duhok', 'Duhok Governorate', '42001',
   'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80',
   4.8, 197, true),

  ('Hawraman Hall', 'venue',
   'A charming hall in Halabja inspired by Hawraman architecture, ideal for intimate weddings of up to 250 guests with traditional stonework and mountain views.',
   'Hawraman Street', 'Halabja', 'Halabja Governorate', '46003',
   'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
   4.4, 64, false),

  ('Zêrîn Catering', 'catering',
   'Erbil catering house known for traditional Kurdish dolma, kebabs, and modern buffets. We serve weddings from 100 to 1,500 guests with full serving staff.',
   'Gulan Street', 'Erbil', 'Erbil Governorate', '44001',
   'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=80',
   4.9, 312, true),

  ('Şilan Kitchen', 'catering',
   'Sulaymaniyah family kitchen preparing Kurdish and Iraqi wedding feasts with fresh local ingredients, live cooking stations, and homemade desserts.',
   'Raparin District', 'Sulaymaniyah', 'Sulaymaniyah Governorate', '46001',
   'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80',
   4.7, 156, false),

  ('Dolma House Catering', 'catering',
   'Duhok catering specialists in dolma, biryani, and grilled meats, with full staff, table service, and equipment rental for weddings of every size.',
   'Nizarke District', 'Duhok', 'Duhok Governorate', '42001',
   'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80',
   4.6, 88, false),

  ('Kurdistan Royal Catering', 'catering',
   'Full-service Erbil caterer offering multi-course Kurdish banquets, dessert tables, and halal-certified menus with professional waiters and event managers.',
   'Royal Park, 100m Road', 'Erbil', 'Erbil Governorate', '44001',
   'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1200&q=80',
   4.8, 205, false),

  ('Gulistan Décor', 'decoration',
   'Erbil event décor studio creating floral arches, stage designs, and fairy-light installations. We handle setup and teardown so couples can focus on the celebration.',
   'Bakhtiari District', 'Erbil', 'Erbil Governorate', '44001',
   'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1200&q=80',
   4.9, 174, true),

  ('Nûjen Events Décor', 'decoration',
   'Sulaymaniyah décor and floral design team for ceremonies, henna nights, and engagement parties. Modern and traditional Kurdish styles available.',
   'Kani Askan', 'Sulaymaniyah', 'Sulaymaniyah Governorate', '46001',
   'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1200&q=80',
   4.6, 92, false),

  ('Perî Flower & Décor', 'decoration',
   'Zakho flower house and décor service specialising in bridal bouquets, wedding car decoration, and hall styling with fresh seasonal flowers.',
   'Zakho Center', 'Zakho', 'Duhok Governorate', '42003',
   'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80',
   4.5, 71, false),

  ('Dengbêj Live Band', 'entertainment',
   'Live Kurdish band from Sulaymaniyah performing dengbêj classics, govend music, and modern wedding sets. Full sound system and lighting included.',
   'Salim Street', 'Sulaymaniyah', 'Sulaymaniyah Governorate', '46001',
   'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=80',
   4.8, 167, true),

  ('Hewlêr DJ & Sound', 'entertainment',
   'Erbil DJ and sound rental with professional lighting, smoke effects, and bilingual Arabic/Kurdish playlists. We also provide microphones for speeches.',
   'Ainkawa', 'Erbil', 'Erbil Governorate', '44001',
   'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
   4.6, 104, false),

  ('Ziryan Zurna & Dhol', 'entertainment',
   'Traditional zurna and dhol ensemble from Duhok bringing authentic Kurdish wedding energy and govend circles. Book the duo or the full ensemble.',
   'Duhok Center', 'Duhok', 'Duhok Governorate', '42001',
   'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80',
   4.7, 79, false),

  ('Silav Wedding Planners', 'other',
   'Full-service wedding planning in Erbil: venue sourcing, vendor coordination, timeline management, and day-of support for Kurdish and destination weddings.',
   'Empire World, Gulan Street', 'Erbil', 'Erbil Governorate', '44001',
   'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
   5.0, 58, true),

  ('Bêrîvan Bridal Studio', 'other',
   'Sulaymaniyah bridal boutique offering gown rentals, bridal makeup and hair, and henna night styling. Private fitting rooms and appointments available.',
   'Salim Street', 'Sulaymaniyah', 'Sulaymaniyah Governorate', '46001',
   'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=1200&q=80',
   4.7, 123, false),

  ('Rojava Henna & Mehndi', 'other',
   'Kirkuk henna artist team for traditional henna nights, Arabic mehndi designs, and bridal party styling. We bring all supplies and travel to your venue.',
   'Atlas Street', 'Kirkuk', 'Kirkuk Governorate', '36001',
   'https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=1200&q=80',
   4.6, 69, false)
) AS s(
  business_name, business_type, description, address, city, state, postal_code,
  cover_image_url, rating, total_reviews, is_featured
);

-- Vendor services
INSERT INTO public.vendor_services (vendor_id, name, description, price, duration)
SELECT v.id, s.name, s.description, s.price, s.duration
FROM (VALUES
  ('Ronak Studio', 'Full-Day Wedding Coverage', 'Two photographers covering the ceremony, reception, and govend until the last dance.', 1450.00, '12 hours'),
  ('Ronak Studio', 'Henna Night Photography', 'Candid coverage of the henna night, including family portraits and detail shots.', 450.00, '4 hours'),
  ('Ronak Studio', 'Cinematic Highlight Film', '4K highlight film with licensed music and a same-week teaser.', 1800.00, '8 hours'),
  ('Ronak Studio', 'Engagement Session', 'Outdoor engagement shoot in Erbil with 40 retouched images.', 350.00, '3 hours'),

  ('Helîna Photography', 'Bridal Portrait Session', 'Studio or outdoor bridal portraits with hair and makeup styling advice.', 400.00, '3 hours'),
  ('Helîna Photography', 'Wedding Day Coverage', 'Full wedding day coverage with 250 retouched photos and an online gallery.', 1100.00, '10 hours'),
  ('Helîna Photography', 'Same-Day Photo Edits', 'A selection of 30 edited images delivered during the reception for display.', 700.00, '10 hours'),

  ('Zêdan Wedding Films', '4K Wedding Film', 'Cinematic wedding film with colour grading and a 3-5 minute highlight cut.', 1600.00, '10 hours'),
  ('Zêdan Wedding Films', 'Drone Coverage Add-on', 'Aerial footage of the venue and outdoor ceremony (weather permitting).', 300.00, '2 hours'),
  ('Zêdan Wedding Films', 'Full-Day Photo + Video', 'Two shooters covering photo and video from preparation to send-off.', 2200.00, '12 hours'),

  ('Ava Light Studio', 'Pre-Wedding Shoot', 'Pre-wedding shoot in Zakho with 30 retouched images and digital delivery.', 300.00, '2 hours'),
  ('Ava Light Studio', 'Henna Night Coverage', 'Photo coverage of the henna night with family and friends.', 400.00, '4 hours'),
  ('Ava Light Studio', 'Premium Album Package', 'Printed 30x30 album with 60 pages and a matching parent album.', 650.00, '1 day'),

  ('Qasr Almas Grand Hall', 'Grand Hall Rental', 'Hall rental for up to 800 guests including stage, tables, and chairs.', 4500.00, 'per event'),
  ('Qasr Almas Grand Hall', 'Royal Package with Catering', 'Hall rental plus a full Kurdish banquet and serving staff.', 12000.00, 'per event'),
  ('Qasr Almas Grand Hall', 'Bridal Suite & Stage Setup', 'Private bridal suite and custom stage styling for the couple.', 900.00, 'per event'),

  ('Divan Hall Sulaymaniyah', 'Main Hall Rental', 'Main hall for up to 500 guests with tables, chairs, and stage.', 3000.00, 'per event'),
  ('Divan Hall Sulaymaniyah', 'Sound & Lighting Package', 'Professional sound system, microphones, and stage lighting.', 700.00, 'per event'),
  ('Divan Hall Sulaymaniyah', 'Valet & Security Service', 'Valet parking attendants and event security for the evening.', 400.00, 'per event'),

  ('Bahrka Garden Venue', 'Garden Venue Rental', 'Open-air garden for up to 600 guests with lawn seating and covered stage.', 3500.00, 'per event'),
  ('Bahrka Garden Venue', 'Outdoor Lighting Setup', 'Warm string lighting, uplighting, and pathway lanterns.', 800.00, 'per event'),
  ('Bahrka Garden Venue', 'Tent & Seating Add-on', 'Weatherproof tent with extra seating for 150 guests.', 1200.00, 'per event'),

  ('Serêkanî Wedding Palace', 'Grand Hall', 'Grand hall for up to 700 guests with stage and dance floor.', 4000.00, 'per event'),
  ('Serêkanî Wedding Palace', 'Garden Terrace Ceremony', 'Outdoor terrace ceremony setup with seating and floral arch.', 1800.00, 'per event'),
  ('Serêkanî Wedding Palace', 'In-House Catering', 'Full Kurdish buffet prepared by our kitchen, priced per guest.', 28.00, 'per guest'),

  ('Hawraman Hall', 'Intimate Hall Rental', 'Hall rental for up to 250 guests with traditional Hawraman styling.', 1800.00, 'per event'),
  ('Hawraman Hall', 'Traditional Décor Package', 'Kurdish textile and floral décor inspired by Hawraman homes.', 900.00, 'per event'),
  ('Hawraman Hall', 'Bridal Room', 'Private bridal preparation room for the couple and close family.', 350.00, 'per event'),

  ('Zêrîn Catering', 'Kurdish Banquet', 'Traditional dolma, kebab, rice, and salads served by our staff, priced per guest.', 32.00, 'per guest'),
  ('Zêrîn Catering', 'Live Kebab Station', 'Chef-manned grill station serving fresh kebabs through the evening.', 900.00, 'per station'),
  ('Zêrîn Catering', 'Dessert & Tea Table', 'Kurdish sweets, cakes, and traditional tea service.', 450.00, 'per event'),
  ('Zêrîn Catering', 'Full Service Staff', 'Ten waiters plus a catering supervisor for plated or buffet service.', 600.00, 'per event'),

  ('Şilan Kitchen', 'Traditional Dolma Feast', 'Homemade dolma, biryani, and grilled chicken, priced per guest.', 26.00, 'per guest'),
  ('Şilan Kitchen', 'Biryani & Grill Buffet', 'Buffet with biryani, mixed grill, salads, and fresh bread.', 30.00, 'per guest'),
  ('Şilan Kitchen', 'Live Cooking Station', 'Chef preparing fresh Kurdish dishes in front of your guests.', 700.00, 'per station'),

  ('Dolma House Catering', 'Dolma Platter', 'Assorted dolma platter serving ten guests.', 85.00, 'per platter'),
  ('Dolma House Catering', 'Wedding Buffet', 'Full buffet with dolma, biryani, grills, and desserts, priced per guest.', 24.00, 'per guest'),
  ('Dolma House Catering', 'Table Service Team', 'Serving staff and equipment for a plated dinner service.', 500.00, 'per event'),

  ('Kurdistan Royal Catering', 'Five-Course Kurdish Banquet', 'Multi-course banquet with Kurdish classics and modern presentation.', 45.00, 'per guest'),
  ('Kurdistan Royal Catering', 'Halal Grill Buffet', 'Halal-certified grill buffet with salads and fresh juices.', 35.00, 'per guest'),
  ('Kurdistan Royal Catering', 'Dessert & Juice Bar', 'Dessert bar with Kurdish sweets, cakes, and fresh juices.', 800.00, 'per event'),
  ('Kurdistan Royal Catering', 'VIP Serving Staff', 'Uniformed waiters and an event manager for VIP service.', 900.00, 'per event'),

  ('Gulistan Décor', 'Floral Arch & Stage Design', 'Custom floral arch and stage backdrop with fresh flowers.', 1500.00, 'per event'),
  ('Gulistan Décor', 'Fairy-Light Ceiling Installation', 'Ceiling draping and fairy-light installation for the main hall.', 900.00, 'per event'),
  ('Gulistan Décor', 'Bridal Table Styling', 'Head table styling with candles, florals, and place settings.', 450.00, 'per event'),

  ('Nûjen Events Décor', 'Henna Night Décor Set', 'Traditional henna night setup with cushions, candles, and florals.', 700.00, 'per event'),
  ('Nûjen Events Décor', 'Ceremony Floral Package', 'Ceremony arch, aisle flowers, and table arrangements.', 1200.00, 'per event'),
  ('Nûjen Events Décor', 'Balloon & Light Backdrop', 'Balloon garland and light backdrop for photos and stage.', 500.00, 'per event'),

  ('Perî Flower & Décor', 'Bridal Bouquet', 'Hand-tied bridal bouquet with seasonal fresh flowers.', 120.00, 'per item'),
  ('Perî Flower & Décor', 'Wedding Car Decoration', 'Fresh flower decoration for the wedding car.', 150.00, 'per item'),
  ('Perî Flower & Décor', 'Hall Flower Arrangements', 'Centerpieces and entrance arrangements for the reception hall.', 850.00, 'per event'),

  ('Dengbêj Live Band', 'Live Band', 'Four-piece Kurdish band with singer for the reception.', 1200.00, '4 hours'),
  ('Dengbêj Live Band', 'Govend Dance Leaders', 'Experienced dancers leading the govend circle with guests.', 400.00, 'per event'),
  ('Dengbêj Live Band', 'Full Night Programme', 'Band, singer, and dancers for the full evening programme.', 1800.00, '6 hours'),

  ('Hewlêr DJ & Sound', 'DJ & Sound System', 'Professional DJ with full sound system and microphones.', 700.00, '5 hours'),
  ('Hewlêr DJ & Sound', 'Lighting & Smoke Effects', 'Moving-head lights, uplighting, and low-fog effects.', 350.00, 'per event'),
  ('Hewlêr DJ & Sound', 'Bilingual Playlist Package', 'Arabic, Kurdish, and English playlist tailored to your guests.', 900.00, 'per event'),

  ('Ziryan Zurna & Dhol', 'Zurna & Dhol Duo', 'Traditional duo to lead the procession and govend.', 500.00, '3 hours'),
  ('Ziryan Zurna & Dhol', 'Full Ensemble', 'Five musicians including zurna, dhol, and vocals.', 900.00, 'per event'),
  ('Ziryan Zurna & Dhol', 'Govend Circle Leaders', 'Dancers to organise and lead the govend circle.', 350.00, 'per event'),

  ('Silav Wedding Planners', 'Full Wedding Planning', 'End-to-end planning from venue sourcing to the final send-off.', 2500.00, 'per wedding'),
  ('Silav Wedding Planners', 'Day-of Coordination', 'On-site coordination of vendors and timeline on the wedding day.', 800.00, 'per event'),
  ('Silav Wedding Planners', 'Vendor Sourcing & Contracts', 'Shortlisting, negotiation, and contract management with vendors.', 600.00, 'per wedding'),

  ('Bêrîvan Bridal Studio', 'Bridal Gown Rental', 'Designer bridal gown rental with fitting and alterations.', 700.00, 'per event'),
  ('Bêrîvan Bridal Studio', 'Bridal Makeup & Hair', 'Professional bridal makeup and hair styling at the studio or venue.', 250.00, 'per session'),
  ('Bêrîvan Bridal Studio', 'Henna Night Styling', 'Hair, makeup, and dress styling for the henna night.', 300.00, 'per event'),

  ('Rojava Henna & Mehndi', 'Bridal Henna Session', 'Traditional bridal henna with Arabic and Kurdish patterns.', 200.00, 'per session'),
  ('Rojava Henna & Mehndi', 'Mehndi for Bridal Party', 'Henna designs for five guests of the bridal party.', 350.00, 'per session'),
  ('Rojava Henna & Mehndi', 'Henna Night Hosting', 'Artist team hosting the henna night with music and supplies.', 450.00, 'per event')
) AS s(business_name, name, description, price, duration)
JOIN public.vendors v ON v.business_name = s.business_name;

-- Vendor packages (three tiers each)
INSERT INTO public.vendor_packages (
  vendor_id, tier, name, description, price, currency, features, sort_order
)
SELECT v.id, p.tier, p.name, p.description, p.price, 'USD', p.features::jsonb, p.sort_order
FROM (VALUES
  ('Ronak Studio', 'basic', 'Essential Coverage', 'Perfect for intimate ceremonies and henna nights.', 950.00, '["6 hours photography","150 edited photos","Online gallery"]', 1),
  ('Ronak Studio', 'standard', 'Gold Coverage', 'Our most popular package for a full wedding day.', 1450.00, '["10 hours photography","350 edited photos","Henna night coverage","Online gallery"]', 2),
  ('Ronak Studio', 'premium', 'Cinematic Story', 'Photo and film coverage with a cinematic highlight reel.', 2400.00, '["12 hours photo + video","4K highlight film","Drone coverage","Premium album"]', 3),

  ('Helîna Photography', 'basic', 'Bridal Session', 'Bridal portraits with styling guidance.', 650.00, '["3 hours studio or outdoor","60 edited photos","Online gallery"]', 1),
  ('Helîna Photography', 'standard', 'Wedding Day', 'Full wedding day photo coverage.', 1100.00, '["10 hours coverage","250 edited photos","Online gallery"]', 2),
  ('Helîna Photography', 'premium', 'Photo & Film', 'Photo and video team for the complete story.', 1750.00, '["10 hours photo + video","Highlight film","Same-week teaser"]', 3),

  ('Zêdan Wedding Films', 'basic', 'Highlight Film', 'Short cinematic highlight of your day.', 900.00, '["6 hours filming","3-5 minute film","Licensed music"]', 1),
  ('Zêdan Wedding Films', 'standard', 'Full Day Film', 'Complete coverage from preparation to send-off.', 1600.00, '["10 hours filming","Highlight + full ceremony","Colour grading"]', 2),
  ('Zêdan Wedding Films', 'premium', 'Cinema Package', 'Photo and video with drone coverage.', 2500.00, '["12 hours photo + video","Drone coverage","Premium album"]', 3),

  ('Qasr Almas Grand Hall', 'basic', 'Classic Hall', 'Hall rental for a classic wedding reception.', 2800.00, '["Up to 400 guests","Tables and chairs","Stage access"]', 1),
  ('Qasr Almas Grand Hall', 'standard', 'Grand Wedding', 'Full hall with stage styling and bridal suite.', 4500.00, '["Up to 800 guests","Stage and LED screens","Private bridal suite"]', 2),
  ('Qasr Almas Grand Hall', 'premium', 'Royal All-Inclusive', 'Hall, banquet, décor, and service in one package.', 9000.00, '["Up to 800 guests","Kurdish banquet","Floral stage design","Valet parking"]', 3),

  ('Divan Hall Sulaymaniyah', 'basic', 'Main Hall', 'Hall rental for ceremonies and receptions.', 2000.00, '["Up to 300 guests","Tables and chairs","Basic sound"]', 1),
  ('Divan Hall Sulaymaniyah', 'standard', 'Celebration', 'Hall with upgraded sound and lighting.', 3000.00, '["Up to 500 guests","Sound and lighting","Valet parking"]', 2),
  ('Divan Hall Sulaymaniyah', 'premium', 'Premium Night', 'Full-service hall package for the evening.', 5200.00, '["Up to 500 guests","Stage styling","Décor package","VIP service staff"]', 3),

  ('Bahrka Garden Venue', 'basic', 'Garden Evening', 'Garden rental for an evening celebration.', 2400.00, '["Up to 300 guests","Lawn seating","Basic lighting"]', 1),
  ('Bahrka Garden Venue', 'standard', 'Garden Wedding', 'Garden with full lighting and stage.', 3500.00, '["Up to 600 guests","Covered stage","String lighting"]', 2),
  ('Bahrka Garden Venue', 'premium', 'Full Garden Experience', 'Complete garden wedding with tent and décor.', 6000.00, '["Up to 600 guests","Weatherproof tent","Floral décor","Valet parking"]', 3),

  ('Serêkanî Wedding Palace', 'basic', 'Palace Hall', 'One hall for your wedding reception.', 2600.00, '["Up to 400 guests","Tables and chairs","Stage access"]', 1),
  ('Serêkanî Wedding Palace', 'standard', 'Palace Wedding', 'Grand hall with garden terrace access.', 4000.00, '["Up to 700 guests","Garden terrace","Bridal rooms"]', 2),
  ('Serêkanî Wedding Palace', 'premium', 'Palace Royal', 'Two halls, catering, and full service.', 7500.00, '["Up to 700 guests","In-house catering","Décor package","Valet parking"]', 3),

  ('Zêrîn Catering', 'basic', 'Classic Menu', 'Traditional Kurdish menu served buffet style.', 22.00, '["Dolma and rice","Grilled chicken","Salads and bread"]', 1),
  ('Zêrîn Catering', 'standard', 'Royal Buffet', 'Expanded buffet with mixed grill and desserts.', 32.00, '["Dolma, biryani and grills","Salads and desserts","Serving staff"]', 2),
  ('Zêrîn Catering', 'premium', 'Premium Banquet', 'Premium banquet with live stations and VIP service.', 45.00, '["Five-course menu","Live kebab station","Dessert table","VIP waiters"]', 3),

  ('Şilan Kitchen', 'basic', 'Kurdish Feast', 'Homemade Kurdish dishes served family style.', 20.00, '["Dolma and biryani","Grilled chicken","Fresh bread"]', 1),
  ('Şilan Kitchen', 'standard', 'Dolma & Grill', 'Dolma, mixed grill, and salads.', 26.00, '["Dolma selection","Mixed grill","Salads and desserts"]', 2),
  ('Şilan Kitchen', 'premium', 'Grand Buffet', 'Large buffet with live cooking and dessert.', 34.00, '["Full buffet menu","Live cooking station","Dessert table","Serving staff"]', 3),

  ('Kurdistan Royal Catering', 'basic', 'Silver Menu', 'Three-course Kurdish menu.', 30.00, '["Soup and starters","Main course","Soft drinks"]', 1),
  ('Kurdistan Royal Catering', 'standard', 'Gold Buffet', 'Buffet with grills, salads, and desserts.', 45.00, '["Five-course menu","Grill buffet","Dessert table","Waiters"]', 2),
  ('Kurdistan Royal Catering', 'premium', 'Platinum Banquet', 'Premium banquet with VIP service.', 60.00, '["Seven-course menu","Live stations","Dessert and juice bar","Event manager"]', 3),

  ('Gulistan Décor', 'basic', 'Stage Florals', 'Floral styling for the stage only.', 900.00, '["Stage backdrop","Fresh flowers","Setup and teardown"]', 1),
  ('Gulistan Décor', 'standard', 'Full Hall Décor', 'Décor for the stage and guest tables.', 1500.00, '["Stage and entrance","Table centerpieces","Fairy lights"]', 2),
  ('Gulistan Décor', 'premium', 'Luxury Wedding Design', 'Complete design concept for the venue.', 2800.00, '["Custom stage design","Ceiling installation","Table styling","Bridal car flowers"]', 3),

  ('Nûjen Events Décor', 'basic', 'Henna Night Set', 'Traditional henna night décor.', 700.00, '["Cushion seating","Candles and florals","Setup and teardown"]', 1),
  ('Nûjen Events Décor', 'standard', 'Ceremony Décor', 'Ceremony arch and aisle styling.', 1200.00, '["Floral arch","Aisle arrangements","Table flowers"]', 2),
  ('Nûjen Events Décor', 'premium', 'Full Event Design', 'Design and décor for the whole event.', 2200.00, '["Ceremony and reception décor","Balloon and light backdrop","Custom signage"]', 3),

  ('Dengbêj Live Band', 'basic', 'Acoustic Set', 'Small acoustic set for an intimate event.', 700.00, '["Two musicians","Two hours","Basic sound"]', 1),
  ('Dengbêj Live Band', 'standard', 'Live Band', 'Four-piece band with singer.', 1200.00, '["Four musicians","Four hours","Full sound system"]', 2),
  ('Dengbêj Live Band', 'premium', 'Full Night Show', 'Band, dancers, and full production.', 1900.00, '["Five musicians","Six hours","Govend dancers","Stage lighting"]', 3),

  ('Silav Wedding Planners', 'basic', 'Day-of Coordination', 'We run the wedding day so you can enjoy it.', 1200.00, '["Vendor coordination","Timeline management","On-site support"]', 1),
  ('Silav Wedding Planners', 'standard', 'Full Planning', 'Planning support from booking to wedding day.', 2500.00, '["Venue sourcing","Vendor negotiation","Design consultation","Day-of coordination"]', 2),
  ('Silav Wedding Planners', 'premium', 'Luxury Planning', 'White-glove planning for a stress-free celebration.', 4200.00, '["Dedicated planner","Budget management","Guest logistics","Full day-of team"]', 3)
) AS p(business_name, tier, name, description, price, features, sort_order)
JOIN public.vendors v ON v.business_name = p.business_name;

-- Vendor portfolio images
INSERT INTO public.vendor_portfolio (vendor_id, image_url, caption)
SELECT v.id, p.image_url, p.caption
FROM (VALUES
  ('Ronak Studio', 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=900&q=80', 'Bridal portrait, Erbil'),
  ('Ronak Studio', 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80', 'Ceremony'),
  ('Ronak Studio', 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80', 'Couple session'),
  ('Ronak Studio', 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=80', 'Reception details'),

  ('Helîna Photography', 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80', 'Golden hour portraits'),
  ('Helîna Photography', 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=80', 'Wedding party'),
  ('Helîna Photography', 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=900&q=80', 'Bridal portrait'),
  ('Helîna Photography', 'https://images.unsplash.com/photo-1595407753234-0882f1e77954?auto=format&fit=crop&w=900&q=80', 'Bridal details'),

  ('Zêdan Wedding Films', 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=80', 'Wedding film still'),
  ('Zêdan Wedding Films', 'https://images.unsplash.com/photo-1595407753234-0882f1e77954?auto=format&fit=crop&w=900&q=80', 'Bride preparation'),
  ('Zêdan Wedding Films', 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80', 'Couple in the mountains'),
  ('Zêdan Wedding Films', 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80', 'Ceremony wide shot'),

  ('Ava Light Studio', 'https://images.unsplash.com/photo-1595407753234-0882f1e77954?auto=format&fit=crop&w=900&q=80', 'Bridal portrait'),
  ('Ava Light Studio', 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=80', 'Henna night details'),
  ('Ava Light Studio', 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=900&q=80', 'Studio session'),
  ('Ava Light Studio', 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=80', 'Family portraits'),

  ('Qasr Almas Grand Hall', 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80', 'Grand hall'),
  ('Qasr Almas Grand Hall', 'https://images.unsplash.com/photo-1525772764200-be829a350797?auto=format&fit=crop&w=900&q=80', 'Reception table'),
  ('Qasr Almas Grand Hall', 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80', 'Table setting'),
  ('Qasr Almas Grand Hall', 'https://images.unsplash.com/photo-1583939411023-14783179e581?auto=format&fit=crop&w=900&q=80', 'Hall at night'),

  ('Divan Hall Sulaymaniyah', 'https://images.unsplash.com/photo-1583939411023-14783179e581?auto=format&fit=crop&w=900&q=80', 'Main hall'),
  ('Divan Hall Sulaymaniyah', 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80', 'Stage view'),
  ('Divan Hall Sulaymaniyah', 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80', 'Guest tables'),
  ('Divan Hall Sulaymaniyah', 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80', 'Reception setup'),

  ('Bahrka Garden Venue', 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=900&q=80', 'Garden ceremony'),
  ('Bahrka Garden Venue', 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80', 'Outdoor tables'),
  ('Bahrka Garden Venue', 'https://images.unsplash.com/photo-1525772764200-be829a350797?auto=format&fit=crop&w=900&q=80', 'Evening reception'),
  ('Bahrka Garden Venue', 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80', 'Venue lighting'),

  ('Serêkanî Wedding Palace', 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80', 'Palace exterior'),
  ('Serêkanî Wedding Palace', 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80', 'Grand hall'),
  ('Serêkanî Wedding Palace', 'https://images.unsplash.com/photo-1583939411023-14783179e581?auto=format&fit=crop&w=900&q=80', 'Stage'),
  ('Serêkanî Wedding Palace', 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=900&q=80', 'Garden terrace'),

  ('Hawraman Hall', 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80', 'Intimate reception'),
  ('Hawraman Hall', 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=900&q=80', 'Mountain view'),
  ('Hawraman Hall', 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80', 'Hall interior'),
  ('Hawraman Hall', 'https://images.unsplash.com/photo-1525772764200-be829a350797?auto=format&fit=crop&w=900&q=80', 'Guest table'),

  ('Zêrîn Catering', 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=900&q=80', 'Banquet service'),
  ('Zêrîn Catering', 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80', 'Plated dinner'),
  ('Zêrîn Catering', 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=900&q=80', 'Buffet spread'),
  ('Zêrîn Catering', 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=80', 'Grill station'),

  ('Şilan Kitchen', 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80', 'Kurdish dishes'),
  ('Şilan Kitchen', 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=900&q=80', 'Family feast'),
  ('Şilan Kitchen', 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=80', 'Fresh salads'),
  ('Şilan Kitchen', 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=900&q=80', 'Dessert table'),

  ('Dolma House Catering', 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=900&q=80', 'Dolma platter'),
  ('Dolma House Catering', 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=80', 'Grilled meats'),
  ('Dolma House Catering', 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=900&q=80', 'Wedding buffet'),
  ('Dolma House Catering', 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80', 'Table service'),

  ('Kurdistan Royal Catering', 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=80', 'Royal banquet'),
  ('Kurdistan Royal Catering', 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=900&q=80', 'Buffet line'),
  ('Kurdistan Royal Catering', 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80', 'Fine dining'),
  ('Kurdistan Royal Catering', 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=900&q=80', 'Dessert service'),

  ('Gulistan Décor', 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=900&q=80', 'Floral arch'),
  ('Gulistan Décor', 'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=900&q=80', 'Rose installation'),
  ('Gulistan Décor', 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=80', 'Table flowers'),
  ('Gulistan Décor', 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=900&q=80', 'Bouquet details'),

  ('Nûjen Events Décor', 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=80', 'Ceremony flowers'),
  ('Nûjen Events Décor', 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80', 'Henna night setup'),
  ('Nûjen Events Décor', 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=900&q=80', 'Stage décor'),
  ('Nûjen Events Décor', 'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=900&q=80', 'Floral detail'),

  ('Perî Flower & Décor', 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80', 'Bridal bouquet'),
  ('Perî Flower & Décor', 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=900&q=80', 'Flower arrangement'),
  ('Perî Flower & Décor', 'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=900&q=80', 'Rose décor'),
  ('Perî Flower & Décor', 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=900&q=80', 'Hall styling'),

  ('Dengbêj Live Band', 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=900&q=80', 'Live band'),
  ('Dengbêj Live Band', 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=900&q=80', 'Stage performance'),
  ('Dengbêj Live Band', 'https://images.unsplash.com/photo-1478146896981-b80fe463b330?auto=format&fit=crop&w=900&q=80', 'Govend circle'),
  ('Dengbêj Live Band', 'https://images.unsplash.com/photo-1546032996-6dfacbacbf3f?auto=format&fit=crop&w=900&q=80', 'Audience'),

  ('Hewlêr DJ & Sound', 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80', 'Dance floor'),
  ('Hewlêr DJ & Sound', 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=900&q=80', 'DJ booth'),
  ('Hewlêr DJ & Sound', 'https://images.unsplash.com/photo-1546032996-6dfacbacbf3f?auto=format&fit=crop&w=900&q=80', 'Lighting effects'),
  ('Hewlêr DJ & Sound', 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=900&q=80', 'Party crowd'),

  ('Ziryan Zurna & Dhol', 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=900&q=80', 'Traditional ensemble'),
  ('Ziryan Zurna & Dhol', 'https://images.unsplash.com/photo-1478146896981-b80fe463b330?auto=format&fit=crop&w=900&q=80', 'Govend dancing'),
  ('Ziryan Zurna & Dhol', 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=900&q=80', 'Wedding procession'),
  ('Ziryan Zurna & Dhol', 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80', 'Celebration'),

  ('Silav Wedding Planners', 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=900&q=80', 'Wedding planning'),
  ('Silav Wedding Planners', 'https://images.unsplash.com/photo-1550005809-91ad75fb315f?auto=format&fit=crop&w=900&q=80', 'Venue styling'),
  ('Silav Wedding Planners', 'https://images.unsplash.com/photo-1560184897-ae75f418493e?auto=format&fit=crop&w=900&q=80', 'Details'),
  ('Silav Wedding Planners', 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=80', 'Bridal styling'),

  ('Bêrîvan Bridal Studio', 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=80', 'Bridal gown'),
  ('Bêrîvan Bridal Studio', 'https://images.unsplash.com/photo-1525258946800-98cfd641d0de?auto=format&fit=crop&w=900&q=80', 'Bridal details'),
  ('Bêrîvan Bridal Studio', 'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=900&q=80', 'Boutique flowers'),
  ('Bêrîvan Bridal Studio', 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=900&q=80', 'Fitting session'),

  ('Rojava Henna & Mehndi', 'https://images.unsplash.com/photo-1560184897-ae75f418493e?auto=format&fit=crop&w=900&q=80', 'Henna night'),
  ('Rojava Henna & Mehndi', 'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=900&q=80', 'Floral details'),
  ('Rojava Henna & Mehndi', 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=80', 'Bridal styling'),
  ('Rojava Henna & Mehndi', 'https://images.unsplash.com/photo-1525258946800-98cfd641d0de?auto=format&fit=crop&w=900&q=80', 'Bridal party')
) AS p(business_name, image_url, caption)
JOIN public.vendors v ON v.business_name = p.business_name;

-- Vendor availability (a sample of booked and open dates in the coming months)
INSERT INTO public.vendor_availability (vendor_id, date, is_available, note)
SELECT v.id, a.date, a.is_available, a.note
FROM (VALUES
  ('Ronak Studio', CURRENT_DATE + 14, false, 'Booked — wedding in Erbil'),
  ('Ronak Studio', CURRENT_DATE + 28, false, 'Booked — henna night'),
  ('Ronak Studio', CURRENT_DATE + 45, false, 'Booked'),
  ('Ronak Studio', CURRENT_DATE + 7, true, 'Open for consultations'),

  ('Helîna Photography', CURRENT_DATE + 12, false, 'Booked'),
  ('Helîna Photography', CURRENT_DATE + 26, false, 'Booked — Sulaymaniyah'),
  ('Helîna Photography', CURRENT_DATE + 40, false, 'Booked'),
  ('Helîna Photography', CURRENT_DATE + 9, true, 'Open for consultations'),

  ('Zêdan Wedding Films', CURRENT_DATE + 18, false, 'Booked'),
  ('Zêdan Wedding Films', CURRENT_DATE + 33, false, 'Booked — Duhok'),
  ('Zêdan Wedding Films', CURRENT_DATE + 52, false, 'Booked'),
  ('Zêdan Wedding Films', CURRENT_DATE + 10, true, 'Open for consultations'),

  ('Ava Light Studio', CURRENT_DATE + 15, false, 'Booked'),
  ('Ava Light Studio', CURRENT_DATE + 30, false, 'Booked'),
  ('Ava Light Studio', CURRENT_DATE + 44, false, 'Booked'),
  ('Ava Light Studio', CURRENT_DATE + 5, true, 'Open for consultations'),

  ('Qasr Almas Grand Hall', CURRENT_DATE + 20, false, 'Reserved'),
  ('Qasr Almas Grand Hall', CURRENT_DATE + 35, false, 'Reserved'),
  ('Qasr Almas Grand Hall', CURRENT_DATE + 60, false, 'Reserved'),
  ('Qasr Almas Grand Hall', CURRENT_DATE + 8, true, 'Available for viewing'),

  ('Divan Hall Sulaymaniyah', CURRENT_DATE + 16, false, 'Reserved'),
  ('Divan Hall Sulaymaniyah', CURRENT_DATE + 29, false, 'Reserved'),
  ('Divan Hall Sulaymaniyah', CURRENT_DATE + 48, false, 'Reserved'),
  ('Divan Hall Sulaymaniyah', CURRENT_DATE + 6, true, 'Available for viewing'),

  ('Bahrka Garden Venue', CURRENT_DATE + 22, false, 'Reserved'),
  ('Bahrka Garden Venue', CURRENT_DATE + 38, false, 'Reserved'),
  ('Bahrka Garden Venue', CURRENT_DATE + 55, false, 'Reserved'),
  ('Bahrka Garden Venue', CURRENT_DATE + 11, true, 'Available for viewing'),

  ('Serêkanî Wedding Palace', CURRENT_DATE + 19, false, 'Reserved'),
  ('Serêkanî Wedding Palace', CURRENT_DATE + 34, false, 'Reserved'),
  ('Serêkanî Wedding Palace', CURRENT_DATE + 50, false, 'Reserved'),
  ('Serêkanî Wedding Palace', CURRENT_DATE + 7, true, 'Available for viewing'),

  ('Hawraman Hall', CURRENT_DATE + 17, false, 'Reserved'),
  ('Hawraman Hall', CURRENT_DATE + 31, false, 'Reserved'),
  ('Hawraman Hall', CURRENT_DATE + 46, false, 'Reserved'),
  ('Hawraman Hall', CURRENT_DATE + 9, true, 'Available for viewing'),

  ('Zêrîn Catering', CURRENT_DATE + 13, false, 'Booked'),
  ('Zêrîn Catering', CURRENT_DATE + 27, false, 'Booked'),
  ('Zêrîn Catering', CURRENT_DATE + 42, false, 'Booked'),
  ('Zêrîn Catering', CURRENT_DATE + 6, true, 'Available for tastings'),

  ('Şilan Kitchen', CURRENT_DATE + 21, false, 'Booked'),
  ('Şilan Kitchen', CURRENT_DATE + 36, false, 'Booked'),
  ('Şilan Kitchen', CURRENT_DATE + 51, false, 'Booked'),
  ('Şilan Kitchen', CURRENT_DATE + 12, true, 'Available for tastings'),

  ('Dolma House Catering', CURRENT_DATE + 24, false, 'Booked'),
  ('Dolma House Catering', CURRENT_DATE + 39, false, 'Booked'),
  ('Dolma House Catering', CURRENT_DATE + 54, false, 'Booked'),
  ('Dolma House Catering', CURRENT_DATE + 10, true, 'Available for tastings'),

  ('Kurdistan Royal Catering', CURRENT_DATE + 23, false, 'Booked'),
  ('Kurdistan Royal Catering', CURRENT_DATE + 37, false, 'Booked'),
  ('Kurdistan Royal Catering', CURRENT_DATE + 53, false, 'Booked'),
  ('Kurdistan Royal Catering', CURRENT_DATE + 8, true, 'Available for tastings'),

  ('Gulistan Décor', CURRENT_DATE + 14, false, 'Booked'),
  ('Gulistan Décor', CURRENT_DATE + 29, false, 'Booked'),
  ('Gulistan Décor', CURRENT_DATE + 43, false, 'Booked'),
  ('Gulistan Décor', CURRENT_DATE + 7, true, 'Open for consultations'),

  ('Nûjen Events Décor', CURRENT_DATE + 18, false, 'Booked'),
  ('Nûjen Events Décor', CURRENT_DATE + 32, false, 'Booked'),
  ('Nûjen Events Décor', CURRENT_DATE + 47, false, 'Booked'),
  ('Nûjen Events Décor', CURRENT_DATE + 5, true, 'Open for consultations'),

  ('Perî Flower & Décor', CURRENT_DATE + 16, false, 'Booked'),
  ('Perî Flower & Décor', CURRENT_DATE + 30, false, 'Booked'),
  ('Perî Flower & Décor', CURRENT_DATE + 45, false, 'Booked'),
  ('Perî Flower & Décor', CURRENT_DATE + 6, true, 'Open for consultations'),

  ('Dengbêj Live Band', CURRENT_DATE + 20, false, 'Booked'),
  ('Dengbêj Live Band', CURRENT_DATE + 35, false, 'Booked'),
  ('Dengbêj Live Band', CURRENT_DATE + 49, false, 'Booked'),
  ('Dengbêj Live Band', CURRENT_DATE + 9, true, 'Open for bookings'),

  ('Hewlêr DJ & Sound', CURRENT_DATE + 15, false, 'Booked'),
  ('Hewlêr DJ & Sound', CURRENT_DATE + 28, false, 'Booked'),
  ('Hewlêr DJ & Sound', CURRENT_DATE + 41, false, 'Booked'),
  ('Hewlêr DJ & Sound', CURRENT_DATE + 11, true, 'Open for bookings'),

  ('Ziryan Zurna & Dhol', CURRENT_DATE + 19, false, 'Booked'),
  ('Ziryan Zurna & Dhol', CURRENT_DATE + 33, false, 'Booked'),
  ('Ziryan Zurna & Dhol', CURRENT_DATE + 48, false, 'Booked'),
  ('Ziryan Zurna & Dhol', CURRENT_DATE + 7, true, 'Open for bookings'),

  ('Silav Wedding Planners', CURRENT_DATE + 25, false, 'Booked — full planning'),
  ('Silav Wedding Planners', CURRENT_DATE + 40, false, 'Booked — full planning'),
  ('Silav Wedding Planners', CURRENT_DATE + 58, false, 'Booked'),
  ('Silav Wedding Planners', CURRENT_DATE + 6, true, 'Open for consultations'),

  ('Bêrîvan Bridal Studio', CURRENT_DATE + 13, false, 'Booked — fittings'),
  ('Bêrîvan Bridal Studio', CURRENT_DATE + 27, false, 'Booked'),
  ('Bêrîvan Bridal Studio', CURRENT_DATE + 44, false, 'Booked'),
  ('Bêrîvan Bridal Studio', CURRENT_DATE + 5, true, 'Open for appointments'),

  ('Rojava Henna & Mehndi', CURRENT_DATE + 17, false, 'Booked'),
  ('Rojava Henna & Mehndi', CURRENT_DATE + 31, false, 'Booked'),
  ('Rojava Henna & Mehndi', CURRENT_DATE + 46, false, 'Booked'),
  ('Rojava Henna & Mehndi', CURRENT_DATE + 8, true, 'Open for bookings')
) AS a(business_name, date, is_available, note)
JOIN public.vendors v ON v.business_name = a.business_name
ON CONFLICT (vendor_id, date) DO NOTHING;

-- Home category tiles (previously empty, so the home page only showed
-- hard-coded fallbacks and the admin editor listed nothing).
INSERT INTO public.home_category_tiles (
  tile_key, label, sub, badge, image_url, variant, span_class, sort_order,
  is_active, label_i18n, sub_i18n, badge_i18n
)
VALUES
  ('photographers', 'Photographers', 'Verified pros', '',
   'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&q=80&w=800',
   'default', 'col-span-1 h-48', 10, true,
   '{"en":"Photographers","ar":"المصورون","ckb":"وێنەگرەکان"}'::jsonb,
   '{"en":"Verified pros","ar":"محترفون موثوقون","ckb":"پیشەییە پشتڕاستکراوەکان"}'::jsonb,
   '{}'::jsonb),
  ('venues', 'Venues', 'Beautiful venues for every celebration', 'Popular',
   'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&q=80&w=1200',
   'featured', 'col-span-2 h-60', 20, true,
   '{"en":"Venues","ar":"القاعات","ckb":"ھۆڵەکان"}'::jsonb,
   '{"en":"Beautiful venues for every celebration","ar":"قاعات جميلة لكل احتفال","ckb":"ھۆڵی جوان بۆ ھەموو ئاھەنگێک"}'::jsonb,
   '{"en":"Popular","ar":"شائع","ckb":"بەناوبانگ"}'::jsonb),
  ('entertainment', 'Entertainment', 'Verified pros', '',
   'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=800',
   'default', 'col-span-1 h-48', 30, true,
   '{"en":"Entertainment","ar":"الترفيه","ckb":"کات بەسەربردن"}'::jsonb,
   '{"en":"Verified pros","ar":"محترفون موثوقون","ckb":"پیشەییە پشتڕاستکراوەکان"}'::jsonb,
   '{}'::jsonb),
  ('caterers', 'Caterers', 'Verified pros', '',
   'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&q=80&w=800',
   'default', 'col-span-1 h-48', 40, true,
   '{"en":"Caterers","ar":"الضيافة","ckb":"خواردن"}'::jsonb,
   '{"en":"Verified pros","ar":"محترفون موثوقون","ckb":"پیشەییە پشتڕاستکراوەکان"}'::jsonb,
   '{}'::jsonb),
  ('decoration', 'Decoration', 'Verified pros', '',
   'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&q=80&w=800',
   'default', 'col-span-1 h-48', 50, true,
   '{"en":"Decoration","ar":"الديكور","ckb":"ڕازاندنەوە"}'::jsonb,
   '{"en":"Verified pros","ar":"محترفون موثوقون","ckb":"پیشەییە پشتڕاستکراوەکان"}'::jsonb,
   '{}'::jsonb),
  ('other', 'All other vendors', 'Discover all the pros behind every great event', 'Featured',
   'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1200',
   'wide', 'col-span-2 h-52', 60, true,
   '{"en":"All other vendors","ar":"جميع المزودين","ckb":"ھەموو فرۆشیارەکان"}'::jsonb,
   '{"en":"Discover all the pros behind every great event","ar":"اكتشف كل المحترفين وراء كل حدث رائع","ckb":"ھەموو پیشەییەکانی پشت ھەموو ئاھەنگێکی نایاب بدۆزەرەوە"}'::jsonb,
   '{"en":"Featured","ar":"مميز","ckb":"تایبەت"}'::jsonb)
ON CONFLICT (tile_key) DO NOTHING;

-- Fix the mojibake copyright symbol in the website settings.
UPDATE public.site_settings
SET value = jsonb_set(value, '{footer_text}', to_jsonb('© Silav Weddings'::text))
WHERE key = 'website'
  AND value->>'footer_text' LIKE '%Silav Weddings';
