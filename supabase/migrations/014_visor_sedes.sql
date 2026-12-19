-- Responsables de sede: ven (solo lectura) los inscriptos de los talleres de su sede.
-- Además visor_formacion_slug permite ver una formación (Carla → Mujer Medicina).
ALTER TABLE public.miembros ADD COLUMN IF NOT EXISTS visor_sedes text[];

UPDATE public.miembros SET visor_sedes = ARRAY['El Calafate']  WHERE numero = 119; -- Rocío Albornoz
UPDATE public.miembros SET visor_sedes = ARRAY['CABA']         WHERE numero = 73;  -- Naivi Colina
UPDATE public.miembros SET visor_sedes = ARRAY['Quequén-Neco'] WHERE numero = 88;  -- Carla Duarte

-- buscar_email_registrado: agrega 'visor_inscripciones' (true si tiene sedes o formación asignada)
CREATE OR REPLACE FUNCTION public.buscar_email_registrado(p_email text)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER AS $$
declare
  v_row record;
begin
  select nombre_apellido, nombre_gafete, numero, es_admin, celular_caracteristica, celular_numero,
         taller_autoconocimiento, taller_transformacion, taller_myl, taller_guerrero,
         taller_nino_interior, taller_constelaciones, taller_biodecodificacion, fecha_nacimiento,
         visor_formacion_slug, visor_sedes
  into v_row
  from public.miembros
  where lower(trim(email)) = lower(trim(p_email))
  limit 1;

  if found then
    return json_build_object(
      'encontrado', true,
      'origen', 'miembro',
      'nombre_apellido', v_row.nombre_apellido,
      'nombre_gafete', v_row.nombre_gafete,
      'numero', v_row.numero,
      'es_admin', v_row.es_admin,
      'celular_caracteristica', v_row.celular_caracteristica,
      'celular_numero', v_row.celular_numero,
      'fecha_nacimiento', v_row.fecha_nacimiento,
      'taller_autoconocimiento', coalesce(v_row.taller_autoconocimiento, false),
      'taller_transformacion', coalesce(v_row.taller_transformacion, false),
      'taller_myl', coalesce(v_row.taller_myl, false),
      'taller_guerrero', coalesce(v_row.taller_guerrero, false),
      'taller_nino_interior', coalesce(v_row.taller_nino_interior, false),
      'taller_constelaciones', coalesce(v_row.taller_constelaciones, false),
      'taller_biodecodificacion', coalesce(v_row.taller_biodecodificacion, false),
      'visor_inscripciones', (v_row.visor_formacion_slug is not null or coalesce(array_length(v_row.visor_sedes, 1), 0) > 0)
    );
  end if;

  select nombre_apellido, numero, celular_caracteristica, celular_numero
  into v_row
  from public.nomembros
  where lower(trim(email)) = lower(trim(p_email))
  limit 1;

  if found then
    return json_build_object(
      'encontrado', true,
      'origen', 'nomembro',
      'nombre_apellido', v_row.nombre_apellido,
      'nombre_gafete', null,
      'numero', v_row.numero,
      'es_admin', false,
      'celular_caracteristica', v_row.celular_caracteristica,
      'celular_numero', v_row.celular_numero,
      'fecha_nacimiento', null,
      'taller_autoconocimiento', false,
      'taller_transformacion', false,
      'taller_myl', false,
      'taller_guerrero', false,
      'taller_nino_interior', false,
      'taller_constelaciones', false,
      'taller_biodecodificacion', false,
      'visor_inscripciones', false
    );
  end if;

  return json_build_object('encontrado', false);
end;
$$;

-- Lista (solo lectura) los inscriptos de las sedes y/o formación asignadas a ese miembro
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
      where (v_sedes is not null and t.sede = any(v_sedes) and t.slug not like 'formacion-%')
         or (v_slug is not null and t.slug = v_slug)
    ) i
  ), '[]'::json);
end;
$$;

DROP FUNCTION IF EXISTS public.listar_inscripciones_formacion(text, text);
