"use client"

import { useEffect, useMemo, useState } from "react"
import { X, RefreshCw } from "lucide-react"
import { supabase } from "@/lib/supabase-client"

// Vista de SOLO LECTURA de inscriptos para responsables de sede (y formación asignada).
// No tiene acciones de edición: la base sólo devuelve datos vía listar_inscripciones_visor.

interface InscVisor {
  id: string
  nombre: string
  apellido: string
  email: string
  telefono: string
  dni: string | null
  metodo_pago: string | null
  estado: string
  monto_pagado: number | null
  precio_inscripto: number | null
  creado_en: string
  abandono: boolean
  taller_id: string
  taller_nombre: string
  taller_slug: string
  taller_sede: string | null
  taller_fecha_inicio: string | null
  taller_precio: number | null
  cuotas_cantidad: number | null
  cuota_valor: number | null
}

interface TallerSede {
  id: string
  nombre: string
  slug: string
  sede: string | null
  fecha_inicio: string | null
}

const FORMA_PAGO: Record<string, string> = {
  transferencia_total: "Pago total",
  transferencia: "Transferencia",
  tarjeta_credito: "Tarjeta de Crédito",
  sena: "Seña",
  sena_2_cuotas: "Seña 2 cuotas",
  sena_3_cuotas: "Seña 3 cuotas",
  formacion_contado: "Contado",
  formacion_cuotas: "En cuotas",
}

const ESTADO_COLOR: Record<string, string> = {
  pendiente: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-200",
  confirmado: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200",
  cancelado: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200",
  realizado: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200",
}

const pesos = (n: number) => `$${n.toLocaleString("es-AR")}`
// Porcentaje de la página (igual que en el panel admin): 7% Mujer Medicina, 9% el resto
const porcentajePage = (slug?: string | null) => slug === "formacion-mujer-medicina" ? 0.07 : 0.09
const fechaCorta = (f: string | null) => {
  if (!f) return ""
  const [y, m, d] = f.slice(0, 10).split("-")
  return `${d}/${m}/${y}`
}

export function InscripcionesVisor({
  isOpen,
  onClose,
  caracteristica,
  numero,
}: {
  isOpen: boolean
  onClose: () => void
  caracteristica: string
  numero: string
}) {
  const [datos, setDatos] = useState<InscVisor[]>([])
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tallerSel, setTallerSel] = useState<string>("proximos")
  const [talleresSede, setTalleresSede] = useState<TallerSede[]>([])

  const cargar = async () => {
    setCargando(true)
    setError(null)
    const { data, error: err } = await supabase.rpc("listar_inscripciones_visor", {
      p_caracteristica: caracteristica,
      p_numero: numero,
    })
    // Formato nuevo: { talleres, inscripciones }. Formato viejo: array de inscripciones.
    if (err || data?.error) {
      setError(err?.message || data?.error || "No se pudieron cargar los inscriptos")
      setDatos([])
      setTalleresSede([])
    } else if (Array.isArray(data)) {
      setDatos(data as InscVisor[])
      setTalleresSede([])
    } else {
      setDatos((data?.inscripciones ?? []) as InscVisor[])
      setTalleresSede((data?.talleres ?? []) as TallerSede[])
    }
    setCargando(false)
  }

  useEffect(() => {
    if (isOpen) cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  const hoy = new Date().toISOString().slice(0, 10)

  // Lista de talleres disponibles (para el selector): los de la sede aunque no tengan inscriptos + los que tengan
  const talleres = useMemo(() => {
    const m = new Map<string, { id: string; label: string; fecha: string }>()
    talleresSede.forEach(t => {
      const fecha = (t.fecha_inicio ?? "").slice(0, 10)
      m.set(t.id, {
        id: t.id,
        label: `${t.nombre}${t.sede ? ` — ${t.sede}` : ""}${fecha ? ` — ${fechaCorta(fecha)}` : ""}`,
        fecha,
      })
    })
    datos.forEach(d => {
      if (!m.has(d.taller_id)) {
        const fecha = (d.taller_fecha_inicio ?? "").slice(0, 10)
        m.set(d.taller_id, {
          id: d.taller_id,
          label: `${d.taller_nombre}${d.taller_sede ? ` — ${d.taller_sede}` : ""}${fecha ? ` — ${fechaCorta(fecha)}` : ""}`,
          fecha,
        })
      }
    })
    return Array.from(m.values()).sort((a, b) => a.fecha.localeCompare(b.fecha))
  }, [datos, talleresSede])

  const filtrados = datos.filter(d => {
    if (tallerSel === "todos") return true
    if (tallerSel === "proximos") return !d.taller_fecha_inicio || d.taller_fecha_inicio.slice(0, 10) >= hoy
    return d.taller_id === tallerSel
  })

  if (!isOpen) return null

  const activos = filtrados.filter(d => d.estado !== "cancelado" && !d.abandono)
  // Totales: sólo para formaciones (en talleres no se muestran)
  // y sólo cuando en el selector está elegida la formación puntual (no en "Todos" ni "Próximos")
  const esSeleccionUnica = tallerSel !== "todos" && tallerSel !== "proximos"
  const formacion = esSeleccionUnica ? filtrados.filter(d => d.taller_slug?.startsWith("formacion-")) : []
  const totalARecaudar = formacion.filter(d => d.estado !== "cancelado" && !d.abandono).reduce((acc, d) => acc + Number(d.precio_inscripto ?? d.taller_precio ?? 0), 0)
  const totalRecaudado = formacion.reduce((acc, d) => acc + Number(d.monto_pagado ?? 0), 0)
  const totalPage = Math.round(formacion.reduce((acc, d) => acc + Number(d.monto_pagado ?? 0) * porcentajePage(d.taller_slug), 0))
  const pctPage = formacion.length ? Math.round(porcentajePage(formacion[0].taller_slug) * 100) : 0

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-background rounded-xl shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <div>
            <h2 className="text-xl font-bold">Inscripciones</h2>
            <p className="text-xs text-muted-foreground">Vista de solo lectura</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={cargar} title="Actualizar" className="p-2 rounded-full hover:bg-muted transition-colors">
              <RefreshCw className={`h-5 w-5 ${cargando ? "animate-spin" : ""}`} />
            </button>
            <button onClick={onClose} title="Cerrar" className="p-2 rounded-full hover:bg-muted transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="px-5 py-3 flex flex-wrap items-center gap-3 border-b">
          <select
            value={tallerSel}
            onChange={e => setTallerSel(e.target.value)}
            className="border border-border rounded-md px-3 py-1.5 text-sm bg-background max-w-full"
          >
            <option value="proximos">Talleres próximos</option>
            <option value="todos">Todos los talleres</option>
            {talleres.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
          <span className="text-sm font-semibold bg-muted rounded-full px-3 py-1">{filtrados.length} inscripciones</span>
          <span className="text-sm font-semibold text-green-700 dark:text-green-300 bg-green-100 dark:bg-green-900/40 rounded-full px-3 py-1">{activos.length} activos</span>
          {formacion.length > 0 && (
            <>
              <span className="text-sm font-semibold text-muted-foreground">{formacion[0].taller_nombre}:</span>
              <span className="text-sm bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg px-3 py-1">
                Total a Rec: <strong>{pesos(totalARecaudar)}</strong>
              </span>
              <span className="text-sm bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg px-3 py-1">
                Total recaudado: <strong>{pesos(totalRecaudado)}</strong>
              </span>
              <span className="text-sm bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800 rounded-lg px-3 py-1 text-orange-700 dark:text-orange-300">
                A pagar a la página ({pctPage}%): <strong>{pesos(totalPage)}</strong>
              </span>
            </>
          )}
        </div>

        <div className="overflow-auto flex-1">
          {error ? (
            <p className="text-center text-red-600 py-10">{error}</p>
          ) : cargando && datos.length === 0 ? (
            <p className="text-center text-muted-foreground py-10">Cargando...</p>
          ) : filtrados.length === 0 ? (
            <p className="text-center text-muted-foreground py-10">No hay inscriptos para mostrar.</p>
          ) : (
            <table className="w-full text-sm border-collapse min-w-[1000px]">
              <thead className="sticky top-0 bg-background">
                <tr className="border-b-2 border-border">
                  <th className="text-left px-3 py-2 font-semibold">Taller</th>
                  <th className="text-left px-3 py-2 font-semibold">Nombre</th>
                  <th className="text-left px-3 py-2 font-semibold">Apellido</th>
                  <th className="text-left px-3 py-2 font-semibold">Teléfono</th>
                  <th className="text-left px-3 py-2 font-semibold">Email</th>
                  <th className="text-left px-3 py-2 font-semibold">DNI</th>
                  <th className="text-left px-3 py-2 font-semibold">Forma de pago</th>
                  <th className="text-right px-3 py-2 font-semibold">Monto</th>
                  <th className="text-right px-3 py-2 font-semibold">Pagado</th>
                  <th className="text-right px-3 py-2 font-semibold">Saldo</th>
                  <th className="text-center px-3 py-2 font-semibold">Estado</th>
                  <th className="text-left px-3 py-2 font-semibold">Inscripción</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((d, i) => {
                  const precio = Number(d.precio_inscripto ?? d.taller_precio ?? 0)
                  const pagado = Number(d.monto_pagado ?? 0)
                  const saldo = Math.max(0, precio - pagado)
                  const enCuotas = d.metodo_pago === "formacion_cuotas" && d.cuotas_cantidad && d.cuota_valor
                  return (
                    <tr key={d.id} className={`border-b border-border/50 ${i % 2 ? "bg-muted/10" : ""} ${d.abandono ? "opacity-50" : ""}`}>
                      <td className="px-3 py-2 whitespace-nowrap text-xs">
                        <div className="font-medium">{d.taller_nombre}</div>
                        <div className="text-muted-foreground">{d.taller_sede}{d.taller_fecha_inicio ? ` — ${fechaCorta(d.taller_fecha_inicio)}` : ""}</div>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap font-medium">{d.nombre}</td>
                      <td className="px-3 py-2 whitespace-nowrap font-medium">{d.apellido}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{d.telefono}</td>
                      <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">{d.email}</td>
                      <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">{d.dni || "—"}</td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        {FORMA_PAGO[d.metodo_pago ?? ""] ?? d.metodo_pago ?? "—"}
                        {enCuotas && <span className="text-xs text-muted-foreground"> ({d.cuotas_cantidad} x {pesos(Number(d.cuota_valor))})</span>}
                      </td>
                      <td className="px-3 py-2 text-right whitespace-nowrap">{pesos(precio)}</td>
                      <td className="px-3 py-2 text-right whitespace-nowrap">{pesos(pagado)}</td>
                      <td className={`px-3 py-2 text-right whitespace-nowrap font-semibold ${saldo > 0 ? "text-red-600" : "text-green-600"}`}>{pesos(saldo)}</td>
                      <td className="px-3 py-2 text-center">
                        <span className={`text-xs font-semibold rounded-full px-2 py-0.5 ${ESTADO_COLOR[d.estado] ?? "bg-muted"}`}>
                          {d.abandono ? "abandono" : d.estado}
                        </span>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">{new Date(d.creado_en).toLocaleDateString("es-AR")}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
