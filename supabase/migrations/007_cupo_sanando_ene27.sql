-- Cupo máximo de 60 inscriptos — Sanando mi Niño Interior, Río Gallegos 16/01/2027
-- (ya aplicado en la base; este archivo documenta lo que está en producción)

-- Bloquea la inscripción 61 en adelante (con lock para evitar que dos entren a la vez)
create or replace function public.bloquear_cupo_nino_interior()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.taller_id = '78245f0f-7337-4cf6-8664-2a4be7743188' then
    perform pg_advisory_xact_lock(hashtext(new.taller_id::text));
    if public.contar_inscriptos_taller(new.taller_id) >= 60 then
      raise exception 'CUPO COMPLETO: el taller Sanando mi Niño Interior del 16/01/2027 ya tiene 60 inscriptos.'
        using errcode = 'P0001';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists trg_cupo_nino_interior on public.inscripciones;
create trigger trg_cupo_nino_interior before insert on public.inscripciones
  for each row execute function public.bloquear_cupo_nino_interior();

-- Marca el taller como inactivo al llegar a 60 (y lo reactiva si baja por una cancelación)
create or replace function public.actualizar_activo_nino_interior()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare tid uuid := '78245f0f-7337-4cf6-8664-2a4be7743188';
begin
  if (tg_op <> 'DELETE' and new.taller_id = tid) or (tg_op <> 'INSERT' and old.taller_id = tid) then
    update public.talleres set activo = (public.contar_inscriptos_taller(tid) < 60) where id = tid;
  end if;
  return null;
end $$;

drop trigger if exists trg_activo_nino_interior on public.inscripciones;
create trigger trg_activo_nino_interior after insert or delete or update on public.inscripciones
  for each row execute function public.actualizar_activo_nino_interior();
