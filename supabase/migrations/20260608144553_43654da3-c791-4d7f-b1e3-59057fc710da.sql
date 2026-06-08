
-- 1) Prevent role escalation on profiles self-update
CREATE OR REPLACE FUNCTION public.prevent_role_self_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF NOT public.is_admin(auth.uid()) THEN
      NEW.role := OLD.role;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_prevent_role_self_escalation ON public.profiles;
CREATE TRIGGER profiles_prevent_role_self_escalation
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.prevent_role_self_escalation();

-- 2) Notifications: remove user INSERT policy (only service_role / admin SECURITY DEFINER paths create notifications)
DROP POLICY IF EXISTS "Users insert own notifications" ON public.notifications;

-- 3) Rate limits: allow owner SELECT
DROP POLICY IF EXISTS "Users view own rate limits" ON public.rate_limits;
CREATE POLICY "Users view own rate limits"
ON public.rate_limits
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- 4) Lock down SECURITY DEFINER functions
-- Trigger-only functions: revoke from everyone except service_role
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.bump_support_thread() FROM PUBLIC, anon, authenticated;

-- Helper functions used in RLS or by signed-in users: revoke anon, keep authenticated
REVOKE ALL ON FUNCTION public.is_admin(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin(uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.is_conversation_participant(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_conversation_participant(uuid, uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.check_rate_limit(text, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.check_rate_limit(text, integer, integer) TO authenticated;
