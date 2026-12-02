import { useEffect, useRef, useState } from 'react'
import {
  Eye,
  Flag,
  Hourglass,
  History,
  Music,
  Pause,
  Play,
  RefreshCw,
  SkipForward,
  Trophy,
  Volume2,
  X,
} from 'lucide-react'
import { Boton } from '../ui/Boton'
import { Tarjeta } from '../ui/Varios'
import { acierto, despiertaElSonido, mantenLaPantalla, quesito, tic, timbre } from '../../lib/juegos/sonido'
import {
  apunta,
  arrancaElReloj,
  cierra,
  clasificacion,
  comoSeLeen,
  desapunta,
  destapa,
  refrescaElSonido,
  restanteDe,
  tomaElMando,
  type Partida,
  type Premio,
} from '../../lib/juegos/musica'

export function MusicaPartida({
  partida,
  miPerfil,
  miNombre,
  cosa,
  etiqueta,
  premios,
  aSolas,
  desfase,
  onCambia,
  onSiguiente,
  onOtra,
  onSalir,
}: {
  partida: Partida
  miPerfil: string | null
  /** Cómo se llama el que mira esta pantalla, para contarlo si coge la música. */
  miNombre: string
  /** Qué se adivina: «película» o «canción». Es lo único que cambia. */
  cosa: string
  /** El montón del que se tira, si no es «de todo». */
  etiqueta?: string | null
  /**
   * La escala de puntos, si el juego la trae. Sin ella se toca el
   * nombre del que acertó y es un punto, como siempre.
   */
  premios?: Premio[]
  /** Sin línea: un solo móvil hace de todo, también de altavoz. */
  aSolas: boolean
  desfase: number
  onCambia: (p: Partida) => void
  onSiguiente: () => void
  onOtra: () => void
  onSalir: () => void
}) {
  const [, repinta] = useState(0)
  const [sonando, setSonando] = useState(false)
  const [mudo, setMudo] = useState(false)
  /**
   * A quién se le está apuntando, mientras se elige cuánto se lleva.
   * Es el paso de en medio y es de este móvil: no hay por qué contarle
   * a los demás que el que apunta está dudando.
   */
  const [aQuien, setAQuien] = useState<number | null>(null)
  /**
   * Si la canción ya ha sonado en esta ronda. «Ver la solución» no sale
   * antes: con el botón ahí desde el principio, un dedo torpe destapa
   * la canción antes de que nadie la haya oído y la ronda se va a la
   * basura. En los móviles que no ponen la música no hay manera de
   * saberlo, así que ahí sale siempre.
   */
  const [haSonado, setHaSonado] = useState(false)
  /** El audio no se puede traer: sin internet, o la URL ha caducado del todo. */
  const [roto, setRoto] = useState(false)
  const audio = useRef<HTMLAudioElement | null>(null)
  /** El temporizador que corta una escucha de las de «otra vez». */
  const corte = useRef<number | null>(null)
  const ultimoTic = useRef(0)
  /** Cuántos había apuntados, para que el ¡tolón! suene con cada uno. */
  const comoEstaba = useRef(0)
  /**
   * El `fin` de la cuenta atrás que ya se ha rematado. El remate —parar
   * la música y tocar el timbre— no puede depender de que haya un
   * `setInterval` vivo en el instante exacto del final: con la pantalla
   * apagada los temporizadores se congelan y la música sigue, y si en
   * ese momento llegaba un cambio de partida el efecto se montaba de
   * nuevo, veía el tiempo ya cumplido, se iba por la puerta de atrás y
   * la canción se quedaba sonando con el reloj a cero. Era el misterio
   * del «lo puse a cinco segundos y no paró».
   */
  const seAcabo = useRef(-1)
  /**
   * Cuándo empezó a sonar esto, por el reloj de este móvil. Es la última
   * red, y la que no depende de nada: si la partida se queda sin `fin`
   * —un envío que no llega, un eco que la devuelve atrás—, no hay cuenta
   * atrás que rematar y la canción se quedaba dando vueltas para
   * siempre. Con esto, diez segundos son diez segundos aunque no haya
   * reloj en la pantalla. Cero es «no ha sonado todavía».
   */
  const arrancoEn = useRef(0)

  const soyModerador = aSolas || (miPerfil !== null && partida.moderador?.perfil === miPerfil)
  /**
   * Quien puede tocar la ronda: el que lleva el mando, y si no lo lleva
   * nadie —se fue a por hielo con el móvil— cualquiera, que si no la
   * partida se queda clavada y no hay manera de seguir.
   */
  const puedoMandar = soyModerador || !partida.moderador
  const restante = restanteDe(partida, desfase)
  /** Se acabó la cuenta atrás, pero la ronda sigue abierta. */
  const agotado = partida.fase === 'sonando' && partida.fin !== null && restante === 0
  /** La solución está en pantalla y la ronda todavía sin cerrar. */
  const destapada = partida.ronda.destapada
  const aciertos = partida.ronda.aciertos
  /** Los que todavía no se han llevado nada en esta ronda. */
  const sinApuntar = partida.jugadores.filter((j) => !aciertos.some((a) => a.nombre === j.nombre))
  const pista = partida.ronda.pista
  const Cosa = cosa.charAt(0).toUpperCase() + cosa.slice(1)

  /** Se deja de vigilar el corte: lo que suene, suena hasta que lo paren. */
  const olvidaElCorte = () => {
    if (corte.current !== null) window.clearTimeout(corte.current)
    corte.current = null
  }

  /**
   * SE ACABÓ EL TIEMPO: fuera la música y el timbre, una sola vez por
   * cuenta atrás. Lo llaman tres sitios —el intervalo, el montaje del
   * efecto y el propio sonido— porque cualquiera de los tres puede ser
   * el primero en darse cuenta, y basta con que lo haga uno.
   */
  const remata = () => {
    const fin = partida.fin
    if (fin === null || seAcabo.current === fin) return
    seAcabo.current = fin
    olvidaElCorte()
    audio.current?.pause()
    // El timbre, solo si acaba de pasar: al volver a una partida que se
    // quedó a medias hace diez minutos no hay que despertar a nadie.
    if (Date.now() - desfase - fin < 4000) timbre()
    repinta((n) => n + 1)
  }

  // --- La música -----------------------------------------------------
  // Solo suena en un móvil. Da vueltas a propósito: la preview son
  // treinta segundos y una ronda puede durar noventa.
  useEffect(() => {
    const el = audio.current
    if (!el) return
    // Ni con la solución puesta ni con el reloj ya cumplido se pone
    // nada sola: si no, cualquier cosa que volviera a montar el efecto
    // —coger el mando, perder la línea un segundo— arrancaba la
    // canción de cero cuando ya no había reloj que la parase.
    if (!soyModerador || partida.fase !== 'sonando' || destapada || agotado) {
      // Parar ya dispara `onPause`, que es quien apaga el indicador.
      el.pause()
      return
    }
    olvidaElCorte()
    el.currentTime = 0
    void el
      .play()
      .then(() => {
        setSonando(true)
        setMudo(false)
        setRoto(false)
      })
      .catch(() => {
        // iOS no deja sonar sin que alguien toque antes la pantalla.
        setSonando(false)
        setMudo(true)
      })
  }, [pista.id, partida.fase, soyModerador, destapada, agotado])

  // Al cambiar de ronda, nadie está a medio apuntar y nada ha sonado.
  useEffect(() => {
    setAQuien(null)
    setHaSonado(false)
    arrancoEn.current = 0
  }, [pista.id, partida.fase])

  // Y al salir de la pantalla tampoco se queda nada colgando.
  useEffect(() => olvidaElCorte, [])

  /**
   * Ponerla otra vez: `segundos` para escucharla el mismo rato que dura
   * la ronda, o `null` para toda la previsualización, que es lo que
   * deja la tienda. El `loop` del elemento está puesto para las rondas
   * largas, así que el que corta es un temporizador.
   */
  const vuelveASonar = (segundos: number | null) => {
    despiertaElSonido()
    const el = audio.current
    if (!el) return
    olvidaElCorte()
    el.currentTime = 0
    void el.play().catch(() => setMudo(true))
    const entera = Number.isFinite(el.duration) && el.duration > 1 ? el.duration : 30
    corte.current = window.setTimeout(
      () => {
        el.pause()
        corte.current = null
      },
      Math.max(500, (segundos ?? entera) * 1000 - 150),
    )
  }

  // Si la URL ha caducado, se pide otra a la tienda. Una vez.
  const arregla = async () => {
    setRoto(true)
    const nueva = await refrescaElSonido(pista.id)
    const el = audio.current
    if (!nueva || !el) return
    el.src = nueva
    void el
      .play()
      .then(() => {
        setRoto(false)
        setSonando(true)
      })
      .catch(() => setSonando(false))
  }

  // --- El reloj ------------------------------------------------------
  useEffect(() => {
    if (partida.fin === null || partida.fase !== 'sonando') return
    // Si el tiempo ya se había acabado, se remata aquí mismo en vez de
    // irse de puntillas: puede que el intervalo de antes no llegara a
    // verlo —el móvil dormido, un cambio de partida justo en el
    // segundo malo— y entonces la música no la paraba nadie.
    if (restanteDe(partida, desfase) <= 0) {
      remata()
      return
    }
    ultimoTic.current = restanteDe(partida, desfase)
    const reloj = setInterval(() => {
      const quedan = restanteDe(partida, desfase)
      if (quedan > 0) {
        repinta((n) => n + 1)
        // El pitido de los últimos segundos, no en el móvil que pone la
        // música: ahí se pisaría con la canción.
        if (quedan <= 3 && quedan !== ultimoTic.current) {
          ultimoTic.current = quedan
          if (!soyModerador) tic()
        }
        return
      }
      clearInterval(reloj)
      // Se para la música y se queda la ronda abierta: la cierra una
      // persona, no el reloj.
      remata()
    }, 150)
    return () => clearInterval(reloj)
    // `remata` lee la partida de este pintado, y el efecto se vuelve a
    // montar en cada cambio de partida: no hace falta en la lista.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partida, desfase, soyModerador])

  // El veredicto suena en todos los móviles, y otra vez con cada uno que
  // se apunta detrás: en el salón eso es media gracia de la ronda.
  const cuantosApuntados = aciertos.length
  useEffect(() => {
    if (cuantosApuntados > comoEstaba.current) quesito()
    comoEstaba.current = cuantosApuntados
  }, [cuantosApuntados])

  useEffect(() => {
    if (partida.fase === 'fin') acierto(2)
  }, [partida.fase])

  const enMarcha = partida.fase === 'sonando'
  useEffect(() => {
    void mantenLaPantalla(enMarcha)
    return () => void mantenLaPantalla(false)
  }, [enMarcha])

  if (partida.fase === 'fin') {
    return (
      <Final
        partida={partida}
        cosa={cosa}
        porPuntos={Boolean(premios)}
        onOtra={onOtra}
        onSalir={onSalir}
      />
    )
  }

  return (
    <div className="space-y-4">
      {/* El reproductor vive siempre, aunque solo suene en un móvil. */}
      <audio
        ref={audio}
        src={pista.preview}
        loop
        preload="auto"
        onError={() => void arregla()}
        onPlay={() => {
          setSonando(true)
          setHaSonado(true)
          arrancoEn.current = Date.now()
          // El reloj de la ronda empieza aquí, cuando suena de verdad.
          // Si ya estaba andando, `arrancaElReloj` devuelve la misma
          // partida y no hay nada que contar a los demás.
          const conReloj = arrancaElReloj(partida)
          if (puedoMandar && conReloj !== partida) onCambia(conReloj)
        }}
        onPause={() => setSonando(false)}
        onTimeUpdate={() => {
          // La red de seguridad del reloj. Con el móvil en la mesa y la
          // pantalla apagada, los temporizadores del navegador se
          // duermen pero el sonido sigue dando vueltas; el propio
          // sonido, en cambio, avisa cada cuarto de segundo mientras
          // suena, y eso no se duerme. Pasado el tiempo, corta.
          if (partida.fase !== 'sonando' || destapada) return
          // Y la red de debajo: hay tiempo puesto pero la partida no
          // tiene cuenta atrás, así que se corta por el reloj de este
          // móvil. No debería pasar nunca —`arrancaElReloj` la pone al
          // sonar—, pero cuando pasaba, la canción no la paraba nadie.
          // Las escuchas de «otra vez» llevan su propio corte y aquí no
          // se tocan.
          if (partida.fin === null) {
            if (partida.segundos <= 0 || corte.current !== null || arrancoEn.current === 0) return
            if (Date.now() - arrancoEn.current <= partida.segundos * 1000) return
            audio.current?.pause()
            return
          }
          if (seAcabo.current === partida.fin) return
          if (restanteDe(partida, desfase) > 0) return
          remata()
        }}
      />

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-tenue">
          {Cosa} {partida.numero} de {partida.rondas}
          {etiqueta && <span className="font-normal text-suave"> · {etiqueta}</span>}
        </p>
        {partida.fin !== null && partida.fase === 'sonando' && (
          <p
            className={`flex items-center gap-1.5 text-sm font-bold tabular-nums ${
              restante <= 5 ? 'text-tierra-700' : 'text-suave'
            }`}
          >
            <Hourglass size={15} /> {agotado ? '¡Tiempo!' : `${restante}s`}
          </p>
        )}
      </div>

      {partida.fase === 'sonando' ? (
        <>
          {destapada ? (
            <Tarjeta className="space-y-2 p-5 text-center">
              <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-tierra-100 text-tierra-700">
                <Music size={34} />
              </div>
              <p className="text-xs font-semibold tracking-wide text-suave uppercase">Era</p>
              <h2 className="font-display text-2xl text-bosque-800">{pista.titulo}</h2>
              <p className="text-sm text-tenue">
                {pista.anyo} · {pista.pie}
              </p>
              {pista.alias.length > 0 && (
                <p className="text-xs text-suave">O, como la llama media España, «{pista.alias[0]}».</p>
              )}
              {aciertos.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <p className="text-xs font-semibold tracking-wide text-suave uppercase">
                    {aciertos.length > 1 ? 'Se la llevan' : 'Se la lleva'}
                  </p>
                  <ul className="flex flex-wrap justify-center gap-1.5">
                    {aciertos.map((a) => (
                      <li
                        key={a.nombre}
                        className="flex items-center gap-1 rounded-full bg-bosque-100 py-1 pr-1 pl-1.5 text-sm font-semibold text-bosque-700"
                      >
                        <span className="flex size-5 items-center justify-center rounded-full bg-bosque-200 text-xs tabular-nums">
                          {a.puntos}
                        </span>
                        {/* Tocar el nombre le cambia la nota; la cruz lo
                            quita. Las dos cosas pasan en el salón: «que yo
                            también la bailé» y «no, ese no era». */}
                        {puedoMandar && premios ? (
                          <button
                            type="button"
                            onClick={() => setAQuien(partida.jugadores.findIndex((j) => j.nombre === a.nombre))}
                            className="underline-offset-2 hover:underline"
                          >
                            {a.nombre}
                          </button>
                        ) : (
                          <span className="pr-1">{a.nombre}</span>
                        )}
                        {puedoMandar && (
                          <button
                            type="button"
                            aria-label={`Quitarle el acierto a ${a.nombre}`}
                            onClick={() => onCambia(desapunta(partida, a.nombre))}
                            className="flex size-5 items-center justify-center rounded-full text-bosque-600 transition hover:bg-bosque-200"
                          >
                            <X size={12} />
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {soyModerador && (
                <div className="pt-2">
                  <Boton variante="suave" onClick={() => vuelveASonar(null)}>
                    <Play size={16} /> Oírla otra vez
                  </Boton>
                </div>
              )}
            </Tarjeta>
          ) : (
            <Tarjeta className="space-y-4 p-5 text-center">
              <div
                className={`mx-auto flex size-20 items-center justify-center rounded-full ${
                  sonando ? 'animate-pulse bg-bosque-100 text-bosque-700' : 'bg-beige text-suave'
                }`}
              >
                <Music size={34} />
              </div>

              {soyModerador ? (
                <>
                  <p className="text-sm text-tenue">
                    {sonando
                      ? 'Está sonando en este móvil. Súbele el volumen.'
                      : agotado
                        ? 'Se acabó el tiempo y la música se ha parado. Puedes volver a ponerla.'
                        : 'Dale para que suene. Si es un iPhone, quítale el silencio del lateral.'}
                  </p>
                  {roto && (
                    <p className="text-xs text-tierra-700">
                      No hay manera de traer la música. Mira si tienes internet; si no, saltad a la
                      siguiente con «nos rendimos».
                    </p>
                  )}
                  {mudo && !sonando && !roto && (
                    <p className="text-xs text-tierra-700">
                      El móvil no deja sonar nada hasta que toques la pantalla. Toca el botón.
                    </p>
                  )}
                  <div className="flex flex-wrap justify-center gap-2">
                    <Boton
                      variante={sonando ? 'secundario' : 'primario'}
                      onClick={() => {
                        despiertaElSonido()
                        const el = audio.current
                        if (!el) return
                        olvidaElCorte()
                        if (sonando) el.pause()
                        else void el.play().catch(() => setMudo(true))
                      }}
                    >
                      {sonando ? <Pause size={17} /> : <Play size={17} />}
                      {sonando ? 'Parar' : 'Que suene'}
                    </Boton>
                    {partida.segundos > 0 && (
                      <Boton variante="suave" onClick={() => vuelveASonar(partida.segundos)}>
                        <RefreshCw size={16} /> Otra vez, {partida.segundos} s
                      </Boton>
                    )}
                    <Boton variante="suave" onClick={() => vuelveASonar(null)}>
                      <Music size={16} /> Entera
                    </Boton>
                  </div>
                  <p className="text-xs text-suave">
                    «Otra vez» la pone desde el principio y la corta a los {partida.segundos || 30}{' '}
                    segundos, como en la ronda. «Entera» deja correr todo lo que suelta la tienda, que
                    son treinta segundos.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm text-tenue">
                    {partida.moderador
                      ? `Suena en el móvil de ${partida.moderador.nombre}, y ahí se apuntan los aciertos.`
                      : 'Nadie está poniendo la música.'}
                  </p>
                  <Boton
                    variante="secundario"
                    onClick={() => {
                      despiertaElSonido()
                      if (miPerfil) onCambia(tomaElMando(partida, miPerfil, miNombre))
                    }}
                  >
                    <Volume2 size={17} /> Que suene aquí
                  </Boton>
                </>
              )}
            </Tarjeta>
          )}

          {puedoMandar ? (
            <Tarjeta className="space-y-3 p-4">
              {/* Primero se destapa y luego se apunta: cuando cinco gritan
                  cinco títulos, ni el que lleva el mando sabe cuál era. */}
              {!destapada && (haSonado || agotado || !soyModerador) && (
                <Boton variante="secundario" ancho onClick={() => onCambia(destapa(partida))}>
                  <Eye size={17} /> Ver la solución
                </Boton>
              )}
              {aQuien === null ? (
                <>
                  <p className="text-sm font-semibold text-bosque-800">
                    {aciertos.length > 0 ? '¿Alguien más?' : '¿Quién la ha sacado?'}
                  </p>
                  {sinApuntar.length > 0 && (
                    <div className="grid grid-cols-2 gap-2">
                      {sinApuntar.map((j) => {
                        const i = partida.jugadores.indexOf(j)
                        return (
                          <Boton
                            key={j.nombre}
                            variante="secundario"
                            ancho
                            onClick={() => (premios ? setAQuien(i) : onCambia(apunta(partida, i)))}
                          >
                            {j.nombre}
                          </Boton>
                        )
                      })}
                    </div>
                  )}
                  {aciertos.length > 0 ? (
                    <Boton tamanyo="lg" ancho onClick={onSiguiente}>
                      <SkipForward size={18} />{' '}
                      {partida.numero >= partida.rondas ? 'Ver el marcador' : `Siguiente ${cosa}`}
                    </Boton>
                  ) : (
                    <Boton variante="suave" ancho onClick={() => onCambia(cierra(partida))}>
                      <Flag size={16} /> No la sacó nadie
                    </Boton>
                  )}
                  <p className="text-xs text-suave">
                    {aciertos.length > 0
                      ? 'Si la sacaron varios, apúntalos uno a uno: cada uno se lleva lo suyo. Toca su nombre de arriba para cambiarle la nota.'
                      : destapada
                        ? 'Ya está ahí la solución: mirad quién la había dicho y apúntalo.'
                        : agotado
                          ? 'Se acabó el tiempo y la música, pero la ronda sigue: si alguien la dice ahora, se le apunta igual. Y si no hay acuerdo, destápala.'
                          : 'Se dice a voces y tú apuntas. La ronda no se cierra hasta que toques algo de aquí.'}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-semibold text-bosque-800">
                    ¿Cuánto se lleva {partida.jugadores[aQuien]?.nombre}?
                  </p>
                  <div className="space-y-2">
                    {premios?.map((premio) => (
                      <Boton
                        key={premio.puntos}
                        variante="secundario"
                        ancho
                        className="justify-start"
                        onClick={() => {
                          onCambia(apunta(partida, aQuien, premio.puntos))
                          setAQuien(null)
                        }}
                      >
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-bosque-100 text-sm font-bold text-bosque-700 tabular-nums">
                          {premio.puntos}
                        </span>
                        <span className="text-left">{premio.nombre}</span>
                      </Boton>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setAQuien(null)}
                    className="w-full text-xs text-suave underline-offset-2 hover:underline"
                  >
                    Déjalo, no era él
                  </button>
                </>
              )}
            </Tarjeta>
          ) : (
            <p className="text-center text-sm text-suave">
              {aciertos.length > 0
                ? 'Si tú también la tenías, dilo: se puede apuntar a varios.'
                : destapada
                  ? 'Ya está la solución en el móvil que lleva la música. Ahí se apunta.'
                  : agotado
                    ? 'Se acabó el tiempo, pero sigue valiendo: grítalo y te lo apuntan.'
                    : 'Grítalo: lo apunta quien lleva la música.'}
            </p>
          )}
        </>
      ) : (
        <Tarjeta className="space-y-4 p-5 text-center">
          <p className="text-sm font-semibold text-suave">
            {aciertos.length === 0
              ? 'No la sacó nadie.'
              : `¡${comoSeLeen(aciertos)} la ${aciertos.length > 1 ? 'sacaron' : 'sacó'}!`}
          </p>
          <h2 className="font-display text-2xl text-bosque-800">{pista.titulo}</h2>
          <p className="text-sm text-tenue">
            {pista.anyo} · {pista.pie}
          </p>
          {pista.alias.length > 0 && (
            <p className="text-xs text-suave">O, como la llama media España, «{pista.alias[0]}».</p>
          )}
          {soyModerador && (
            <Boton variante="suave" onClick={() => vuelveASonar(null)}>
              <Play size={16} /> Oírla entera
            </Boton>
          )}
          {puedoMandar ? (
            <Boton tamanyo="lg" ancho onClick={onSiguiente}>
              <SkipForward size={18} /> {partida.numero >= partida.rondas ? 'Ver el marcador' : `Siguiente ${cosa}`}
            </Boton>
          ) : (
            <p className="text-sm text-suave">A la siguiente pasa quien lleva la música.</p>
          )}
        </Tarjeta>
      )}

      <Marcador partida={partida} />
      <LoQueVaCayendo partida={partida} />

      <div className="flex justify-center pt-1">
        <button type="button" onClick={onSalir} className="text-xs text-suave underline-offset-2 hover:underline">
          Terminar la partida
        </button>
      </div>
    </div>
  )
}

function Marcador({ partida }: { partida: Partida }) {
  return (
    <Tarjeta className="p-3">
      <ul className="flex flex-wrap gap-1.5">
        {clasificacion(partida).map((j) => (
          <li
            key={j.nombre}
            className="flex items-center gap-1.5 rounded-full bg-beige px-3 py-1 text-sm font-semibold text-tenue"
          >
            {j.nombre} <span className="tabular-nums">{j.puntos}</span>
          </li>
        ))}
      </ul>
    </Tarjeta>
  )
}

function LoQueVaCayendo({ partida }: { partida: Partida }) {
  if (partida.historia.length === 0) return null
  return (
    <details className="group rounded-2xl border border-arena bg-superficie">
      <summary className="flex cursor-pointer items-center gap-2 px-4 py-2.5 text-sm font-semibold text-bosque-700">
        <History size={15} /> Lo que va cayendo
        <span className="ml-auto text-xs font-normal text-suave">{partida.historia.length}</span>
      </summary>
      <ul className="space-y-1 border-t border-arena px-4 py-3 text-sm text-tenue">
        {partida.historia.slice(0, 20).map((linea, i) => (
          <li key={`${linea}-${i}`}>{linea}</li>
        ))}
      </ul>
    </details>
  )
}

/** «canción» → «canciones», «película» → «películas». Nada más hace falta. */
const cosas = (cosa: string) => (cosa.endsWith('n') ? cosa.replace(/ón$/, 'ones') : cosa + 's')

function Final({
  partida,
  cosa,
  porPuntos,
  onOtra,
  onSalir,
}: {
  partida: Partida
  cosa: string
  /**
   * Con escala de puntos, el marcador son puntos y no canciones: «seis
   * canciones» cuando tres te las llevaste a tres puntos es mentira.
   */
  porPuntos: boolean
  onOtra: () => void
  onSalir: () => void
}) {
  const tabla = clasificacion(partida)
  const mejor = tabla[0]?.puntos ?? 0
  return (
    <div className="space-y-4">
      <Tarjeta className="space-y-4 p-6 text-center">
        <Trophy size={40} className="mx-auto text-tierra-500" />
        <h2 className="font-display text-xl text-bosque-800">
          {tabla.filter((j) => j.puntos === mejor && mejor > 0).map((j) => j.nombre).join(' y ') || 'Nadie'}
          {mejor > 0 ? ', que se las sabe todas' : ' acertó ninguna'}
        </h2>
        <ol className="space-y-1.5 text-left">
          {tabla.map((j, i) => (
            <li
              key={j.nombre}
              className="flex items-center justify-between rounded-2xl bg-beige px-3.5 py-2 text-sm font-semibold text-tenue"
            >
              <span>
                <span className="mr-2 text-suave">{i + 1}.</span>
                {j.nombre}
              </span>
              <span className="tabular-nums">
                {j.puntos}{' '}
                {porPuntos ? (j.puntos === 1 ? 'punto' : 'puntos') : j.puntos === 1 ? cosa : cosas(cosa)}
              </span>
            </li>
          ))}
        </ol>
      </Tarjeta>
      <div className="grid grid-cols-2 gap-2">
        <Boton variante="secundario" ancho onClick={onOtra}>
          <RefreshCw size={17} /> Otra partida
        </Boton>
        <Boton variante="suave" ancho onClick={onSalir}>
          Terminar
        </Boton>
      </div>
    </div>
  )
}
