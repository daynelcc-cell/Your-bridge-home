-- YOUR BRIDGE HOME: proteger la lectura de solicitudes del panel administrativo.
-- Antes de ejecutar: sustituye TU_CORREO_ADMINISTRADOR por el correo exacto
-- de la cuenta que utilizarás con Supabase Auth.
-- Esta migración no borra filas ni elimina políticas existentes.
begin;
alter table public.solicitudes enable row level security;
drop policy if exists "ybh_admin_read_solicitudes" on public.solicitudes;
drop policy if exists "ybh_restrict_solicitudes_read" on public.solicitudes;
-- Política permisiva para el administrador y una restrictiva que neutraliza
-- cualquier política SELECT pública/permisiva anterior.
create policy "ybh_admin_read_solicitudes"
on public.solicitudes
for select
to authenticated
using (lower(coalesce(auth.jwt() ->> 'email','')) = lower('TU_CORREO_ADMINISTRADOR'));
create policy "ybh_restrict_solicitudes_read"
on public.solicitudes
as restrictive
for select
to public
using (
  auth.role() = 'authenticated'
  and lower(coalesce(auth.jwt() ->> 'email','')) = lower('TU_CORREO_ADMINISTRADOR')
);
-- Permite que el formulario público siga creando solicitudes, pero no leerlas.
drop policy if exists "ybh_public_insert_solicitudes" on public.solicitudes;
create policy "ybh_public_insert_solicitudes"
on public.solicitudes
for insert
to anon, authenticated
with check (true);
commit;
