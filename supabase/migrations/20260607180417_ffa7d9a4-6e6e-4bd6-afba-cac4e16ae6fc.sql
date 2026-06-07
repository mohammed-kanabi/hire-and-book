
-- Public read for our image buckets
CREATE POLICY "Public read images"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id IN ('avatars','covers','portfolios'));

-- Authenticated users can manage files inside their own user-id folder
CREATE POLICY "Users upload own images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id IN ('avatars','covers','portfolios')
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users update own images"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id IN ('avatars','covers','portfolios')
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id IN ('avatars','covers','portfolios')
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users delete own images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id IN ('avatars','covers','portfolios')
  AND (storage.foldername(name))[1] = auth.uid()::text
);
