"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase-client"
import { useUser } from "@/lib/user-context"

// Cartel titilante en el inicio: "Ya estás inscripta/o en el Taller: …" según el email con el que ingresó.

interface MiInscripcion {
  nombre: string
  taller_nombre: string
  sede: string | null
  fecha_inicio: string | null
}

// Nombres femeninos que no terminan en "a"
const FEMENINOS = new Set([
  "abigail", "ailen", "ailén", "anabel", "araceli", "aracelli", "ayelen", "ayelén", "abril", "beatriz", "belen", "belén",
  "carmen", "consuelo", "dafne", "daphne", "dolores", "edith", "elizabeth", "emilse", "estefani", "estefany", "ester",
  "esther", "evelyn", "flor", "gladys", "ibeth", "ines", "inés", "ingrid", "iris", "isabel", "itati", "itatí", "jazmin",
  "jazmín", "jennifer", "jocelyn", "judith", "karen", "liz", "lizbeth", "lourdes", "luz", "mabel", "maribel", "marilyn",
  "marisol", "melani", "melanie", "mercedes", "milagros", "miriam", "myriam", "nahir", "nicole", "nieves", "noemi",
  "noemí", "pilar", "raquel", "rocio", "rocío", "rosario", "ruth", "sol", "soledad", "stephanie", "yasmin", "zoe",
  "nelly", "naivi", "mia", "mía",
])
// Nombres masculinos que terminan en "a"
const MASCULINOS_EN_A = new Set(["luca", "bautista", "joshua", "elia", "nikita", "garcia", "josua"])

function esMujer(nombre: string): boolean | null {
  const n = (nombre || "").trim().split(/\s+/)[0]?.toLowerCase()
  if (!n) return null
  if (FEMENINOS.has(n)) return true
  if (MASCULINOS_EN_A.has(n)) return false
  if (n.endsWith("a")) return true
  return false
}

const fechaLarga = (f: string | null) => {
  if (!f) return ""
  const [y, m, d] = f.slice(0, 10).split("-").map(Number)
  return new Date(y, m - 1, d).toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" })
}

export function MisInscripcionesCartel() {
  const { email, nombre: nombreUsuario } = useUser()
  const [items, setItems] = useState<MiInscripcion[]>([])

  useEffect(() => {
    if (!email) { setItems([]); return }
    supabase.rpc("mis_inscripciones", { p_email: email }).then(({ data }) => {
      setItems(Array.isArray(data) ? (data as MiInscripcion[]) : [])
    })
  }, [email])

  if (!email || items.length === 0) return null

  const primerNombre = (items[0]?.nombre || nombreUsuario || "").trim().split(/\s+/)[0] || ""
  const nombreLindo = primerNombre ? primerNombre.charAt(0).toUpperCase() + primerNombre.slice(1).toLowerCase() : ""
  const mujer = esMujer(primerNombre)
  const inscripto = mujer === null ? "inscripta/o" : mujer ? "inscripta" : "inscripto"

  return (
    <div className="mt-4 text-center">
      <div className="titilar">
      <p className="text-lg sm:text-xl md:text-2xl font-black text-green-700 dark:text-green-400">
        {nombreLindo ? `${nombreLindo}, ya` : "Ya"} estás {inscripto} en {items.length > 1 ? "los Talleres:" : "el Taller:"}
      </p>
      {items.map((it, i) => (
        <p key={i} className="text-base sm:text-lg md:text-xl font-bold text-blue-900 dark:text-blue-300">
          {it.taller_nombre}{it.sede ? ` — ${it.sede}` : ""}{it.fecha_inicio ? ` — ${fechaLarga(it.fecha_inicio)}` : ""}
        </p>
      ))}
      </div>
      <p className="mt-2 text-xl sm:text-2xl md:text-3xl font-black text-yellow-600">¡Te Esperamos...!</p>
    </div>
  )
}
