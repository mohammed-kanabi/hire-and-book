-- Fix "Bucket not found": create the storage buckets the app uploads to.
-- Run once in Supabase Dashboard -> SQL Editor
-- (https://supabase.com/dashboard/project/lqdczmwocrjprgfkriob/sql)
--
-- The migrations created the access POLICIES for these buckets but never the
-- buckets themselves. Buckets are private; the app reads files via signed URLs.

insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', false),
  ('covers', 'covers', false),
  ('portfolios', 'portfolios', false),
  ('reviews', 'reviews', false),
  ('payment-receipts', 'payment-receipts', false),
  ('message-attachments', 'message-attachments', false)
on conflict (id) do nothing;

-- Verify: should list all six buckets
select id, public from storage.buckets order by id;
