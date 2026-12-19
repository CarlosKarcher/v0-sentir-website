-- Responsables de sede: no mostrar talleres cerrados
CREATE OR REPLACE FUNCTION public.listar_inscripciones_visor(p_caracteristica text, p_numero text)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER AS $$
declare
  v_sedes text[];
  v_slug text;
begin
  select visor_sedes, visor_formacion_slug into v_sedes, v_slug
  from public.miembros
  where celular_caracteristica = p_caracteristica
    and celular_numero = p_numero
    and (visor_formacion_slug is not null or coalesce(array_length(visor_sedes, 1), 0) > 0)
  limit 1;

  if v_sedes is null and v_slug is null then
    return json_build_object('error', 'No autorizado');
  end if;

  return coalesce((
    select json_agg(i order by i.taller_fecha_inicio, i.creado_en)
    from (
      select ins.id, ins.nombre, ins.apellido, ins.email, ins.telefono, ins.dni,
             ins.metodo_pago, ins.estado, ins.monto_pagado, ins.precio_inscripto,
             ins.creado_en, ins.abandono,
             t.id as taller_id, t.nombre as taller_nombre, t.slug as taller_slug, t.sede as taller_sede,
             t.fecha_inicio as taller_fecha_inicio, t.precio as taller_precio,
             t.cuotas_cantidad, t.cuota_valor
      from public.inscripciones ins
      join public.talleres t on t.id = ins.taller_id
      where ((v_sedes is not null and t.sede = any(v_sedes) and t.slug not like 'formacion-%')
          or (v_slug is not null and t.slug = v_slug))
        and not exists (
          select 1 from public.talleres_cerrados tc
          where tc.taller_slug = t.slug
            and coalesce(tc.sede, '') = coalesce(ins.localidad_taller, t.sede, '')
            and tc.fecha_inicio = to_char(t.fecha_inicio at time zone 'UTC', 'YYYY-MM-DD')
        )
    ) i
  ), '[]'::json);
end;
$$;
