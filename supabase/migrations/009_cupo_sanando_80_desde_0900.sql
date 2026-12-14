-- Sanando mi Niño Interior 16/01/2027: reapertura con cupo 80 desde el lunes 14/12/2026 09:00 hora Argentina.
-- Antes de esa hora el tope sigue en 60 (la web no puede inscribir). El admin carga sin límite.
-- Ejecutado el 2026-12-14 via Supabase MCP
create or replace function public.cupo_sanando(p_at timestamptz default now())
returns integer language sql immutable as $$
  select case when p_at < timestamptz '2026-12-14 09:00:00-03' then 60 else 80 end;
$$;

create or replace function public.bloquear_cupo_nino_interior()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.taller_id = '78245f0f-7337-4cf6-8664-2a4be7743188'
     and coalesce(auth.role(), '') in ('anon', 'authenticated') then
    perform pg_advisory_xact_lock(hashtext(new.taller_id::text));
    if public.contar_inscriptos_taller(new.taller_id) >= public.cupo_sanando(now()) then
      raise exception 'CUPO COMPLETO: el taller Sanando mi Niño Interior del 16/01/2027 no tiene más lugares (cupo %).', public.cupo_sanando(now())
        using errcode = 'P0001';
    end if;
  end if;
  return new;
end $$;

create or replace function public.actualizar_activo_nino_interior()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare tid uuid := '78245f0f-7337-4cf6-8664-2a4be7743188';
begin
  if (tg_op <> 'DELETE' and new.taller_id = tid) or (tg_op <> 'INSERT' and old.taller_id = tid) then
    update public.talleres set activo = (public.contar_inscriptos_taller(tid) < 80) where id = tid;
  end if;
  return null;
end $$;

update public.talleres set activo = true where id = '78245f0f-7337-4cf6-8664-2a4be7743188';
