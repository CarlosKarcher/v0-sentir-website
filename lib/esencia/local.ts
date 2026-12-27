// Pequeñas memorias del navegador (siempre con try/catch: pueden no estar disponibles).

import type { Estado, Modo } from "./juego";

const NOMBRE = "esencia_nombre";
const anfKey = (c: string) => `esencia_anfitrion_${c}`;

export function leerNombre(): string {
  try {
    return localStorage.getItem(NOMBRE) ?? "";
  } catch {
    return "";
  }
}

export function guardarNombre(n: string) {
  try {
    localStorage.setItem(NOMBRE, n);
  } catch {}
}

/** unDispositivo: todos juntos con un solo equipo (sin cámaras ni link) */
export type DatosAnfitrion = { nombre: string; modo: Modo; unDispositivo?: boolean };

/** La mesa se marca como propia en esta pestaña: así el anfitrión no depende de la URL. */
export function guardarAnfitrion(codigo: string, datos: DatosAnfitrion) {
  try {
    sessionStorage.setItem(anfKey(codigo), JSON.stringify(datos));
  } catch {}
}

export function leerAnfitrion(codigo: string): DatosAnfitrion | null {
  try {
    const raw = sessionStorage.getItem(anfKey(codigo));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// partida en un solo dispositivo: se guarda en esta pestaña, así sigue igual si se recarga la página
const partidaKey = (c: string) => `esencia_partida_${c}`;

export function guardarPartida(codigo: string, e: Estado) {
  try {
    sessionStorage.setItem(partidaKey(codigo), JSON.stringify(e));
  } catch {}
}

export function leerPartida(codigo: string): Estado | null {
  try {
    const raw = sessionStorage.getItem(partidaKey(codigo));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function nuevoCodigo(): string {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0/O ni 1/I
  return Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => letras[b % letras.length]).join("");
}
