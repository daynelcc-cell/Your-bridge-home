-- YOUR BRIDGE HOME · Operaciones manuales v1.
-- Additive only: preserves existing rows, tables, policies and service workflow.
begin;

alter table public.solicitudes
  add column if not exists payment_status text not null default 'pending',
  add column if not exists payment_verified_at timestamptz,
  add column if not exists payment_verified_by uuid references auth.users(id) on delete set null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'solicitudes_payment_status_check'
      and conrelid = 'public.solicitudes'::regclass
  ) then
    alter table public.solicitudes
      add constraint solicitudes_payment_status_check
      check (payment_status in ('pending','reported','verified','rejected')) not valid;
  end if;
end $$;
alter table public.solicitudes validate constraint solicitudes_payment_status_check;

create or replace function public.ybh_create_request(
  p_tracking_id text,
  p_nombre text,
  p_telefono text,
  p_tipo_servicio text,
  p_destino text,
  p_detalles text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_id integer;
  v_tracking text := upper(btrim(coalesce(p_tracking_id,'')));
  v_name text := btrim(coalesce(p_nombre,''));
  v_phone text := btrim(coalesce(p_telefono,''));
  v_service text := btrim(coalesce(p_tipo_servicio,''));
  v_destination text := btrim(coalesce(p_destino,''));
  v_details text := btrim(coalesce(p_detalles,''));
begin
  if v_tracking !~ '^YBH-[0-9]{10}$' then
    raise exception 'Código de seguimiento no válido';
  end if;
  if char_length(v_name) < 2 or char_length(v_name) > 100 then
    raise exception 'Nombre no válido';
  end if;
  if char_length(v_phone) < 5 or char_length(v_phone) > 40 then
    raise exception 'Teléfono no válido';
  end if;
  if v_service = '' or char_length(v_service) > 100 then
    raise exception 'Tipo de servicio no válido';
  end if;
  if char_length(v_destination) > 120 or char_length(v_details) > 2000 then
    raise exception 'Los detalles superan el límite permitido';
  end if;

  insert into public.solicitudes
    (tracking, tracking_id, nombre, nombre_cliente, telefono, tipo_servicio,
     destino, detalles, estado, fecha_inicio, created_at, updated_at, payment_status)
  values
    (v_tracking, v_tracking, v_name, v_name, v_phone, v_service,
     nullif(v_destination,''), nullif(v_details,''), 'pendiente', now(), now(), now(), 'pending')
  returning id into v_id;

  return jsonb_build_object('id',v_id,'tracking_id',v_tracking);
end;
$function$;

revoke all on function public.ybh_create_request(text,text,text,text,text,text) from public;
grant execute on function public.ybh_create_request(text,text,text,text,text,text) to anon, authenticated;

create or replace function public.ybh_attach_request_pdf(
  p_request_id integer,
  p_tracking_id text,
  p_pdf_path text
) returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_updated integer;
begin
  if p_request_id is null
     or upper(btrim(coalesce(p_tracking_id,''))) !~ '^YBH-[0-9]{10}$'
     or coalesce(p_pdf_path,'') !~ ('^solicitud_' || p_request_id::text || '_[0-9]+\.pdf$') then
    raise exception 'Datos del documento no válidos';
  end if;
  update public.solicitudes
     set pdf_url = p_pdf_path, updated_at = now()
   where id = p_request_id
     and tracking_id = upper(btrim(p_tracking_id));
  get diagnostics v_updated = row_count;
  if v_updated = 0 then raise exception 'Solicitud no encontrada'; end if;
  return true;
end;
$function$;

revoke all on function public.ybh_attach_request_pdf(integer,text,text) from public;
grant execute on function public.ybh_attach_request_pdf(integer,text,text) to anon, authenticated;

create or replace function public.ybh_get_request_tracking(p_tracking_id text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $function$
declare
  v_result jsonb;
begin
  if upper(btrim(coalesce(p_tracking_id,''))) !~ '^YBH-[0-9]{6,10}$' then
    return null;
  end if;
  select jsonb_build_object(
    'tracking_id', s.tracking_id,
    'tipo_servicio', coalesce(s.tipo_servicio,'Servicio'),
    'estado', coalesce(s.estado,'pendiente'),
    'payment_status', coalesce(s.payment_status,'pending'),
    'pdf_received', (s.pdf_url is not null and s.pdf_url <> '')
  )
  into v_result
  from public.solicitudes s
  where upper(coalesce(s.tracking_id,s.tracking,'')) = upper(btrim(p_tracking_id))
  limit 1;
  return v_result;
end;
$function$;

revoke all on function public.ybh_get_request_tracking(text) from public;
grant execute on function public.ybh_get_request_tracking(text) to anon, authenticated;

create or replace function private.ybh_notify_admin_new_solicitud()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  insert into public.ybh_notifications(user_id,kind,title,body,link)
  select a.user_id,
         'solicitud',
         'Nueva solicitud recibida',
         'Código ' || coalesce(new.tracking_id,new.tracking,'YBH') ||
           ' · ' || coalesce(new.tipo_servicio,'Servicio'),
         './'
    from public.centro_sql_admins a
   where a.activo is true
  on conflict do nothing;
  return new;
end;
$function$;
revoke all on function private.ybh_notify_admin_new_solicitud() from public, anon, authenticated;

drop trigger if exists ybh_notify_admin_new_solicitud on public.solicitudes;
create trigger ybh_notify_admin_new_solicitud
after insert on public.solicitudes
for each row execute function private.ybh_notify_admin_new_solicitud();

commit;
