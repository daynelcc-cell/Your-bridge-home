-- Make YBH customer documents private while preserving public PDF submission.
-- Customers may upload only the constrained solicitud_*.pdf objects.
-- Only active YBH administrators may read, list, update, or delete documents.

drop policy if exists "actualizar 1ljx2yn_1" on storage.objects;
drop policy if exists "seleccionar 1ljx2yn_0" on storage.objects;
drop policy if exists "ybh_documentos_public_read" on storage.objects;

create policy "ybh_documentos_admin_read"
on storage.objects
for select
to authenticated
using (bucket_id = 'documentos' and public.ybh_is_admin());

update storage.buckets
set public = false
where id = 'documentos';
