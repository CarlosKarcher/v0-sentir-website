-- Acceso de solo lectura a los inscriptos de una formación (ej: Carla Duarte → Mujer Medicina)
ALTER TABLE public.miembros ADD COLUMN IF NOT EXISTS visor_formacion_slug text;

UPDATE public.miembros SET visor_formacion_slug = 'formacion-mujer-medicina' WHERE numero = 88;

-- buscar_email_registrado: devuelve también visor_formacion_slug
CREATE OR REPLACE FUNCTION public.buscar_email_registrado(p_email text)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER AS $$
declare
  v_row record;
begin
  select nombre_apellido, nombre_gafete, numero, es_admin, celular_caracteristica, celular_numero,
         taller_autoconocimiento, taller_transformacion, taller_myl, taller_guerrero,
         taller_nino_interior, taller_constelaciones, taller_biodecodificacion, fecha_nacimiento,
         visor_formacion_slug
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
      'visor_formacion_slug', v_row.visor_formacion_slug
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
      'visor_formacion_slug', null
    );
  end if;

  return json_build_object('encontrado', false);
end;
$$;

-- Lista (solo lectura) los inscriptos de la formación habilitada para ese miembro
CREATE OR REPLACE FUNCTION public.listar_inscripciones_formacion(p_caracteristica text, p_numero text)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER AS $$
declare
  v_slug text;
begin
  select visor_formacion_slug into v_slug
  from public.miembros
  where celular_caracteristica = p_caracteristica
    and celular_numero = p_numero
    and visor_formacion_slug is not null
  limit 1;

  if v_slug is null then
    return json_build_object('error', 'No autorizado');
  end if;

  return coalesce((
    select json_agg(i order by i.creado_en desc)
    from (
      select ins.id, ins.nombre, ins.apellido, ins.email, ins.telefono, ins.dni, ins.ciudad,
             ins.metodo_pago, ins.estado, ins.monto_pagado, ins.precio_inscripto,
             ins.creado_en, ins.abandono, ins.localidad_taller,
             t.nombre as taller_nombre, t.slug as taller_slug, t.moneda as taller_moneda,
             t.cuotas_cantidad, t.cuota_valor
      from public.inscripciones ins
      join public.talleres t on t.id = ins.taller_id
      where t.slug = v_slug
    ) i
  ), '[]'::json);
end;
$$;
