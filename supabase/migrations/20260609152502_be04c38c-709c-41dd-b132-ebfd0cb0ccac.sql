
-- 1. Strengthen role-escalation prevention: raise an exception instead of silent revert
CREATE OR REPLACE FUNCTION public.prevent_role_self_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF NOT public.is_admin(auth.uid()) THEN
      RAISE EXCEPTION 'Only administrators can change user roles'
        USING ERRCODE = 'insufficient_privilege';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

-- 2. Tighten storage SELECT policy
DROP POLICY IF EXISTS "Public read images" ON storage.objects;

-- Avatars: only authenticated users can read
CREATE POLICY "Authenticated read avatars"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'avatars');

-- Covers & portfolios: public marketing content remains readable to all
CREATE POLICY "Public read vendor marketing"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id IN ('covers','portfolios'));
