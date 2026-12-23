-- Ensure administrator checks honor the active flag.
CREATE OR REPLACE FUNCTION public.centro_sql_is_admin()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.centro_sql_admins a
    WHERE a.user_id = (SELECT auth.uid()) AND a.activo IS TRUE
  );
$$;

-- Use the same active-admin authority for all YBH admin flows.
CREATE OR REPLACE FUNCTION public.ybh_es_admin()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT public.ybh_is_admin();
$$;

CREATE OR REPLACE FUNCTION public.bridge_chat_admin_profiles()
RETURNS TABLE(id uuid, display_name text, username text, country text, status text, created_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.ybh_is_admin() THEN
    RAISE EXCEPTION 'Acceso solo para administradores' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
    SELECT p.id,p.display_name,p.username,p.country,p.status,p.created_at
    FROM public.bridge_chat_profiles p
    ORDER BY p.created_at DESC LIMIT 500;
END;
$$;

CREATE OR REPLACE FUNCTION public.bridge_chat_admin_set_status(p_user_id uuid, p_status text)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.ybh_is_admin() THEN
    RAISE EXCEPTION 'Acceso solo para administradores' USING ERRCODE = '42501';
  END IF;
  IF p_status NOT IN ('active','suspended') THEN
    RAISE EXCEPTION 'Estado no válido';
  END IF;
  UPDATE public.bridge_chat_profiles
  SET status=p_status, updated_at=now()
  WHERE id=p_user_id;
  RETURN FOUND;
END;
$$;

CREATE OR REPLACE FUNCTION public.bridge_chat_protect_profile_status()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF NOT public.ybh_is_admin() THEN
      RAISE EXCEPTION 'No tienes permiso para cambiar el estado del perfil' USING ERRCODE = '42501';
    END IF;
  END IF;
  NEW.updated_at=now();
  RETURN NEW;
END;
$$;

-- Administrators already have read/update/delete access to ybh-files.
-- Add the missing administrator upload permission.
DROP POLICY IF EXISTS ybh_files_admin_insert ON storage.objects;
CREATE POLICY ybh_files_admin_insert ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id='ybh-files' AND public.ybh_is_admin());
