"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase-client"

// Sanando mi Niño Interior — Río Gallegos 16/01/2027
export const SANANDO_ENE27_ID = "78245f0f-7337-4cf6-8664-2a4be7743188"
// Reapertura con cupo ampliado: lunes 14/12/2026 a las 09:00 hora Argentina (UTC-3)
export const SANANDO_REAPERTURA_MS = Date.parse("2026-12-14T09:00:00-03:00")
// Segunda ampliación desde 14/12/2026 12:00 ARG: cupo 90, luego ampliado a 100 el mismo día
export const SANANDO_AMPLIACION_90_MS = Date.parse("2026-12-14T12:00:00-03:00")

// Cupos máximos por taller. Puede depender de la hora (se evalúa en cada consulta).
// El límite real lo hace cumplir la base (trigger trg_cupo_nino_interior + función cupo_sanando()).
const CUPOS: Record<string, (ahora: number) => number> = {
  [SANANDO_ENE27_ID]: (ahora) =>
    ahora >= SANANDO_AMPLIACION_90_MS ? 100 : ahora >= SANANDO_REAPERTURA_MS ? 80 : 60,
}

export function cupoMaximo(tallerId?: string | null, ahora = Date.now()): number | undefined {
  const f = tallerId ? CUPOS[tallerId] : undefined
  return f ? f(ahora) : undefined
}

export function tieneCupo(tallerId?: string | null) {
  return !!tallerId && tallerId in CUPOS
}

export function esErrorCupoCompleto(mensaje?: string | null) {
  return !!mensaje && mensaje.toUpperCase().includes("CUPO COMPLETO")
}

// Devuelve true cuando el taller llegó a su cupo, false si aún hay lugar, null mientras carga o si no tiene cupo
export function useCupoCompleto(tallerId?: string | null, refrescarMs = 0): boolean | null {
  const conCupo = tieneCupo(tallerId)
  const [completo, setCompleto] = useState<boolean | null>(null)

  useEffect(() => {
    if (!tallerId || !conCupo) { setCompleto(null); return }
    let activo = true
    const cargar = () => {
      supabase
        .rpc("contar_inscriptos_taller", { p_taller_id: tallerId })
        .then(({ data, error }) => {
          const cupo = cupoMaximo(tallerId)
          if (activo && !error && typeof data === "number" && cupo) setCompleto(data >= cupo)
        })
    }
    cargar()
    if (!refrescarMs) return () => { activo = false }
    const intervalo = setInterval(() => {
      if (document.visibilityState === "visible") cargar()
    }, refrescarMs)
    return () => { activo = false; clearInterval(intervalo) }
  }, [tallerId, conCupo, refrescarMs])

  return completo
}
