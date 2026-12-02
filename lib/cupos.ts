"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase-client"

// Cupos máximos por taller (id de la tabla talleres → cantidad máxima de inscriptos).
// El límite real lo hace cumplir la base (trigger trg_cupo_nino_interior); esto es para mostrarlo en la web.
export const CUPOS_MAXIMOS: Record<string, number> = {
  // Sanando mi Niño Interior — Río Gallegos 16/01/2027
  "78245f0f-7337-4cf6-8664-2a4be7743188": 60,
}

export function esErrorCupoCompleto(mensaje?: string | null) {
  return !!mensaje && mensaje.toUpperCase().includes("CUPO COMPLETO")
}

// Devuelve true cuando el taller llegó a su cupo, false si aún hay lugar, null mientras carga o si no tiene cupo
export function useCupoCompleto(tallerId?: string | null, refrescarMs = 0): boolean | null {
  const cupo = tallerId ? CUPOS_MAXIMOS[tallerId] : undefined
  const [completo, setCompleto] = useState<boolean | null>(null)

  useEffect(() => {
    if (!tallerId || !cupo) { setCompleto(null); return }
    let activo = true
    const cargar = () => {
      supabase
        .rpc("contar_inscriptos_taller", { p_taller_id: tallerId })
        .then(({ data, error }) => {
          if (activo && !error && typeof data === "number") setCompleto(data >= cupo)
        })
    }
    cargar()
    if (!refrescarMs) return () => { activo = false }
    const intervalo = setInterval(() => {
      if (document.visibilityState === "visible") cargar()
    }, refrescarMs)
    return () => { activo = false; clearInterval(intervalo) }
  }, [tallerId, cupo, refrescarMs])

  return completo
}
