// Lectura de las cartas en voz alta con la voz del propio dispositivo (solo en "un solo dispositivo").
// No usa internet propio ni grabaciones: la voz y el acento dependen de cada equipo.

const PREFERENCIA = "esencia_voz";

export const hayVoz = () => typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

/** ¿Lee el dispositivo? Prendida hasta que la apaguen; se recuerda para la próxima. */
export function vozPrendida(): boolean {
  try {
    return hayVoz() && localStorage.getItem(PREFERENCIA) !== "no";
  } catch {
    return hayVoz();
  }
}

export function guardarVoz(prendida: boolean) {
  try {
    localStorage.setItem(PREFERENCIA, prendida ? "si" : "no");
  } catch {}
}

/** La mejor voz en español del equipo: primero argentina, después latinoamericana, después cualquiera */
function elegirVoz(): SpeechSynthesisVoice | null {
  const puntos = (v: SpeechSynthesisVoice) => {
    const l = v.lang.toLowerCase().replace("_", "-");
    if (!l.startsWith("es")) return -1;
    const acento = l.startsWith("es-ar") ? 40 : l.startsWith("es-uy") ? 35 : l.startsWith("es-es") || l === "es" ? 10 : 25;
    return acento + (/natural|google|premium|enhanced|mejorada/i.test(v.name) ? 8 : 0);
  };
  const mejor = [...speechSynthesis.getVoices()].sort((a, b) => puntos(b) - puntos(a))[0];
  return mejor && puntos(mejor) > 0 ? mejor : null;
}

// se guardan mientras suenan: algunos navegadores cortan la lectura si nadie las retiene
let sonando: SpeechSynthesisUtterance[] = [];

export function callar() {
  if (!hayVoz()) return;
  sonando = [];
  speechSynthesis.cancel();
}

export function leer(texto: string) {
  if (!hayVoz()) return;
  callar();
  const voz = elegirVoz();
  // frase por frase: suena más pausado y evita que Chrome corte los textos largos
  const frases = texto.match(/[^.!?…]+[.!?…]*/g)?.map((f) => f.trim()).filter(Boolean) ?? [];
  sonando = frases.map((f) => {
    const u = new SpeechSynthesisUtterance(f);
    u.lang = voz?.lang.replace("_", "-") ?? "es-AR";
    if (voz) u.voice = voz;
    u.rate = 0.92;
    return u;
  });
  sonando.forEach((u) => speechSynthesis.speak(u));
}

/** iPhone y iPad solo dejan hablar después de un toque: el primero habilita la voz (sin que suene nada) */
export function habilitarVoz() {
  if (!hayVoz()) return;
  speechSynthesis.getVoices(); // en algunos navegadores la lista de voces recién se carga al pedirla
  const u = new SpeechSynthesisUtterance(" ");
  u.volume = 0;
  speechSynthesis.speak(u);
}
