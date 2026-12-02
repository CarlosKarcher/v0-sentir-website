-- Contador público de inscriptos por taller (solo devuelve la cantidad, sin datos personales)
-- Ejecutado el 2026-12-02 via Supabase MCP
create or replace function public.contar_inscriptos_taller(p_taller_id uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::int from inscripciones
  where taller_id = p_taller_id
    and estado <> 'cancelado'
    and coalesce(abandono, false) = false;
$$;
revoke all on function public.contar_inscriptos_taller(uuid) from public;
grant execute on function public.contar_inscriptos_taller(uuid) to anon, authenticated;
