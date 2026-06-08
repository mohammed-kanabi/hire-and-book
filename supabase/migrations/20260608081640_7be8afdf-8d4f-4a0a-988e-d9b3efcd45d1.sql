CREATE TABLE public.rate_limits (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL,
  action TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX rate_limits_user_action_time_idx
  ON public.rate_limits (user_id, action, created_at DESC);

GRANT ALL ON public.rate_limits TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.rate_limits_id_seq TO service_role;

ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- No policies = locked. Function below is SECURITY DEFINER and bypasses RLS.

CREATE OR REPLACE FUNCTION public.check_rate_limit(
  _action TEXT,
  _max_count INT,
  _window_seconds INT
) RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid UUID := auth.uid();
  _count INT;
BEGIN
  IF _uid IS NULL THEN
    RETURN FALSE;
  END IF;

  -- best-effort cleanup of very old rows for this user/action
  DELETE FROM public.rate_limits
  WHERE user_id = _uid
    AND action = _action
    AND created_at < now() - INTERVAL '1 day';

  SELECT COUNT(*) INTO _count
  FROM public.rate_limits
  WHERE user_id = _uid
    AND action = _action
    AND created_at > now() - make_interval(secs => _window_seconds);

  IF _count >= _max_count THEN
    RETURN FALSE;
  END IF;

  INSERT INTO public.rate_limits (user_id, action) VALUES (_uid, _action);
  RETURN TRUE;
END;
$$;

GRANT EXECUTE ON FUNCTION public.check_rate_limit(TEXT, INT, INT) TO authenticated;