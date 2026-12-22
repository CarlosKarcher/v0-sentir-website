-- Seguridad: activar RLS en tablas abiertas y cerrar lectura pública de nomembros.
-- El acceso desde la web sigue por funciones SECURITY DEFINER (con chequeo de admin), que no se ven afectadas por RLS.

-- 1) Realizados: sólo vía función de admin
CREATE OR REPLACE FUNCTION public.listar_inscripciones_realizadas(p_admin_caracteristica text, p_admin_numero text)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER AS $$
begin
  if not exists (
    select 1 from public.miembros
    where celular_caracteristica = p_admin_caracteristica
      and celular_numero = p_admin_numero
      and es_admin = true
  ) then
    return json_build_object('error', 'No autorizado');
  end if;

  return coalesce((
    select json_agg(x order by x.creado_en desc)
    from (
      select r.*, t.nombre as taller_nombre, t.slug as taller_slug
      from public.inscripciones_realizadas r
      left join public.talleres t on t.id = r.taller_id
    ) x
  ), '[]'::json);
end;
$$;

ALTER TABLE public.inscripciones_realizadas ENABLE ROW LEVEL SECURITY;

-- 2) Talleres cerrados: sólo vía listar_talleres_cerrados / cerrar_taller (definer)
ALTER TABLE public.talleres_cerrados ENABLE ROW LEVEL SECURITY;

-- 3) Referidos: tablas vacías sin uso
ALTER TABLE public.referral_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_credit_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_users ENABLE ROW LEVEL SECURITY;

-- 4) Contador de visitas: se mantiene leer/sumar desde la web, pero ya no se puede borrar
ALTER TABLE public.visit_counter ENABLE ROW LEVEL SECURITY;
CREATE POLICY visit_counter_select ON public.visit_counter FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY visit_counter_insert ON public.visit_counter FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY visit_counter_update ON public.visit_counter FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

-- 5) Nomembros: quitar la regla que dejaba leer todo a cualquiera (el alta desde la web sigue funcionando)
DROP POLICY IF EXISTS "Allow insert select for all" ON public.nomembros;
