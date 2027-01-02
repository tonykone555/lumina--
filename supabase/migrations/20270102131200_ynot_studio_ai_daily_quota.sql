CREATE SCHEMA ynot_render_private;
REVOKE ALL ON SCHEMA ynot_render_private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA ynot_render_private TO service_role;
CREATE TABLE ynot_render_private.daily_studio_ai_quota (day date PRIMARY KEY, used integer NOT NULL CHECK(used BETWEEN 1 AND 20));
ALTER TABLE ynot_render_private.daily_studio_ai_quota ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE ynot_render_private.daily_studio_ai_quota FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE ynot_render_private.daily_studio_ai_quota TO service_role;
CREATE FUNCTION public.ynot_take_studio_ai_request_v1()
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE n integer;
BEGIN
 INSERT INTO ynot_render_private.daily_studio_ai_quota(day, used)
 VALUES ((clock_timestamp() AT TIME ZONE 'UTC')::date, 1)
 ON CONFLICT(day) DO UPDATE SET used=ynot_render_private.daily_studio_ai_quota.used+1
 WHERE ynot_render_private.daily_studio_ai_quota.used < 20
 RETURNING used INTO n;
 RETURN n IS NOT NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.ynot_take_studio_ai_request_v1() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ynot_take_studio_ai_request_v1() TO service_role;
