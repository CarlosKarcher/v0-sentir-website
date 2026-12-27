// Modalidad "En un solo dispositivo": todos en el mismo lugar, con un único equipo en el medio
// que maneja una sola persona. Usa las mismas reglas (juego.ts), siempre con guía,
// pero sin cámaras, sin link y sin conexión con otros dispositivos.

import { MAX_JUGADORES_LOCAL } from "./cartas";
import { aplicar, estadoInicial, quitarJugador, sumarJugador, type Estado } from "./juego";
import { guardarPartida, leerPartida } from "./local";
import { useSala } from "./red";

/** Arma la mesa (o sigue la partida guardada, por si se recargó la página). Devuelve cómo cerrarla. */
export function abrirMesaLocal(codigo: string, nombre: string): () => void {
  const nuevoId = () => `p-${crypto.getRandomValues(new Uint32Array(1))[0].toString(36)}`;
  let estado: Estado = leerPartida(codigo) ?? estadoInicial("facilitador", { id: nuevoId(), nombre, anfitrion: true });

  // quien maneja el dispositivo actúa siempre como guía
  const guia = () => estado.jugadores.find((j) => j.anfitrion)!.id;
  const mostrar = (n: Estado) => {
    estado = n;
    guardarPartida(codigo, estado);
    useSala.setState({ estado, miId: guia() });
  };

  useSala.setState({
    local: null,
    remotos: {},
    conexion: "conectado",
    detalle: undefined,
    enviar: (ac) => {
      // con una carta en la mesa, sacar la siguiente (o cambiar de etapa) pasa sola a la persona de la derecha
      const hayCarta = estado.cartaId !== null || estado.cierre !== null;
      const avanza = hayCarta && (ac.a === "sacar" || ac.a === "etapa" || ac.a === "cierre");
      let n = aplicar(avanza ? aplicar(estado, guia(), { a: "listo" }) : estado, guia(), ac);
      if (n === estado) return;
      if (avanza && ac.a === "sacar") {
        // "Volver atrás" deshace las dos cosas juntas: vuelve a la carta y a la persona de antes
        const { anterior: _, ...foto } = estado;
        n = { ...n, anterior: foto };
      }
      mostrar(n);
    },
    empezarCon: (id) => {
      // la ronda arranca en la persona sorteada: se gira la lista, así cada uno conserva sus vecinos
      const i = Math.max(0, estado.jugadores.findIndex((j) => j.id === id));
      const jugadores = [...estado.jugadores.slice(i), ...estado.jugadores.slice(0, i)];
      mostrar(aplicar({ ...estado, jugadores }, guia(), { a: "empezar" }));
    },
    sumar: (n) => {
      const e = sumarJugador(estado, { id: nuevoId(), nombre: n, anfitrion: false }, MAX_JUGADORES_LOCAL);
      if (e) mostrar(e);
    },
    renombrar: (id, n) => mostrar({ ...estado, jugadores: estado.jugadores.map((j) => (j.id === id ? { ...j, nombre: n } : j)) }),
    quitar: (id) => {
      if (estado.jugadores.length < 2) return; // siempre queda al menos una persona
      const e = quitarJugador(estado, id);
      // si se saca a quien figuraba como guía, el lugar lo toma la primera persona de la lista
      const hayGuia = e.jugadores.some((j) => j.anfitrion);
      mostrar(hayGuia ? e : { ...e, jugadores: e.jugadores.map((j, i) => ({ ...j, anfitrion: i === 0 })) });
    },
  });
  mostrar(estado);

  return () =>
    useSala.setState({ estado: null, miId: null, conexion: "conectando", enviar: () => {}, sumar: () => {}, renombrar: () => {}, quitar: () => {}, empezarCon: () => {} });
}
