-- Sanando mi Niño Interior 16/01/2027: cupo 90 desde el 14/12/2026 12:00 hora Argentina
create or replace function public.cupo_sanando(p_at timestamptz default now())
returns int language sql stable as $$
  select case
    when p_at < timestamptz '2026-12-14 09:00:00-03' then 60
    when p_at < timestamptz '2026-12-14 12:00:00-03' then 80
    else 90 end;
$$;

create or replace function public.actualizar_activo_nino_interior()
returns trigger language plpgsql security definer set search_path = public as $$
declare tid uuid := '78245f0f-7337-4cf6-8664-2a4be7743188';
begin
  if (tg_op <> 'DELETE' and new.taller_id = tid) or (tg_op <> 'INSERT' and old.taller_id = tid) then
    update public.talleres set activo = (public.contar_inscriptos_taller(tid) < public.cupo_sanando(now())) where id = tid;
  end if;
  return null;
end $$;

update public.talleres set activo = true where id = '78245f0f-7337-4cf6-8664-2a4be7743188';
