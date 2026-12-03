-- El cupo de 60 del taller Sanando mi Niño Interior 16/01/2027 solo frena inscripciones desde la web
-- (roles anon / authenticated). El admin puede seguir cargando inscriptos directo en la base.
-- Ejecutado el 2026-12-03 via Supabase MCP
create or replace function public.bloquear_cupo_nino_interior()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.taller_id = '78245f0f-7337-4cf6-8664-2a4be7743188'
     and coalesce(auth.role(), '') in ('anon', 'authenticated') then
    perform pg_advisory_xact_lock(hashtext(new.taller_id::text));
    if public.contar_inscriptos_taller(new.taller_id) >= 60 then
      raise exception 'CUPO COMPLETO: el taller Sanando mi Niño Interior del 16/01/2027 ya tiene 60 inscriptos.'
        using errcode = 'P0001';
    end if;
  end if;
  return new;
end $$;
