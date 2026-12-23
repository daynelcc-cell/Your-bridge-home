-- Harden SECURITY DEFINER functions against object shadowing.
-- Preserve their existing API permissions and public behavior.
-- Admin checks now also require the administrator record to be active.

create or replace function public.incrementar_visita()
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  update public.contador_visitas
     set total = total + 1
   where id = 1;
end;
$function$;

create or replace function public.is_ybh_admin()
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select exists (
    select 1
      from public.centro_sql_admins
     where user_id = auth.uid()
       and activo = true
  );
$function$;

create or replace function public.ybh_attach_files(p_tracking_code text, p_files jsonb)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_code text;
  v_count integer;
begin
  v_code := upper(trim(p_tracking_code));

  if v_code !~ '^YBH-[A-F0-9]{16,32}$' then
    raise exception 'Código de seguimiento inválido';
  end if;

  if p_files is null or jsonb_typeof(p_files) <> 'array' then
    raise exception 'Lista de archivos inválida';
  end if;

  v_count := jsonb_array_length(p_files);

  if v_count > 10 then
    raise exception 'Máximo 10 archivos por solicitud';
  end if;

  if exists (
    select 1
      from jsonb_array_elements(p_files) f
     where coalesce(f->>'path','') not like 'requests/' || v_code || '/%'
  ) then
    raise exception 'Ruta de archivo no autorizada';
  end if;

  update public.ybh_requests
     set attachments = p_files,
         updated_at = now()
   where tracking_code = v_code;

  if not found then
    raise exception 'Solicitud no encontrada';
  end if;

  return true;
end;
$function$;

create or replace function public.ybh_community_has_voted(p_poll_id uuid)
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select auth.uid() is not null
     and exists (
       select 1
         from public.ybh_community_votes
        where poll_id = p_poll_id
          and user_id = auth.uid()
     );
$function$;

create or replace function public.ybh_community_poll_results(p_poll_id uuid)
returns table(option_index integer, vote_count bigint)
language sql
stable
security definer
set search_path to ''
as $function$
  select v.option_index, count(*)::bigint
    from public.ybh_community_votes v
    join public.ybh_community_polls p on p.id = v.poll_id
   where v.poll_id = p_poll_id
     and (p.status = 'approved' or public.ybh_is_admin())
   group by v.option_index
   order by v.option_index;
$function$;

create or replace function public.ybh_is_admin()
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select exists (
    select 1
      from public.centro_sql_admins a
     where a.user_id = auth.uid()
       and a.activo = true
  );
$function$;

create or replace function public.ybh_request_code_exists(p_code text)
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select exists (
    select 1
      from public.ybh_requests r
     where r.tracking_code = upper(trim(p_code))
  );
$function$;

create or replace function public.ybh_track_request(p_tracking_code text)
returns table(status text, created_at timestamp with time zone, updated_at timestamp with time zone)
language sql
stable
security definer
set search_path to ''
as $function$
  select r.status, r.created_at, r.updated_at
    from public.ybh_requests r
   where r.tracking_code = upper(trim(p_tracking_code))
   limit 1;
$function$;
