"use client"

import { useEffect, useState } from "react"
import { X, RefreshCw } from "lucide-react"
import { supabase } from "@/lib/supabase-client"

// Vista de SOLO LECTURA de los inscriptos de una formación (ej: Carla Duarte → Mujer Medicina).
// No tiene ninguna acción de edición: la base sólo devuelve datos vía listar_inscripciones_formacion.

interface InscFormacion {
  id: string
  nombre: string
  apellido: string
  email: string
  telefono: string
  dni: string | null
  ciudad: string | null
  metodo_pago: string | null
  estado: string
  monto_pagado: number | null
  precio_inscripto: number | null
  creado_en: string
  abandono: boolean
  taller_nombre: string
  taller_moneda: string | null
  cuotas_cantidad: number | null
  cuota_valor: number | null
}

const FORMA_PAGO: Record<string, string> = {
  formacion_contado: "Contado",
  formacion_cuotas: "En cuotas",
}

const ESTADO_COLOR: Record<string, string> = {
  pendiente: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-200",
  confirmado: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200",
  cancelado: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200",
}

const pesos = (n: number) => `$${n.toLocaleString("es-AR")}`

export function FormacionVisor({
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
  const [datos, setDatos] = useState<InscFormacion[]>([])
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const cargar = async () => {
    setCargando(true)
    setError(null)
    const { data, error: err } = await supabase.rpc("listar_inscripciones_formacion", {
      p_caracteristica: caracteristica,
      p_numero: numero,
    })
    if (err || (data && !Array.isArray(data))) {
      setError(err?.message || data?.error || "No se pudieron cargar los inscriptos")
      setDatos([])
    } else {
      setDatos((data ?? []) as InscFormacion[])
    }
    setCargando(false)
  }

  useEffect(() => {
    if (isOpen) cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  if (!isOpen) return null

  const activos = datos.filter(d => d.estado !== "cancelado" && !d.abandono)
  const totalARecaudar = activos.reduce((acc, d) => acc + Number(d.precio_inscripto ?? 0), 0)
  const totalRecaudado = datos.reduce((acc, d) => acc + Number(d.monto_pagado ?? 0), 0)
  const titulo = datos[0]?.taller_nombre || "Formación"

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-background rounded-xl shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <div>
            <h2 className="text-xl font-bold">Inscriptos — {titulo}</h2>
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

        <div className="px-5 py-3 flex flex-wrap gap-3 border-b">
          <span className="text-sm font-semibold bg-muted rounded-full px-3 py-1">{datos.length} inscripciones</span>
          <span className="text-sm font-semibold text-green-700 dark:text-green-300 bg-green-100 dark:bg-green-900/40 rounded-full px-3 py-1">{activos.length} activos</span>
          <span className="text-sm bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg px-3 py-1">
            Total a Rec: <strong>{pesos(totalARecaudar)} ARS</strong>
          </span>
          <span className="text-sm bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg px-3 py-1">
            Total recaudado: <strong>{pesos(totalRecaudado)} ARS</strong>
          </span>
        </div>

        <div className="overflow-auto flex-1">
          {error ? (
            <p className="text-center text-red-600 py-10">{error}</p>
          ) : cargando && datos.length === 0 ? (
            <p className="text-center text-muted-foreground py-10">Cargando...</p>
          ) : datos.length === 0 ? (
            <p className="text-center text-muted-foreground py-10">Todavía no hay inscriptos.</p>
          ) : (
            <table className="w-full text-sm border-collapse min-w-[900px]">
              <thead className="sticky top-0 bg-background">
                <tr className="border-b-2 border-border">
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
                  <th className="text-left px-3 py-2 font-semibold">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {datos.map((d, i) => {
                  const precio = Number(d.precio_inscripto ?? 0)
                  const pagado = Number(d.monto_pagado ?? 0)
                  const saldo = Math.max(0, precio - pagado)
                  const enCuotas = d.metodo_pago === "formacion_cuotas" && d.cuotas_cantidad && d.cuota_valor
                  return (
                    <tr key={d.id} className={`border-b border-border/50 ${i % 2 ? "bg-muted/10" : ""} ${d.abandono ? "opacity-50" : ""}`}>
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
