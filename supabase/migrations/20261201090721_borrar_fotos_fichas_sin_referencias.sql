create function privado.foto_ficha_sin_referencias(ruta text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.municipios m
    where m.id::text = split_part(ruta, '/', 1) and privado.gestiona(m.id)
  ) and not exists (
    select 1
    from public.fichas f
    cross join lateral unnest(f.fotos || array[f.cartel_url]) as foto(url)
    where right(split_part(split_part(foto.url, '?', 1), '#', 1), length('/fotos-fichas/' || ruta)) = '/fotos-fichas/' || ruta
  );
$$;

revoke all on function privado.foto_ficha_sin_referencias(text) from public, anon;
grant execute on function privado.foto_ficha_sin_referencias(text) to authenticated;

alter policy fichas_fotos_leer_propias on storage.objects using (
  bucket_id = 'fotos-fichas' and (
    owner_id = (select auth.uid())::text or privado.foto_ficha_sin_referencias(name)
  )
);

alter policy fichas_fotos_borrar_propias on storage.objects using (
  bucket_id = 'fotos-fichas' and privado.foto_ficha_sin_referencias(name)
);
