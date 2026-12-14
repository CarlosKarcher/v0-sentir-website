-- Sanando mi Niño Interior 16/01/2027: cupo ampliado a 100 (aplicado el 14/12/2026, efecto inmediato)
create or replace function public.cupo_sanando(p_at timestamptz default now())
returns int language sql stable as $$
  select case
    when p_at < timestamptz '2026-12-14 09:00:00-03' then 60
    when p_at < timestamptz '2026-12-14 12:00:00-03' then 80
    else 100 end;
$$;
update public.talleres set activo = (public.contar_inscriptos_taller(id) < 100) where id = '78245f0f-7337-4cf6-8664-2a4be7743188';
