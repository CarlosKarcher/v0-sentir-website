-- Formaciones: precio de contado (columna precio) + precio en cuotas (cantidad x valor de cuota)
ALTER TABLE public.talleres
  ADD COLUMN IF NOT EXISTS cuotas_cantidad integer,
  ADD COLUMN IF NOT EXISTS cuota_valor numeric;

CREATE OR REPLACE FUNCTION public.actualizar_cuotas_taller(
  p_admin_caracteristica text,
  p_admin_numero text,
  p_taller_id uuid,
  p_cuotas_cantidad integer,
  p_cuota_valor numeric
) RETURNS json
LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.miembros
    WHERE celular_caracteristica = p_admin_caracteristica
      AND celular_numero = p_admin_numero
      AND es_admin = true
  ) THEN
    RETURN json_build_object('error', 'No autorizado');
  END IF;

  UPDATE public.talleres
  SET cuotas_cantidad = p_cuotas_cantidad,
      cuota_valor = p_cuota_valor
  WHERE id = p_taller_id;

  RETURN json_build_object('ok', true);
END;
$$;

-- insertar_taller_admin ahora devuelve el id creado (para guardar las cuotas de una formación nueva)
CREATE OR REPLACE FUNCTION public.insertar_taller_admin(
  p_admin_caracteristica text, p_admin_numero text, p_slug text, p_nombre text, p_sede text,
  p_precio numeric, p_descuento_tipo text, p_descuento_valor numeric, p_descuento_hasta date, p_fecha_inicio date
) RETURNS json
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_id uuid;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.miembros
    WHERE celular_caracteristica = p_admin_caracteristica
      AND celular_numero = p_admin_numero
      AND es_admin = true
  ) THEN
    RETURN json_build_object('error', 'No autorizado');
  END IF;
  INSERT INTO public.talleres (slug, nombre, sede, precio, descuento_tipo, descuento_valor, descuento_hasta, fecha_inicio, activo)
  VALUES (p_slug, p_nombre, p_sede, coalesce(p_precio, 0), nullif(p_descuento_tipo, ''), p_descuento_valor, p_descuento_hasta, p_fecha_inicio, true)
  RETURNING id INTO v_id;
  RETURN json_build_object('ok', true, 'id', v_id);
END;
$$;
