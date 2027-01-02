CREATE TABLE ynot_render_private.studio_quota_credential (singleton boolean PRIMARY KEY CHECK(singleton), sha256_hash text NOT NULL CHECK(length(sha256_hash)=64));
ALTER TABLE ynot_render_private.studio_quota_credential ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE ynot_render_private.studio_quota_credential FROM PUBLIC, anon, authenticated;
CREATE FUNCTION ynot_render_private.take_studio_ai_request_v2(p_token text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE n integer;
BEGIN
 IF p_token IS NULL OR length(p_token)<32 OR length(p_token)>80 OR NOT EXISTS(
  SELECT 1 FROM ynot_render_private.studio_quota_credential WHERE singleton AND sha256_hash=encode(sha256(convert_to(p_token,'UTF8')),'hex')
 ) THEN RETURN FALSE; END IF;
 INSERT INTO ynot_render_private.daily_studio_ai_quota(day, used)
 VALUES ((clock_timestamp() AT TIME ZONE 'UTC')::date, 1)
 ON CONFLICT(day) DO UPDATE SET used=ynot_render_private.daily_studio_ai_quota.used+1
 WHERE ynot_render_private.daily_studio_ai_quota.used < 20
 RETURNING used INTO n;
 RETURN n IS NOT NULL;
END;
$$;
REVOKE ALL ON FUNCTION ynot_render_private.take_studio_ai_request_v2(text) FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA ynot_render_private TO anon;
GRANT EXECUTE ON FUNCTION ynot_render_private.take_studio_ai_request_v2(text) TO anon;
CREATE FUNCTION public.ynot_take_studio_ai_request_v2(p_token text)
RETURNS boolean LANGUAGE sql SECURITY INVOKER SET search_path = '' AS $$
 SELECT ynot_render_private.take_studio_ai_request_v2(p_token)
$$;
REVOKE ALL ON FUNCTION public.ynot_take_studio_ai_request_v2(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ynot_take_studio_ai_request_v2(text) TO anon;

-- Provision the hash of the server-to-server bridge token separately in the private credential table. Never store the raw secret in source.
