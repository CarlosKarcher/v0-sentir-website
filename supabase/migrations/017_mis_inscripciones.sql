-- Para el cartel del inicio: talleres próximos en los que está inscripto el email logueado.
-- Devuelve sólo el primer nombre y los datos del taller (nada de pagos ni datos personales).
CREATE OR REPLACE FUNCTION public.mis_inscripciones(p_email text)
RETURNS json LANGUAGE sql SECURITY DEFINER AS $$
  select coalesce(json_agg(x order by x.fecha_inicio), '[]'::json)
  from (
    select distinct on (t.id)
           split_part(trim(i.nombre), ' ', 1) as nombre,
           t.nombre as taller_nombre,
           t.sede,
           t.fecha_inicio
    from public.inscripciones i
    join public.talleres t on t.id = i.taller_id
    where lower(trim(i.email)) = lower(trim(p_email))
      and coalesce(p_email, '') <> ''
      and i.estado <> 'cancelado'
      and coalesce(i.abandono, false) = false
      and t.fecha_inicio >= (now() at time zone 'America/Argentina/Buenos_Aires')::date
    order by t.id, i.creado_en
  ) x;
$$;

GRANT EXECUTE ON FUNCTION public.mis_inscripciones(text) TO anon, authenticated;
