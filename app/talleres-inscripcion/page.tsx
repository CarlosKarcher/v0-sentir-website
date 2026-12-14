"use client"

import { Header } from "@/components/header"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase-client"
import { cupoMaximo } from "@/lib/cupos"

const NIVEL_POR_SLUG: Record<string, string> = {
  "autoconocimiento": "1er Nivel",
  "transformacion": "2do Nivel",
  "metas-y-logros": "3er Nivel",
  "camino-del-guerrero": "",
}

const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"]

function formatFecha(fecha: string) {
  const d = new Date(fecha)
  return `${d.getUTCDate()} de ${MESES[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

type Taller = {
  id: string
  slug: string
  nombre: string
  fecha_inicio: string
  fecha_fin: string | null
  sede: string
}

export default function TalleresInscripcionPage() {
  const [talleres, setTalleres] = useState<Taller[]>([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const hoy = new Date().toISOString().split("T")[0]
    const hace48h = new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString().split("T")[0]
    supabase
      .from("talleres")
      .select("id, slug, nombre, fecha_inicio, fecha_fin, sede")
      .eq("activo", true)
      .or(`fecha_inicio.gte.${hace48h},fecha_fin.gte.${hoy}`)
      .order("fecha_inicio")
      .then(({ data }) => {
        if (Array.isArray(data)) {
          // Constelaciones grupales tiene gracia de 48hs; el resto solo aparece a partir de hoy
          const filtrados = data.filter(t => {
            if (t.slug === "constelaciones-grupales") return t.fecha_inicio >= hace48h
            // Si tiene fecha_fin explícita, el taller sigue disponible hasta ese día
            if (t.fecha_fin) return t.fecha_fin >= hoy
            return t.fecha_inicio >= hoy
          })
          // Talleres con cupo: se ocultan si ya llegaron al máximo (ej. Sanando 16/01/2027)
          Promise.all(filtrados.map(async t => {
            const cupo = cupoMaximo(t.id)
            if (!cupo) return t
            const { data: n, error } = await supabase.rpc("contar_inscriptos_taller", { p_taller_id: t.id })
            if (error || typeof n !== "number") return null
            return n >= cupo ? null : t
          })).then(lista => {
            setTalleres(lista.filter((t): t is Taller => t !== null))
            setCargando(false)
          })
          return
        }
        setCargando(false)
      })
  }, [])

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50 pt-6 pb-16 px-4">
        <div className="max-w-2xl mx-auto">

          <a href="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-6">
            <ArrowLeft className="h-4 w-4" /> Volver al inicio
          </a>

          <div className="text-center mb-8">
            <img src="/fuego-de-sentir.png" alt="" className="h-12 w-auto mx-auto mb-3" />
            <h1 className="text-3xl font-bold text-blue-900 mb-2">Inscribite a un Taller</h1>
            <p className="text-gray-500">Elegí el taller al que querés inscribirte</p>
          </div>

          <div className="flex flex-col gap-3">
            {cargando ? (
              <p className="text-center text-gray-400 py-8">Cargando...</p>
            ) : talleres.length === 0 ? (
              <p className="text-center text-gray-400 py-8">No hay talleres disponibles en este momento.</p>
            ) : (
              talleres.map((t, i) => {
                const titulo = t.slug === "camino-del-guerrero" ? t.nombre : `Taller de ${t.nombre}`
                const fecha = formatFecha(t.fecha_inicio)
                const nivel = NIVEL_POR_SLUG[t.slug] ?? ""
                const url = `/inscribirse?taller=${t.slug}&id=${t.id}&localidad=${encodeURIComponent(t.sede)}&evento=${encodeURIComponent(`${titulo} — ${t.sede} — ${fecha}`)}&back=proximos-eventos`
                return (
                  <a
                    key={i}
                    href={url}
                    className="flex items-center justify-between bg-white rounded-xl px-5 py-4 shadow-sm border border-gray-100 hover:border-green-400 hover:shadow-md transition-all group"
                  >
                    <div>
                      <p className="font-semibold text-gray-800 group-hover:text-green-700">{titulo}</p>
                      <p className="text-sm text-gray-500 mt-0.5">📍 {t.sede}{nivel ? ` · ${nivel}` : ""}</p>
                      <p className="text-sm text-gray-400 mt-0.5">📅 {fecha}</p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-gray-300 group-hover:text-green-600 flex-shrink-0 ml-4" />
                  </a>
                )
              })
            )}
          </div>

        </div>
      </main>
    </>
  )
}
