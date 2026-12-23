-- Configuración privada del margen aplicado a remesas gestionadas con proveedor.
-- El porcentaje nunca se expone mediante las políticas de lectura pública.
create table if not exists public.ybh_remittance_config (
  key text primary key,
  value numeric(8,4) not null default 2.0000,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid(),
  constraint ybh_remittance_config_value_range check (value >= 0 and value <= 100)
);
alter table public.ybh_remittance_config enable row level security;
revoke all on table public.ybh_remittance_config from anon, authenticated;
grant select, insert, update on table public.ybh_remittance_config to authenticated;
drop policy if exists ybh_remittance_config_admin_only on public.ybh_remittance_config;
create policy ybh_remittance_config_admin_only
on public.ybh_remittance_config
for all
to authenticated
using (public.ybh_is_admin())
with check (public.ybh_is_admin());
