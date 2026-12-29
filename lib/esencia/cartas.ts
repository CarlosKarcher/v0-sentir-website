// Cartas del juego: 48 por etapa (240 en total). Se juegan igual que siempre: 6 personas × 4 vueltas
// usan 24 por etapa, y el resto da más variedad al azar entre partidas.
// Desde la etapa 3 las preguntas son más profundas. Al final, las 12 cartas de cierre.

export type Tipo = "pensar" | "sentir" | "accionar";

/** Comodines: cambian quién responde la pregunta de la carta.
 *  elegir: quien saca la carta se la regala a quien elija · todos: responden todos
 *  derecha / izquierda: se la regala al jugador de al lado */
export type Comodin = "elegir" | "todos" | "derecha" | "izquierda";

export const NOMBRE_COMODIN: Record<Comodin, string> = {
  elegir: "Comodín · Regalala a quien elijas",
  todos: "Comodín · Pregunta para todos",
  derecha: "Regalo para tu derecha",
  izquierda: "Regalo para tu izquierda",
};

export interface Carta {
  id: string;
  etapa: number; // 0..4
  tipo: Tipo;
  texto: string;
  comodin?: Comodin; // cartas marcadas: 8 por nivel, dos de cada comodín (40 en total)
}

export interface Etapa {
  nombre: string;
  bajada: string;
  color: string; // luz de la etapa
}

export const ETAPAS: Etapa[] = [
  { nombre: "Conocernos", bajada: "Romper el hielo, descubrir afinidades, generar confianza.", color: "#e8b86a" },
  { nombre: "Descubrirnos", bajada: "Identidad, creencias, valores y formas de vivir.", color: "#7fb7a4" },
  { nombre: "Sentirnos", bajada: "Emociones, vínculos, heridas, miedos y necesidades.", color: "#d98a8a" },
  { nombre: "Reconocernos", bajada: "Historia personal, aprendizajes, aceptación.", color: "#9a8fd1" },
  { nombre: "Transformarnos", bajada: "Decisiones, posibilidades y nuevos comienzos.", color: "#e39a5e" },
];

export const TIPOS: Record<Tipo, { nombre: string; signo: string }> = {
  pensar: { nombre: "Para pensar", signo: "◯" },
  sentir: { nombre: "Para sentir", signo: "♡" },
  accionar: { nombre: "Para accionar", signo: "→" },
};

const c = (etapa: number, tipo: Tipo, texto: string, n: number): Carta => ({ id: `${etapa}-${n}`, etapa, tipo, texto });

/** Cartas marcadas como comodín o regalo: dos de cada tipo en cada nivel */
const COMODINES_FIJOS: Record<string, Comodin> = {
  "0-1": "elegir", "0-12": "todos", "0-14": "derecha", "0-10": "izquierda",
  "0-26": "elegir", "0-40": "todos", "0-33": "derecha", "0-38": "izquierda",
  "1-3": "elegir", "1-22": "todos", "1-7": "derecha", "1-4": "izquierda",
  "1-27": "elegir", "1-34": "todos", "1-41": "derecha", "1-38": "izquierda",
  "2-1": "elegir", "2-19": "todos", "2-12": "derecha", "2-16": "izquierda",
  "2-29": "elegir", "2-35": "todos", "2-37": "derecha", "2-40": "izquierda",
  "3-11": "elegir", "3-20": "todos", "3-18": "derecha", "3-10": "izquierda",
  "3-33": "elegir", "3-39": "todos", "3-36": "derecha", "3-30": "izquierda",
  "4-1": "elegir", "4-21": "todos", "4-12": "derecha", "4-11": "izquierda",
  "4-31": "elegir", "4-39": "todos", "4-42": "derecha", "4-36": "izquierda",
};

const BASE: Carta[] = [
  // ---------- 1 · Conocernos ----------
  c(0, "pensar", "¿Qué es algo de vos que pocas personas conocen?", 1),
  c(0, "pensar", "¿Qué hacías en tu infancia que todavía te hace sonreír cuando lo recordás?", 2),
  c(0, "pensar", "Si tuvieras que presentarte sin decir a qué te dedicás, ¿qué dirías?", 3),
  c(0, "sentir", "Mirá a las demás personas por un momento. ¿Con quién sentís que podrías tener algo en común? Contale por qué.", 4),
  c(0, "sentir", "Contá un lugar donde te sentís en casa, y qué lo hace especial.", 5),
  c(0, "accionar", "Compartí una canción, una frase o un objeto cercano que hable de vos, y explicá por qué.", 6),
  c(0, "pensar", "¿Qué te gusta hacer cuando nadie te está mirando?", 7),
  c(0, "pensar", "¿Cuál es el mejor consejo que te dieron, y quién te lo dio?", 8),
  c(0, "pensar", "Si tu vida fuera una película, ¿cómo se llamaría esta etapa?", 9),
  c(0, "sentir", "¿Qué pequeño momento de esta semana te hizo bien?", 10),
  c(0, "sentir", "¿Qué te sorprendió de alguien de esta mesa en estos primeros minutos?", 11),
  c(0, "accionar", "Contá en tres palabras cómo llegás hoy a este encuentro.", 12),
  c(0, "pensar", "¿Qué es lo que más disfrutás de un día común?", 13),
  c(0, "pensar", "¿Qué te hace reír aunque no quieras?", 14),
  c(0, "sentir", "¿Qué comida te transporta a otro momento de tu vida, y qué sentís al recordarlo?", 15),
  c(0, "pensar", "Si pudieras vivir un año en otro lugar del mundo, ¿dónde sería y por qué?", 16),
  c(0, "accionar", "Mostrá o contá un talento tuyo que casi nadie conoce.", 17),
  c(0, "pensar", "Cuando mirás una fotografía de tu infancia, ¿qué sentís al encontrarte con ese niño o niña que fuiste?", 18),
  c(0, "sentir", "¿Qué te trae calma cuando el día se pone pesado?", 19),
  c(0, "sentir", "¿Quién fue la última persona que te hizo sentir bien con un gesto simple?", 20),
  c(0, "sentir", "¿Qué estación del año se parece más a cómo estás hoy?", 21),
  c(0, "accionar", "Elegí a alguien de la mesa y hacele una pregunta que te dé curiosidad sobre su vida.", 22),
  c(0, "accionar", "Contá algo que te pasó esta semana y que todavía te hace sonreír.", 23),
  c(0, "accionar", "Pensá en un objeto o en un recuerdo que te acompañe hace años y contá su historia.", 24),
  c(0, "pensar", "Si pudieras elegir tu nombre de nuevo, ¿cuál te pondrías y por qué?", 25),
  c(0, "pensar", "¿Qué libro, serie o película te dejó pensando últimamente?", 26),
  c(0, "pensar", "¿Qué pasatiempo tuviste alguna vez y dejaste, y por qué?", 27),
  c(0, "pensar", "¿Qué es lo primero que hacés cuando te levantás?", 28),
  c(0, "pensar", "¿A qué lugar de tu infancia volverías por un día?", 29),
  c(0, "pensar", "¿Qué cosa simple te parece un lujo?", 30),
  c(0, "pensar", "Si pudieras compartir una cena con cualquier persona, viva o no, ¿a quién elegirías?", 31),
  c(0, "pensar", "¿Qué palabra o expresión usás tanto que ya es parte de vos?", 32),
  c(0, "pensar", "¿Cuál fue tu primer trabajo, o tu primera forma de ganarte unos pesos, y qué te dejó?", 33),
  c(0, "pensar", "¿Qué aprendiste hace poco que te entusiasmó?", 34),
  c(0, "sentir", "¿Qué olor te lleva directo a tu infancia, y qué sentís cuando aparece?", 35),
  c(0, "sentir", "¿Qué te levanta el ánimo cuando estás bajo o baja?", 36),
  c(0, "sentir", "¿Con qué animal te sentís identificado o identificada hoy, y por qué?", 37),
  c(0, "sentir", "¿Qué te emociona aunque lo hayas visto mil veces?", 38),
  c(0, "sentir", "¿Cuál es tu momento favorito del día, y qué sentís en ese momento?", 39),
  c(0, "sentir", "¿Qué es eso que siempre logra ponerte de buen humor?", 40),
  c(0, "sentir", "¿Qué lugar de la naturaleza te hace sentir en paz?", 41),
  c(0, "sentir", "¿Qué te dio alegría hoy, aunque haya sido algo mínimo?", 42),
  c(0, "accionar", "¿Qué rincón de tu casa disfrutás más y qué significa para vos?", 43),
  c(0, "accionar", "Contá la historia de tu nombre: quién lo eligió y por qué.", 44),
  c(0, "accionar", "Hacé un gesto o un sonido que te represente, y que el grupo lo repita.", 45),
  c(0, "accionar", "Contá un viaje, corto o largo, que te haya cambiado algo.", 46),
  c(0, "accionar", "Decí algo que te gustaría que esta mesa sepa de vos antes de seguir.", 47),
  c(0, "accionar", "Contá una costumbre tuya que a otros les parece rara.", 48),

  // ---------- 2 · Descubrirnos ----------
  c(1, "pensar", "¿Cuánto de lo que sos elegiste, y cuánto aprendiste a ser?", 1),
  c(1, "pensar", "¿Qué creencia de tu familia seguís sosteniendo, y cuál dejaste atrás?", 2),
  c(1, "pensar", "¿Qué valor no negociarías aunque te costara caro?", 3),
  c(1, "sentir", "¿En qué momento de tu vida sentiste que eras más vos?", 4),
  c(1, "sentir", "Elegí a alguien del grupo y decile qué creés que él o ella valora en la vida, por lo que escuchaste hasta ahora.", 5),
  c(1, "accionar", "Nombrá algo que hacés solo porque se espera de vos. ¿Qué pasaría si dejaras de hacerlo?", 6),
  c(1, "pensar", "¿Qué es para vos una vida bien vivida?", 7),
  c(1, "pensar", "¿En qué cambiaste de opinión en los últimos años?", 8),
  c(1, "pensar", "¿Qué te enoja del mundo, y qué dice eso de lo que te importa?", 9),
  c(1, "sentir", "¿Con qué persona de tu vida te sentís más libre de ser como sos?", 10),
  c(1, "sentir", "¿Qué parte de tu cultura o de tu origen llevás con orgullo?", 11),
  c(1, "accionar", "Nombrá algo que te gustaría aprender, y contá qué te frena.", 12),
  c(1, "pensar", "¿Qué es el éxito para vos, y en qué se diferencia de lo que te enseñaron?", 13),
  c(1, "pensar", "¿Qué te gustaría que se dijera de vos en tu barrio o en tu trabajo?", 14),
  c(1, "accionar", "Contá con un ejemplo qué rol ocupás casi siempre en un grupo: el que organiza, el que escucha, el que hace reír…", 15),
  c(1, "sentir", "¿Qué frase de tu familia se te viene a la cabeza en los momentos difíciles, y cómo te hace sentir?", 16),
  c(1, "pensar", "¿En qué creés hoy que antes no creías?", 17),
  c(1, "pensar", "¿Qué tiene que tener alguien para que confíes en esa persona?", 18),
  c(1, "sentir", "¿Qué te hace sentir orgulloso u orgullosa de cómo vivís?", 19),
  c(1, "sentir", "¿En qué lugar o actividad te sentís en paz con quien sos?", 20),
  c(1, "sentir", "¿Qué persona te inspira, y qué de ella te gustaría tener?", 21),
  c(1, "accionar", "Nombrá tres palabras que te definen hoy, y una que te gustaría que te definiera.", 22),
  c(1, "accionar", "Contá una decisión que tomaste contra la corriente y que hoy volverías a tomar.", 23),
  c(1, "accionar", "Elegí a alguien de la mesa y decile qué valor creés que lo guía, por lo que viste de él o de ella hoy.", 24),
  c(1, "pensar", "¿Qué regla de la casa de tu infancia seguís aplicando sin darte cuenta?", 25),
  c(1, "pensar", "¿Qué te enseñaron que era importante y hoy ya no te importa tanto?", 26),
  c(1, "pensar", "¿Qué es para vos la libertad?", 27),
  c(1, "pensar", "¿En qué parte de tu vida sentís que hacés lo que pensás?", 28),
  c(1, "pensar", "¿En qué te parecés a tu familia, y en qué sos completamente distinto o distinta?", 29),
  c(1, "pensar", "¿Qué te gustaría que los más jóvenes aprendan de vos?", 30),
  c(1, "pensar", "¿Qué lugar ocupan la fe, la espiritualidad o la búsqueda de sentido en tu vida?", 31),
  c(1, "pensar", "¿Qué te parece imperdonable, y por qué?", 32),
  c(1, "pensar", "¿Qué idea defendés aunque te quedes en minoría?", 33),
  c(1, "pensar", "¿Qué significa para vos ser una buena persona?", 34),
  c(1, "sentir", "¿Cuándo sentiste que dejabas algo tuyo de lado para encajar?", 35),
  c(1, "sentir", "¿Qué te hace sentir parte de algo más grande?", 36),
  c(1, "sentir", "¿En qué grupo o lugar te sentiste fuera de lugar, y qué aprendiste de eso?", 37),
  c(1, "sentir", "¿Qué elogio te cuesta recibir, y por qué?", 38),
  c(1, "sentir", "¿Qué es lo que más te emociona de la gente que querés?", 39),
  c(1, "sentir", "¿Cuándo te sentís útil de verdad?", 40),
  c(1, "sentir", "¿Qué parte de tu forma de ser te gusta de verdad?", 41),
  c(1, "sentir", "¿Qué te gustaría que la gente supiera de vos sin tener que explicarlo?", 42),
  c(1, "accionar", "Contá una tradición familiar que te gustaría mantener, y otra que te gustaría cambiar.", 43),
  c(1, "accionar", "Decí en voz alta una regla que te pusiste a vos mismo o a vos misma, y si la seguís cumpliendo.", 44),
  c(1, "accionar", "Elegí a alguien de la mesa y decile en qué creés que se parecen.", 45),
  c(1, "accionar", "Nombrá algo que hacés distinto a como se hacía en tu casa, y contá por qué.", 46),
  c(1, "accionar", "Contá una vez en que dijiste que no y te sentiste fiel a vos.", 47),
  c(1, "accionar", "Completá en voz alta: «Me siento más yo cuando…».", 48),

  // ---------- 3 · Sentirnos (más profundo) ----------
  c(2, "pensar", "¿Qué emoción aprendiste a callar o reprimir durante tu infancia porque no estaba permitido expresarla en tu hogar?", 1),
  c(2, "pensar", "¿Qué herida sigue doliendo aunque digas que ya la superaste?", 2),
  c(2, "pensar", "¿De qué tenés miedo que se enteren los demás si te muestran tal cual sos?", 3),
  c(2, "pensar", "¿Qué necesitaste de tu madre o de tu padre y nunca recibiste?", 4),
  c(2, "pensar", "¿En qué relación das más de lo que recibís, y por qué la seguís sosteniendo?", 5),
  c(2, "pensar", "¿Qué parte de vos se pone a la defensiva cuando alguien no deseado se acerca demasiado?", 6),
  c(2, "pensar", "¿Cuál es la soledad que más te pesa?", 7),
  c(2, "pensar", "¿Qué te da vergüenza sentir?", 8),
  c(2, "pensar", "¿A quién todavía no le perdonaste algo, y qué te cuesta soltar de eso?", 9),
  c(2, "pensar", "¿Qué pérdida no terminaste de llorar?", 10),
  c(2, "sentir", "¿Cuándo fue la última vez que lloraste de verdad, y qué se movió en vos?", 11),
  c(2, "sentir", "¿Qué te da miedo perder, y qué harías si lo perdieras?", 12),
  c(2, "sentir", "Contá un momento en que te sentiste profundamente solo o sola, aun rodeado de gente.", 13),
  c(2, "sentir", "¿Qué enojo estás guardando, y contra quién?", 14),
  c(2, "sentir", "¿Qué abrazo te debe la vida?", 15),
  c(2, "sentir", "¿A quién extrañás hoy, aunque no lo digas?", 16),
  c(2, "sentir", "¿Qué te hace sentir que no sos suficiente?", 17),
  c(2, "sentir", "¿En qué momento te sentiste traicionado o traicionada, y qué te dejó esa experiencia?", 18),
  c(2, "accionar", "Cerrá los ojos unos segundos. Nombrá en voz alta la emoción que estás evitando sentir en este momento de tu vida.", 19),
  c(2, "accionar", "Decile a alguien de esta mesa algo que te movió de lo que compartió, aunque te cueste.", 20),
  c(2, "accionar", "Completá en voz alta: «Lo que nunca me animé a decir es…».", 21),
  c(2, "accionar", "Pedile al grupo lo que necesitás ahora mismo: un silencio, una palabra, una mirada, un abrazo, etc.", 22),
  c(2, "accionar", "Poné una mano en el lugar del cuerpo donde sentís el dolor más viejo, y contá qué guarda.", 23),
  c(2, "accionar", "Nombrá a alguien a quien le debés una disculpa, y decí qué le dirías.", 24),
  c(2, "pensar", "¿Qué emoción te cuesta más mostrar delante de otros?", 25),
  c(2, "pensar", "¿Qué parte de vos escondés para que te quieran?", 26),
  c(2, "pensar", "¿Qué te pasó que nunca le contaste a nadie como realmente lo viviste?", 27),
  c(2, "pensar", "¿De quién esperás todavía un reconocimiento que no llega?", 28),
  c(2, "pensar", "¿Qué necesitás escuchar que nadie te dice?", 29),
  c(2, "pensar", "¿Qué miedo de tu infancia sigue vivo en vos, aunque haya cambiado de forma?", 30),
  c(2, "pensar", "¿En qué momento aprendiste que tenías que arreglártelas solo o sola?", 31),
  c(2, "pensar", "¿Qué rechazo te marcó más de lo que admitís?", 32),
  c(2, "pensar", "¿A quién necesitás ponerle un límite y todavía no te animás?", 33),
  c(2, "pensar", "¿Qué culpa cargás que quizás no te corresponde?", 34),
  c(2, "sentir", "¿En qué parte del cuerpo sentís la tristeza cuando aparece?", 35),
  c(2, "sentir", "¿Qué te hace sentir rechazado o rechazada, aunque sepas que no es así?", 36),
  c(2, "sentir", "¿Cuándo fue la última vez que te sentiste realmente cuidado o cuidada?", 37),
  c(2, "sentir", "¿Qué te duele de cómo te tratás a vos mismo o a vos misma?", 38),
  c(2, "sentir", "¿Qué despedida te quedó pendiente?", 39),
  c(2, "sentir", "¿Qué te cuesta pedir que no sea material?", 40),
  c(2, "sentir", "¿Qué te desborda, y qué hacés cuando te pasa?", 41),
  c(2, "sentir", "¿En qué momento de tu vida te hubiera hecho falta un abrazo?", 42),
  c(2, "accionar", "Respirá hondo tres veces, conectá con tu SER y expresá qué emoción atraviesa tu cuerpo en este momento.", 43),
  c(2, "accionar", "Completá en voz alta: «Lo que más me duele hoy es…».", 44),
  c(2, "accionar", "Contale al grupo qué se movió en vos al escuchar a alguien hoy, y a quién.", 45),
  c(2, "accionar", "Nombrá un miedo que tenés y decí qué necesitarías para atravesarlo.", 46),
  c(2, "accionar", "Pedile a alguien de la mesa que te diga una frase que necesitás escuchar.", 47),
  c(2, "accionar", "Completá en voz alta: «Hoy me permito sentir…».", 48),

  // ---------- 4 · Reconocernos (más profundo) ----------
  c(3, "pensar", "¿Qué repetís de tu madre o de tu padre que juraste que nunca ibas a repetir?", 1),
  c(3, "pensar", "¿Qué mentira te contaste durante años para no ver algo?", 2),
  c(3, "pensar", "¿Qué decisión de tu pasado todavía te pesa, y qué aprendiste de ella?", 3),
  c(3, "pensar", "¿Qué lugar ocupaste en tu familia para que todo funcionara?", 4),
  c(3, "pensar", "¿Qué secreto familiar sentís que todavía te toca de alguna manera? Si no podés expresarlo, cerrá los ojos y permití que tu cuerpo lo exprese.", 5),
  c(3, "pensar", "¿De qué te hacés cargo hoy que antes culpabas a otros?", 6),
  c(3, "pensar", "¿Qué parte de tu historia te avergüenza, y qué te enseñó?", 7),
  c(3, "pensar", "¿A quién lastimaste sin darte cuenta, y cuándo lo entendiste?", 8),
  c(3, "pensar", "¿Qué patrón se repite en tus relaciones de pareja o de amistad?", 9),
  c(3, "pensar", "¿Qué te costó aceptar de vos que hoy empezás a mirar con ternura?", 10),
  c(3, "sentir", "¿Qué le dirías hoy a la persona que eras en el momento más difícil de tu vida?", 11),
  c(3, "sentir", "¿A quién de tu familia necesitás agradecerle algo que nunca le agradeciste?", 12),
  c(3, "sentir", "¿Qué parte de tu niñez necesita ser abrazada todavía?", 13),
  c(3, "sentir", "¿Con qué ancestro o persona de tu historia sentís un lazo fuerte, aunque no la hayas conocido?", 14),
  c(3, "sentir", "¿Qué dolor heredaste que no era tuyo?", 15),
  c(3, "sentir", "¿Qué te perdonaste a vos, y qué todavía no?", 16),
  c(3, "sentir", "¿Quién estuvo cuando más lo necesitabas, y sabe lo que significó para vos?", 17),
  c(3, "sentir", "¿Qué fuerza descubriste en vos en tu peor momento?", 18),
  c(3, "accionar", "Contá un logro tuyo que nunca celebraste, y celebralo ahora con el grupo.", 19),
  c(3, "accionar", "Completá en voz alta: «Me hago cargo de…».", 20),
  c(3, "accionar", "Nombrá a alguien de tu historia a quien hoy le devolvés lo que no era tuyo cargar, y decile «esto es tuyo».", 21),
  c(3, "accionar", "Decí en voz alta una frase de reconciliación con tu historia, empezando por «Acepto que…».", 22),
  c(3, "accionar", "Mirá a alguien del grupo y contale algo de tu historia que nunca le contaste a nadie.", 23),
  c(3, "accionar", "Nombrá a tu padre y a tu madre, y decí una cosa que tomás de cada uno con gratitud.", 24),
  c(3, "pensar", "¿Qué historia de tu familia se cuenta siempre, y cuál no se cuenta nunca?", 25),
  c(3, "pensar", "¿Qué aprendiste de tu madre sin que te lo enseñara con palabras?", 26),
  c(3, "pensar", "¿Qué aprendiste de tu padre sin que te lo enseñara con palabras?", 27),
  c(3, "pensar", "¿Qué lugar ocupás entre tus hermanos, o qué significó para vos no tenerlos?", 28),
  c(3, "pensar", "¿Qué juicio sobre alguien de tu familia estás empezando a soltar?", 29),
  c(3, "pensar", "¿Qué te enseñó la persona que más te hizo sufrir?", 30),
  c(3, "pensar", "¿Qué parte de tu historia contás siempre igual, y cómo sería contarla distinto?", 31),
  c(3, "pensar", "¿Hay alguien en tu familia de quien no se habla? ¿Qué sabés de esa persona?", 32),
  c(3, "pensar", "¿Qué te dieron tus padres que recién ahora valorás?", 33),
  c(3, "pensar", "¿Qué etapa de tu vida todavía no terminaste de entender?", 34),
  c(3, "sentir", "¿Qué emoción se despierta en vos cuando mirás una fotografía de tu infancia?", 35),
  c(3, "sentir", "¿Qué te emociona de tu propia historia cuando la mirás de lejos?", 36),
  c(3, "sentir", "¿A quién de tu familia te parecés más por dentro, y cómo te hace sentir eso?", 37),
  c(3, "sentir", "¿Qué te gustaría decirle a alguien que ya no está?", 38),
  c(3, "sentir", "¿Qué herida tuya hoy mirás con respeto?", 39),
  c(3, "sentir", "¿Qué sentís al encontrarte con la mirada de ese niño o niña que alguna vez fuiste?", 40),
  c(3, "sentir", "¿Qué sentís que tu historia te pide hoy?", 41),
  c(3, "sentir", "¿En qué momento sentiste que tu familia, aun con sus errores, te sostenía?", 42),
  c(3, "accionar", "Contá un momento de tu historia del que hoy te sentís orgulloso u orgullosa.", 43),
  c(3, "accionar", "Completá en voz alta: «Gracias a lo que viví, hoy puedo…».", 44),
  c(3, "accionar", "Nombrá a alguien de tu familia que quedó afuera u olvidado, y decí en voz alta: «Vos también pertenecés».", 45),
  c(3, "accionar", "Contá una decisión de tus padres o tus abuelos que cambió tu vida, y agradecela en voz alta.", 46),
  c(3, "accionar", "Decí en voz alta: «Lo que pasó, pasó. Hoy elijo…».", 47),
  c(3, "accionar", "Mirá a alguien del grupo y decile qué de su historia te enseñó algo hoy.", 48),

  // ---------- 5 · Transformarnos (más profundo) ----------
  c(4, "pensar", "Si dejaras de tener miedo, ¿qué empezarías a hacer mañana mismo?", 1),
  c(4, "pensar", "¿Qué vida estás viviendo por obligación, y cuál querés vivir de verdad?", 2),
  c(4, "pensar", "¿Qué tendrías que soltar para ser feliz, aunque hoy te dé seguridad?", 3),
  c(4, "pensar", "¿Qué conversación pendiente te liberaría si la tuvieras?", 4),
  c(4, "pensar", "¿A qué le estás diciendo que sí cuando en realidad querés decir que no?", 5),
  c(4, "pensar", "Si te quedara un año de vida, ¿qué cambiarías hoy?", 6),
  c(4, "pensar", "¿Qué te dice tu intuición desde hace tiempo y todavía no escuchaste?", 7),
  c(4, "pensar", "¿Qué precio estás pagando por no cambiar?", 8),
  c(4, "pensar", "¿Qué relación necesitás cerrar, cambiar o recuperar?", 9),
  c(4, "pensar", "¿Quién serías si nadie esperara nada de vos?", 10),
  c(4, "sentir", "¿Qué estás listo o lista para soltar hoy, en esta mesa?", 11),
  c(4, "sentir", "¿Qué sueño abandonaste y todavía te llama?", 12),
  c(4, "sentir", "¿Qué te da miedo de cambiar: perder, fracasar o que te vaya bien?", 13),
  c(4, "sentir", "Decile a alguien del grupo qué posibilidad ves en él o en ella que quizás no ve.", 14),
  c(4, "sentir", "¿Qué querés que la gente que te importa recuerde de vos cuando ya no estés?", 15),
  c(4, "sentir", "¿Qué parte de vos está naciendo y necesita espacio?", 16),
  c(4, "sentir", "¿Qué te estás negando a recibir: amor, ayuda, descanso, reconocimiento?", 17),
  c(4, "sentir", "Imaginate dentro de cinco años, en paz. ¿Qué te agradecería esa persona que vas a ser?", 18),
  c(4, "accionar", "Nombrá una decisión que estás postergando, poné una fecha y decila en voz alta.", 19),
  c(4, "accionar", "Comprometete a un primer paso pequeño para esta semana, y pedile a alguien de la mesa que te lo recuerde.", 20),
  c(4, "accionar", "Decí en voz alta: «A partir de hoy dejo de…» y «A partir de hoy empiezo a…».", 21),
  c(4, "accionar", "Si mañana fuese el último día de tu vida, describí: ¿qué harías y con quién lo pasarías?", 22),
  c(4, "accionar", "Mencioná una frase que te quieras regalar para lo que viene.", 23),
  c(4, "accionar", "Elegí a una persona de tu vida a quien vas a llamar o escribir esta semana, y contá qué le vas a decir.", 24),
  c(4, "pensar", "¿Qué hábito te está quitando vida, y cuál te la daría?", 25),
  c(4, "pensar", "¿Qué excusa usás más seguido para no cambiar?", 26),
  c(4, "pensar", "¿Qué harías distinto si confiaras más en vos?", 27),
  c(4, "pensar", "¿Qué querés aprender en los próximos años, aunque te dé vergüenza empezar?", 28),
  c(4, "pensar", "¿Qué lugar o qué persona te ayuda a ser tu mejor versión?", 29),
  c(4, "pensar", "¿Qué rol estás listo o lista para dejar de ocupar?", 30),
  c(4, "pensar", "¿Qué pedido importante todavía no hiciste, y a quién?", 31),
  c(4, "pensar", "¿Qué significa para vos empezar de nuevo?", 32),
  c(4, "pensar", "¿Qué cambio pequeño haría una gran diferencia en tu día a día?", 33),
  c(4, "pensar", "¿Cómo te gustaría que fuera tu vida dentro de diez años?", 34),
  c(4, "sentir", "¿Qué sentís cuando te imaginás viviendo la vida que querés?", 35),
  c(4, "sentir", "¿Qué miedo te gustaría transformar en impulso?", 36),
  c(4, "sentir", "¿Qué necesitás para sentirte en paz con lo que viene?", 37),
  c(4, "sentir", "¿A quién querés tener cerca en tu próxima etapa?", 38),
  c(4, "sentir", "¿Qué te da esperanza hoy?", 39),
  c(4, "sentir", "¿Qué te gustaría sentir más seguido?", 40),
  c(4, "sentir", "¿Qué te dirías para darte ánimo cuando dudes?", 41),
  c(4, "sentir", "¿Qué parte de vos merece una nueva oportunidad?", 42),
  c(4, "accionar", "Decí en voz alta un sueño tuyo como si ya estuviera pasando, empezando por «Estoy…».", 43),
  c(4, "accionar", "Nombrá algo que vas a dejar de postergar, y decí cuándo empezás.", 44),
  c(4, "accionar", "Elegí a alguien del grupo y decile qué te gustaría verle lograr.", 45),
  c(4, "accionar", "Completá en voz alta: «Me doy permiso para…».", 46),
  c(4, "accionar", "Nombrá a una persona a la que le vas a pedir ayuda, y contá para qué.", 47),
  c(4, "accionar", "Proponé un gesto concreto para cuidarte esta semana, y contáselo al grupo.", 48),
];

export const CARTAS: Carta[] = BASE.map((carta) => (COMODINES_FIJOS[carta.id] ? { ...carta, comodin: COMODINES_FIJOS[carta.id] } : carta));

/** Cierre ritual: una por persona, para salir del juego con cuidado */
export const CIERRES: string[] = [
  "En una palabra, ¿con qué te vas de este encuentro?",
  "¿Qué te llevás de alguien de este grupo?",
  "¿Qué dejás acá, que ya no necesitás cargar?",
  "Respirá hondo. ¿Cómo está tu cuerpo ahora, comparado con el comienzo?",
  "Agradecé algo a este grupo, a tu manera.",
  "¿Qué te gustaría recordar de este momento?",
  "¿Qué descubriste de vos hoy?",
  "Regalale a alguien del grupo una frase que te gustaría que se lleve.",
  "¿Qué pregunta de hoy te vas a seguir haciendo?",
  "¿Con qué gesto o compromiso salís de esta mesa?",
  "Nombrá una emoción con la que llegaste y otra con la que te vas.",
  "Mirá a cada persona del grupo por un momento y despedite en silencio, a tu manera.",
];

export const FRASE = "Cuando nos animamos a mostrarnos, aparece lo esencial.";

export const MAX_JUGADORES = 6;

/** En un solo dispositivo no hay cámaras: pueden ser más (12 personas × 4 rondas = las 48 cartas de una etapa) */
export const MAX_JUGADORES_LOCAL = 12;

/** Cartas que hablan de la cámara: en un solo dispositivo, con todos en el mismo lugar, dicen otra cosa */
export const TEXTO_EN_PERSONA: Record<string, string> = {
};

/** Botón "Paso": desactivado por ahora a pedido de Carlos. Poner en true para volver a habilitarlo. */
export const PERMITIR_PASO = false;
