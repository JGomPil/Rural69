// =====================================================================
// Rural69 · Juegos de oído · Las reglas
// ---------------------------------------------------------------------
// Suenan treinta segundos de algo y la mesa grita qué es. Con bandas
// sonoras sale el «¿Qué peli suena?»; con canciones de pop y rock, el
// «¿Qué canción suena?». El juego es el mismo y las reglas son estas,
// una sola vez: lo único que cambia es el repertorio y la palabra que
// se pinta en pantalla.
//
// Tres decisiones que no son obvias:
//
//   · Suena en UN móvil, no en diez. Diez teléfonos medio segundo
//     desincronizados no es música, es ruido. Uno hace de altavoz —el
//     que esté más cerca del bafle— y ese mismo lleva el mando.
//   · El reloj no cierra la ronda. Se acaba el tiempo, la música se para
//     y la ronda sigue abierta: en el salón la gente no deja de decir
//     títulos porque pite un teléfono. La cierra el que lleva el mando,
//     apuntando a quien la haya sacado o diciendo que no la sacó nadie.
//   · No se escribe nada. Lo probé escrito y mata el juego: la gracia
//     está en el grito, y mientras uno teclea «la guerra de las
//     galaxias» la mesa ya lo ha dicho tres veces. Quien modera toca el
//     nombre del que la ha sacado y a la siguiente.
//   · Primero se destapa y luego se apunta. Cuando cinco gritan cinco
//     títulos a la vez, ni el que lleva el mando sabe cuál era el
//     bueno, y apuntaba a ojo: ahora hay un botón que enseña la
//     solución con la ronda todavía abierta, se discute con la prueba
//     delante y entonces se da el punto.
//   · Lo que vale un acierto lo elige quien apunta, de uno a tres: el
//     que solo saca el título no se lleva lo mismo que el que suelta
//     título, grupo y se levanta a bailarla. Bonus por rapidez no, que
//     eso sí lo probé y hubo que explicarlo; esto no se explica,
//     porque es la discusión que la mesa ya tenía a voces.
//   · Y la sacan VARIOS, cada uno con lo suyo. Era un nombre y un
//     número por ronda, y en el salón no pasa así: la gritan tres a la
//     vez, uno suelta el título, otro el título y el grupo, y otro se
//     levanta a bailarla. Así que la ronda lleva una lista de
//     apuntados, se les va sumando a la vista de todos, y la cierra el
//     que lleva el mando cuando ya no queda nadie que reclame.
//
// Los jugadores son nombres, no cuentas: aquí no juega el móvil de
// nadie, juega la gente que está en el sofá. Por eso no hay sillas que
// repartir como en el «¿Quién soy?», solo un móvil con el mando.
//
// Funciones puras con el azar y la hora inyectados, como los demás.
// =====================================================================

/** Un trozo de música del repertorio, ya resuelto contra la tienda. */
export interface Pista {
  /** El de la tienda. Sirve para no repetir y para pedir otra URL. */
  id: number
  /** Lo que hay que acertar: la película, o la canción. */
  titulo: string
  /** Otros nombres con los que se la conoce. Se dicen al destaparla. */
  alias: string[]
  anyo: number
  /** La letra pequeña del remate: de quién es, o qué tema suena. */
  pie: string
  /** Treinta segundos de música, en la CDN de la tienda. */
  preview: string
  /** De qué palo es: rock, heavy, pop, urbano. Las pelis no traen. */
  estilo?: string
  /** Si se canta en español. Para el «solo españolas». */
  esp?: boolean
}

/**
 * Un montón del que tirar: «de todo», «rock», «en español». Las arma
 * cada repertorio —el de canciones tiene; el de pelis, no— y la mesa
 * elige una al montar la partida.
 */
export interface Categoria {
  id: string
  nombre: string
  tiene: (p: Pista) => boolean
  /** Para agruparlas en la lista: «Por estilo», «Por época», «Por idioma». */
  grupo?: string
}

export interface Jugador {
  nombre: string
  puntos: number
}

/**
 * Lo que se lleva el que la saca. Cada juego trae su escala —en las
 * canciones, lo que has demostrado saber— y la elige quien apunta al
 * tocar el nombre. Un juego sin escala da un punto y a la siguiente.
 */
export interface Premio {
  puntos: number
  /** Lo que dice el botón: «El título y el grupo». */
  nombre: string
}

/** Lo que se lleva uno en una ronda: su nombre y sus puntos. */
export interface Apunte {
  nombre: string
  puntos: number
}

/**
 * Una ronda ya cerrada, guardada como datos y no como frase.
 *
 * De cada ronda queda también una línea escrita en `historia` —«Vero (3)
 * y Leo (1) sacaron «Jolene».»—, pero eso es para leerlo, no para contar
 * con ello: sacar las cuentas del remate de ahí obligaría a leer la
 * frase al revés, y la frase está hecha para la mesa, no para el código.
 * Así que la ronda se guarda además entera y en crudo.
 *
 * Se queda el título, el año y el pie de la pista y no la pista: lo único
 * que hace falta al final es poder decir CUÁL era la que nadie sacó, y la
 * URL del sonido caduca.
 */
export interface Hecha {
  titulo: string
  anyo: number
  pie: string
  /** Vacía quiere decir que esa se escapó. */
  aciertos: Apunte[]
}

export type Fase = 'sonando' | 'resuelta' | 'fin'

/**
 * Quién lleva la partida: la cuenta, para que solo ese móvil reproduzca
 * y apunte, y el nombre, para poder decirlo en las demás pantallas sin
 * salir a buscar a nadie.
 */
export interface Mando {
  perfil: string
  nombre: string
}

export interface Ronda {
  pista: Pista
  /**
   * Los que la sacaron, cada uno con lo suyo, en el orden en que se les
   * fue apuntando. Vacía quiere decir que no la sacó nadie.
   */
  aciertos: Apunte[]
  /**
   * La solución ya está en pantalla con la ronda todavía abierta. Es el
   * paso de en medio: se destapa, se ve quién de los que gritaron había
   * dado en el clavo, y luego se apunta.
   */
  destapada: boolean
}

export interface Partida {
  /**
   * Sube cuando cambia la forma del estado, y entonces las partidas a
   * medias de la versión anterior se cierran solas en vez de pintarse
   * mal. La 2 era la del «¿Qué peli suena?» con la ficha dentro de
   * `ronda.banda`; la 3, la ficha convertida en `Pista` para los dos
   * juegos; la 4 añade el montón elegido; la 5, el paso de destapar y
   * los puntos de uno a tres; la 6, la lista de apuntados, que antes
   * era un nombre y un número sueltos; la 7, las rondas guardadas en
   * crudo para poder echar las cuentas del remate.
   */
  version: 7
  /** Hora del envío. La mesa compartida la necesita para el desfase. */
  emitido: number
  jugadores: Jugador[]
  /** Identificadores ya usados, para no repetir en la misma partida. */
  usadas: number[]
  ronda: Ronda
  /** La que se está jugando, de 1 a `rondas`. */
  numero: number
  rondas: number
  /** Segundos por ronda. Cero es sin reloj. */
  segundos: number
  /** Instante en que se acaba la cuenta atrás. `null` es reloj parado. */
  fin: number | null
  fase: Fase
  /** Quién lleva la partida: pone la música y apunta los aciertos. */
  moderador: Mando | null
  /**
   * De qué montón se tira, para que lo sepan todos los móviles y no
   * solo el que montó la partida: la ronda siguiente la saca quien
   * lleva el mando, que puede no ser el mismo.
   */
  categoria: string | null
  historia: string[]
  /** Las rondas cerradas, en el orden en que se jugaron. */
  hechas: Hecha[]
}

export interface Opciones {
  nombres: string[]
  rondas: number
  segundos: number
  moderador: Mando | null
  /** El montón elegido, o `null` para todo el repertorio. */
  categoria: string | null
}

/** De dónde salen las pistas. Inyectado para poder probar sin JSON. */
export type SacaPista = (usadas: number[], azar: () => number) => Pista | null

export function nuevaPartida(
  o: Opciones,
  saca: SacaPista,
  azar: () => number = Math.random,
  ahora = Date.now(),
): Partida | null {
  const pista = saca([], azar)
  if (!pista) return null
  return {
    version: 7,
    emitido: ahora,
    jugadores: o.nombres.map((nombre) => ({ nombre, puntos: 0 })),
    usadas: [pista.id],
    ronda: { pista, aciertos: [], destapada: false },
    numero: 1,
    rondas: o.rondas,
    segundos: o.segundos,
    // Arranca cuando suena la música, no al repartir: entre que uno
    // coge el móvil y le da al botón se iban diez segundos de ronda.
    fin: null,
    fase: 'sonando',
    moderador: o.moderador,
    categoria: o.categoria,
    historia: [],
    hechas: [],
  }
}

/**
 * Uno de los que la sacaron, con lo que se lleva. La ronda NO se cierra
 * aquí: detrás de él viene otro diciendo que él también la tenía, y otro
 * que además se la ha bailado. Quien apunta va tocando nombres y
 * eligiendo, y cierra cuando ya no queda nadie.
 *
 * Volver a apuntar al mismo no suma dos veces: le cambia los puntos, que
 * es lo que se quiere cuando la mesa reclama que ese también cantaba.
 *
 * Va por sitio en la lista y no por cuenta a propósito: el que grita
 * puede no tener móvil en la mano, o puede no tener cuenta siquiera.
 */
export function apunta(p: Partida, indice: number, puntos = 1, ahora = Date.now()): Partida {
  if (p.fase !== 'sonando') return p
  const quien = p.jugadores[indice]
  if (!quien) return p
  // Un acierto nunca vale cero: si la pantalla manda una burrada, un punto.
  const suma = Math.max(1, Math.round(puntos))
  const antes = p.ronda.aciertos.find((a) => a.nombre === quien.nombre)?.puntos ?? 0
  if (antes === suma) return p
  const aciertos = antes
    ? p.ronda.aciertos.map((a) => (a.nombre === quien.nombre ? { nombre: a.nombre, puntos: suma } : a))
    : [...p.ronda.aciertos, { nombre: quien.nombre, puntos: suma }]
  return {
    ...p,
    emitido: ahora,
    jugadores: p.jugadores.map((j, i) => (i === indice ? { ...j, puntos: j.puntos + suma - antes } : j)),
    // Si alguien la ha sacado, la solución ya no es secreto de nadie y
    // el reloj no pinta nada: se destapa y se para.
    ronda: { ...p.ronda, aciertos, destapada: true },
    fin: null,
  }
}

/** Me he equivocado de nombre: fuera, y se le quitan sus puntos. */
export function desapunta(p: Partida, nombre: string, ahora = Date.now()): Partida {
  if (p.fase !== 'sonando') return p
  const suyo = p.ronda.aciertos.find((a) => a.nombre === nombre)
  if (!suyo) return p
  return {
    ...p,
    emitido: ahora,
    jugadores: p.jugadores.map((j) =>
      j.nombre === nombre ? { ...j, puntos: Math.max(0, j.puntos - suyo.puntos) } : j,
    ),
    ronda: { ...p.ronda, aciertos: p.ronda.aciertos.filter((a) => a.nombre !== nombre) },
  }
}

/**
 * Cómo se lee una lista de apuntados: «Vero», «Vero (3) y Javi (2)»,
 * «Vero (3), Javi (2) y Leo (1)». Con los puntos solo cuando dicen algo,
 * que «Vero (1) sacó» sobra.
 */
export function comoSeLeen(aciertos: Apunte[]): string {
  const conPuntos = aciertos.length > 1 || (aciertos[0]?.puntos ?? 1) > 1
  const trozos = aciertos.map((a) => (conPuntos ? `${a.nombre} (${a.puntos})` : a.nombre))
  if (trozos.length <= 1) return trozos[0] ?? ''
  return `${trozos.slice(0, -1).join(', ')} y ${trozos[trozos.length - 1]}`
}

/**
 * Se cierra la ronda: con los que la sacaron, o con «no la sacó nadie».
 * Lo dice el que lleva el mando, y solo él.
 *
 * El reloj NO hace esto por su cuenta, que es lo que parecía razonable y
 * no lo era: cuando se acaba el tiempo la mesa sigue diciendo títulos, y
 * la ronda se cerraba sola en medio de la discusión. Así que el reloj
 * para la música y ya está; cerrar es cosa de una persona, que es la que
 * oye si alguien la ha dicho.
 */
export function cierra(p: Partida, ahora = Date.now()): Partida {
  if (p.fase !== 'sonando') return p
  const { aciertos, pista } = p.ronda
  const linea =
    aciertos.length === 0
      ? `Nadie sacó «${pista.titulo}».`
      : `${comoSeLeen(aciertos)} ${aciertos.length > 1 ? 'sacaron' : 'sacó'} «${pista.titulo}».`
  return {
    ...p,
    emitido: ahora,
    fin: null,
    fase: 'resuelta',
    historia: [linea, ...p.historia],
    hechas: [...p.hechas, { titulo: pista.titulo, anyo: pista.anyo, pie: pista.pie, aciertos }],
  }
}

/**
 * «A ver, ¿qué era?». Enseña la solución sin cerrar la ronda, que es lo
 * que faltaba: en el salón se gritan cuatro títulos a la vez y después
 * nadie sabe quién acertó, ni el que apunta. Así que se destapa, se
 * mira con la prueba delante, y entonces se da el punto.
 *
 * El reloj se para aquí y no vuelve: con la solución en pantalla ya no
 * hay nada que cronometrar.
 */
export function destapa(p: Partida, ahora = Date.now()): Partida {
  if (p.fase !== 'sonando' || p.ronda.destapada) return p
  return { ...p, emitido: ahora, fin: null, ronda: { ...p.ronda, destapada: true } }
}

/**
 * Ha empezado a sonar: ahora sí corre el reloj. Lo manda el móvil que
 * pone la música, que es el único que sabe cuándo ha empezado de
 * verdad. Si ya estaba corriendo, no lo toca.
 */
export function arrancaElReloj(p: Partida, ahora = Date.now()): Partida {
  if (p.fase !== 'sonando' || p.ronda.destapada || p.segundos <= 0 || p.fin !== null) return p
  return { ...p, emitido: ahora, fin: ahora + p.segundos * 1000 }
}

/** A la siguiente, o al marcador final si ya no quedan. */
export function siguiente(p: Partida, saca: SacaPista, azar: () => number = Math.random, ahora = Date.now()): Partida {
  if (p.fase !== 'resuelta') return p
  if (p.numero >= p.rondas) return { ...p, emitido: ahora, fase: 'fin' }
  const pista = saca(p.usadas, azar)
  if (!pista) return { ...p, emitido: ahora, fase: 'fin' }
  return {
    ...p,
    emitido: ahora,
    usadas: [...p.usadas, pista.id],
    ronda: { pista, aciertos: [], destapada: false },
    numero: p.numero + 1,
    fin: null,
    fase: 'sonando',
  }
}

/** Otra partida con la misma gente, el mismo mando y el marcador a cero. */
export function otraPartida(
  p: Partida,
  saca: SacaPista,
  azar: () => number = Math.random,
  ahora = Date.now(),
): Partida | null {
  const pista = saca(p.usadas, azar)
  if (!pista) return null
  return {
    ...p,
    emitido: ahora,
    jugadores: p.jugadores.map((j) => ({ ...j, puntos: 0 })),
    usadas: [...p.usadas, pista.id],
    ronda: { pista, aciertos: [], destapada: false },
    numero: 1,
    fin: null,
    fase: 'sonando',
    historia: [],
    hechas: [],
  }
}

// --- El mando ---------------------------------------------------------

/**
 * «Que suene aquí»: este móvil se lleva la música y, con ella, el
 * mando. Si el que moderaba se ha ido a por hielo con el teléfono en el
 * bolsillo, cualquiera puede recogerlo sin montar una partida nueva.
 */
export function tomaElMando(p: Partida, perfil: string, nombre: string, ahora = Date.now()): Partida {
  if (p.moderador?.perfil === perfil) return p
  return {
    ...p,
    emitido: ahora,
    moderador: { perfil, nombre },
    historia: [`${nombre} pone la música.`, ...p.historia],
  }
}

// --- Cuentas de pantalla ---------------------------------------------

/**
 * Segundos que quedan, descontando lo que va del reloj del que publicó
 * la partida al de este móvil. El `fin` viaja como instante del reloj
 * del otro, así que para compararlo con la hora de aquí hay que
 * RESTAR la diferencia; sumándola —como estaba, y al revés que en el
 * Furor y el Trivial— la cuenta atrás de los que miran salía
 * disparatada en cuanto los dos relojes no iban a la par.
 */
export function restanteDe(p: Partida, desfase = 0, ahora = Date.now()): number {
  if (p.fin === null) return 0
  return Math.max(0, Math.ceil((p.fin - (ahora - desfase)) / 1000))
}

export function clasificacion(p: Partida): Jugador[] {
  return [...p.jugadores].sort((a, b) => b.puntos - a.puntos || a.nombre.localeCompare(b.nombre))
}

/** Lo que se lleva uno al acabar la partida. */
export interface Marca {
  nombre: string
  puntos: number
  /** En cuántas rondas se la apuntaron. */
  sacadas: number
  /** De esas, en cuántas se llevó lo máximo que vale un acierto. */
  plenos: number
}

/** Las cuentas del remate. */
export interface Resumen {
  /** Rondas cerradas. Son menos que `rondas` si se cortó antes. */
  jugadas: number
  /** En cuántas la sacó alguien. */
  sacadas: number
  /** Las que no sacó nadie, en orden de juego, para poder decirlas. */
  escapadas: Hecha[]
  gente: Marca[]
  /** Los que empatan arriba. Vacío si nadie puntuó. */
  ganadores: string[]
}

/**
 * Echa las cuentas de la partida para el remate.
 *
 * `tope` es lo máximo que vale un acierto en este juego —tres en las
 * canciones, uno en las pelis— y sirve para contar los plenos: las que
 * alguien se llevó con título, grupo y además cantándola. Sin escala no
 * hay plenos que contar, y la pantalla no los pinta.
 *
 * Lo que NO hay aquí, y no se puede inventar, son los fallos de cada
 * uno: el juego no apunta quién gritó mal, porque en el salón tampoco
 * lleva nadie esa cuenta —se grita a la vez y el que no la saca no deja
 * rastro—. Lo que sí se sabe es cuántas se le escaparon a la mesa
 * entera, que es la cuenta que de verdad se comenta luego.
 */
export function resumen(p: Partida, tope = 1): Resumen {
  const cuenta = new Map<string, Marca>()
  for (const j of p.jugadores) {
    cuenta.set(j.nombre, { nombre: j.nombre, puntos: j.puntos, sacadas: 0, plenos: 0 })
  }
  for (const h of p.hechas) {
    for (const a of h.aciertos) {
      const marca = cuenta.get(a.nombre)
      // Un apuntado que ya no está en la lista de jugadores no debería
      // poder pasar —se apunta por sitio—, pero si pasa no se cuenta.
      if (!marca) continue
      marca.sacadas++
      if (a.puntos >= tope) marca.plenos++
    }
  }
  // El mismo orden que el marcador de siempre, para que no cambien los
  // puestos entre una pantalla y otra.
  const gente = [...cuenta.values()].sort((a, b) => b.puntos - a.puntos || a.nombre.localeCompare(b.nombre))
  const mejor = gente[0]?.puntos ?? 0
  return {
    jugadas: p.hechas.length,
    sacadas: p.hechas.filter((h) => h.aciertos.length > 0).length,
    escapadas: p.hechas.filter((h) => h.aciertos.length === 0),
    gente,
    ganadores: mejor > 0 ? gente.filter((g) => g.puntos === mejor).map((g) => g.nombre) : [],
  }
}

// --- El repertorio ----------------------------------------------------

/**
 * Saca una que no haya salido. Si se han acabado todas —partida larga
 * de verdad—, vuelve a empezar antes que dejar la ronda sin música.
 */
export function sacaPistaDe(todas: Pista[], usadas: number[], azar: () => number = Math.random): Pista | null {
  if (todas.length === 0) return null
  const gastadas = new Set(usadas)
  const quedan = todas.filter((p) => !gastadas.has(p.id))
  const monton = quedan.length > 0 ? quedan : todas
  return monton[Math.floor(azar() * monton.length)]
}

/**
 * La URL ha caducado: pedir otra a la tienda. Devuelve `null` si
 * tampoco hay manera, y entonces en pantalla sale el botón de saltar.
 */
export async function refrescaElSonido(id: number): Promise<string | null> {
  try {
    const r = await fetch(`https://itunes.apple.com/lookup?id=${id}&country=ES`)
    if (!r.ok) return null
    const datos = JSON.parse(await r.text()) as { results?: { previewUrl?: string }[] }
    return datos.results?.[0]?.previewUrl ?? null
  } catch {
    return null
  }
}

// --- Guardado en el propio móvil -------------------------------------

/**
 * La copia local, una por juego: si la pantalla se bloquea en mitad de
 * una ronda, al volver la partida sigue ahí. Cada juego pasa su llave,
 * que si no el «¿Qué peli suena?» se comería la del de canciones.
 */
export function trastosDe(llave: string) {
  return {
    guarda(p: Partida | null): void {
      try {
        if (p) localStorage.setItem(llave, JSON.stringify(p))
        else localStorage.removeItem(llave)
      } catch {
        // Sin sitio o en privado: se juega igual, solo que sin red de seguridad.
      }
    },
    lee(): Partida | null {
      try {
        const crudo = localStorage.getItem(llave)
        if (!crudo) return null
        const p = JSON.parse(crudo) as Partida
        return p.version === 7 ? p : null
      } catch {
        return null
      }
    },
  }
}
