create function privado.crear_detalles_ruta()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.rutas (ficha_id) values (new.id);
  insert into public.ruta_municipios (ruta_id, municipio_id)
  values (new.id, new.municipio_responsable_id);
  return new;
end;
$$;

revoke all on function privado.crear_detalles_ruta() from public, anon, authenticated;

create trigger ficha_crear_detalles_ruta
after insert on public.fichas
for each row when (new.tipo = 'ruta')
execute function privado.crear_detalles_ruta();
