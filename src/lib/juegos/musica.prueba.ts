import { describe, expect, it } from 'vitest'
import {
  apunta,
  arrancaElReloj,
  cierra,
  clasificacion,
  comoSeLeen,
  desapunta,
  destapa,
  nuevaPartida,
  otraPartida,
  restanteDe,
  resumen,
  sacaPistaDe,
  siguiente,
  tomaElMando,
  trastosDe,
  type Partida,
  type Pista,
} from './musica'

const PISTAS: Pista[] = [
  { id: 1, titulo: 'Piratas del Caribe', alias: [], anyo: 2003, pie: "«He's a Pirate», de Klaus Badelt", preview: 'uno.m4a' },
  { id: 2, titulo: 'La guerra de las galaxias', alias: ['Star Wars'], anyo: 1977, pie: '«Main Title», de John Williams', preview: 'dos.m4a' },
  { id: 3, titulo: 'Hijo de la luna', alias: [], anyo: 1986, pie: 'Mecano', preview: 'tres.m4a' },
]

const saca = (usadas: number[], azar: () => number) => sacaPistaDe(PISTAS, usadas, azar)
const azarFijo = (valores: number[]) => {
  let i = 0
  return () => valores[i++ % valores.length]
}

const JAVI = { perfil: 'cuenta-javi', nombre: 'Javi' }

const empieza = (extra: Partial<Parameters<typeof nuevaPartida>[0]> = {}) =>
  nuevaPartida(
    { nombres: ['Javi', 'Vero', 'Leo'], rondas: 3, segundos: 60, moderador: JAVI, categoria: null, ...extra },
    saca,
    azarFijo([0, 0.5, 0.9]),
    1_000_000,
  ) as Partida

/** Lo que lleva uno en el marcador. */
const marca = (p: Partida, nombre: string) => p.jugadores.find((j) => j.nombre === nombre)?.puntos

describe('el repertorio', () => {
  it('no repite mientras queden sin usar', () => {
    expect(sacaPistaDe(PISTAS, [1, 2], () => 0)?.id).toBe(3)
  })

  it('cuando se acaban, vuelve a empezar antes que dejar la ronda muda', () => {
    expect(sacaPistaDe(PISTAS, [1, 2, 3], () => 0)?.id).toBe(1)
  })

  it('sin repertorio no hay nada que sacar', () => {
    expect(sacaPistaDe([], [], () => 0)).toBeNull()
    expect(
      nuevaPartida({ nombres: ['Javi'], rondas: 3, segundos: 60, moderador: null, categoria: null }, () => null),
    ).toBeNull()
  })
})

describe('una partida', () => {
  it('empieza sonando, tapada, con el reloj parado y sin repetir la primera', () => {
    const p = empieza()
    expect(p.fase).toBe('sonando')
    expect(p.numero).toBe(1)
    expect(p.usadas).toEqual([p.ronda.pista.id])
    expect(p.fin).toBeNull()
    expect(p.ronda.destapada).toBe(false)
    expect(p.ronda.aciertos).toEqual([])
    expect(p.moderador).toEqual(JAVI)
  })

  it('los jugadores son nombres, no móviles', () => {
    expect(empieza().jugadores).toEqual([
      { nombre: 'Javi', puntos: 0 },
      { nombre: 'Vero', puntos: 0 },
      { nombre: 'Leo', puntos: 0 },
    ])
  })

  it('el reloj arranca cuando suena la música, y una sola vez', () => {
    const p = arrancaElReloj(empieza(), 1_500_000)
    expect(p.fin).toBe(1_500_000 + 60_000)
    expect(restanteDe(p, 0, 1_500_000 + 20_000)).toBe(40)
    // Volver a darle al play no regala tiempo.
    expect(arrancaElReloj(p, 1_600_000)).toBe(p)
  })

  it('la cuenta atrás descuenta el desfase, no lo suma', () => {
    // El que publicó tiene el reloj diez segundos adelantado: su «esto se
    // acaba a las 1.560.000» son, en este móvil, sesenta segundos.
    const p = arrancaElReloj(empieza(), 1_500_000)
    expect(p.fin).toBe(1_560_000)
    expect(restanteDe(p, -10_000, 1_490_000)).toBe(60)
    // Y al contrario: el reloj de aquí diez segundos adelantado.
    expect(restanteDe(p, 10_000, 1_510_000)).toBe(60)
  })

  it('sin reloj, darle al play no pone ninguno', () => {
    expect(arrancaElReloj(empieza({ segundos: 0 }), 1_500_000).fin).toBeNull()
  })

  it('sin reloj no hay cuenta atrás', () => {
    const p = empieza({ segundos: 0 })
    expect(p.fin).toBeNull()
    expect(restanteDe(p, 0, 1_000_000)).toBe(0)
  })
})

describe('destapar la solución', () => {
  it('se enseña con la ronda todavía abierta', () => {
    const p = arrancaElReloj(empieza(), 1_500_000)
    const d = destapa(p, 1_510_000)
    expect(d.ronda.destapada).toBe(true)
    // Abierta: el punto se da después de mirar quién había acertado.
    expect(d.fase).toBe('sonando')
    // Y el reloj se para y no vuelve, ni dándole otra vez al play.
    expect(d.fin).toBeNull()
    expect(arrancaElReloj(d, 1_520_000)).toBe(d)
    expect(marca(apunta(d, 0, 3, 1_530_000), 'Javi')).toBe(3)
  })

  it('destapar dos veces, o una ronda ya cerrada, no hace nada', () => {
    const d = destapa(empieza(), 1_100_000)
    expect(destapa(d, 1_200_000)).toBe(d)
    const cerrada = cierra(empieza(), 1_100_000)
    expect(destapa(cerrada, 1_200_000)).toBe(cerrada)
  })

  it('apuntar a alguien destapa la solución, que ya no es secreto', () => {
    const p = apunta(arrancaElReloj(empieza(), 1_500_000), 1, 2, 1_510_000)
    expect(p.ronda.destapada).toBe(true)
    expect(p.fin).toBeNull()
  })
})

describe('apuntar quién la sacó', () => {
  it('el acierto vale de uno a tres, y lo elige quien apunta', () => {
    const p = apunta(empieza(), 1, 3, 2_000_000)
    expect(p.ronda.aciertos).toEqual([{ nombre: 'Vero', puntos: 3 }])
    expect(marca(p, 'Vero')).toBe(3)
    expect(marca(p, 'Javi')).toBe(0)
  })

  it('la ronda NO se cierra al apuntar al primero: detrás viene otro', () => {
    const p = apunta(empieza(), 1, 2, 2_000_000)
    expect(p.fase).toBe('sonando')
  })

  it('la sacan varios y cada uno se lleva lo suyo', () => {
    let p = empieza()
    p = apunta(p, 1, 3, 2_000_000) // Vero la cantó
    p = apunta(p, 2, 1, 2_010_000) // Leo solo sacó el grupo
    expect(p.ronda.aciertos).toEqual([
      { nombre: 'Vero', puntos: 3 },
      { nombre: 'Leo', puntos: 1 },
    ])
    expect(marca(p, 'Vero')).toBe(3)
    expect(marca(p, 'Leo')).toBe(1)
    expect(marca(p, 'Javi')).toBe(0)
  })

  it('volver a apuntar al mismo le cambia la nota, no se la suma otra vez', () => {
    let p = apunta(empieza(), 1, 1, 2_000_000)
    p = apunta(p, 1, 3, 2_010_000)
    expect(p.ronda.aciertos).toEqual([{ nombre: 'Vero', puntos: 3 }])
    expect(marca(p, 'Vero')).toBe(3)
  })

  it('y apuntarle lo mismo que ya tenía no mueve nada', () => {
    const p = apunta(empieza(), 1, 2, 2_000_000)
    expect(apunta(p, 1, 2, 2_010_000)).toBe(p)
  })

  it('me equivoqué de nombre: se le quita y se le descuentan los puntos', () => {
    let p = apunta(empieza(), 1, 3, 2_000_000)
    p = apunta(p, 2, 1, 2_010_000)
    p = desapunta(p, 'Vero', 2_020_000)
    expect(p.ronda.aciertos).toEqual([{ nombre: 'Leo', puntos: 1 }])
    expect(marca(p, 'Vero')).toBe(0)
    expect(marca(p, 'Leo')).toBe(1)
  })

  it('quitar a quien no estaba apuntado no hace nada', () => {
    const p = apunta(empieza(), 1, 2, 2_000_000)
    expect(desapunta(p, 'Leo', 2_010_000)).toBe(p)
  })

  it('un acierto nunca vale cero', () => {
    expect(marca(apunta(empieza(), 1, 0, 2_000_000), 'Vero')).toBe(1)
  })

  it('apuntar a alguien que no está en la lista no hace nada', () => {
    const p = empieza()
    expect(apunta(p, 9, 1, 2_000_000)).toBe(p)
  })

  it('pasado el tiempo la ronda sigue abierta, y el punto se puede dar', () => {
    // El reloj se acabó hace medio minuto y nadie ha cerrado nada.
    const p = arrancaElReloj(empieza(), 1_500_000)
    expect(restanteDe(p, 0, 1_600_000)).toBe(0)
    expect(p.fase).toBe('sonando')
    expect(marca(apunta(p, 2, 2, 1_600_000), 'Leo')).toBe(2)
  })

  it('con la ronda cerrada ya no se apunta ni se desapunta nada más', () => {
    const cerrada = cierra(apunta(empieza(), 1, 2, 2_000_000), 2_100_000)
    expect(apunta(cerrada, 0, 1, 2_200_000)).toBe(cerrada)
    expect(desapunta(cerrada, 'Vero', 2_200_000)).toBe(cerrada)
    expect(cierra(cerrada, 2_300_000)).toBe(cerrada)
  })
})

describe('cerrar la ronda', () => {
  it('con uno, lo cuenta por su nombre', () => {
    const p = cierra(apunta(empieza(), 1, 1, 2_000_000), 2_100_000)
    expect(p.fase).toBe('resuelta')
    expect(p.historia[0]).toBe(`Vero sacó «${p.ronda.pista.titulo}».`)
  })

  it('con uno que se llevó más de un punto, lo dice', () => {
    const p = cierra(apunta(empieza(), 1, 3, 2_000_000), 2_100_000)
    expect(p.historia[0]).toContain('Vero (3) sacó')
  })

  it('con varios, los cuenta a todos', () => {
    let p = apunta(empieza(), 1, 3, 2_000_000)
    p = apunta(p, 2, 1, 2_010_000)
    p = cierra(p, 2_020_000)
    expect(p.historia[0]).toContain('Vero (3) y Leo (1) sacaron')
  })

  it('y sin nadie apuntado, que no la sacó nadie', () => {
    const p = cierra(empieza(), 2_000_000)
    expect(p.fase).toBe('resuelta')
    expect(p.ronda.aciertos).toEqual([])
    expect(p.jugadores.every((j) => j.puntos === 0)).toBe(true)
    expect(p.historia[0]).toContain('Nadie')
  })

  it('la lista se lee como se dice en voz alta', () => {
    expect(comoSeLeen([])).toBe('')
    expect(comoSeLeen([{ nombre: 'Vero', puntos: 1 }])).toBe('Vero')
    expect(comoSeLeen([{ nombre: 'Vero', puntos: 3 }])).toBe('Vero (3)')
    expect(
      comoSeLeen([
        { nombre: 'Vero', puntos: 3 },
        { nombre: 'Leo', puntos: 1 },
      ]),
    ).toBe('Vero (3) y Leo (1)')
    expect(
      comoSeLeen([
        { nombre: 'Vero', puntos: 3 },
        { nombre: 'Leo', puntos: 1 },
        { nombre: 'Javi', puntos: 2 },
      ]),
    ).toBe('Vero (3), Leo (1) y Javi (2)')
  })
})

describe('las cuentas del remate', () => {
  /** Tres rondas: una la sacan dos, otra la saca uno, y otra se escapa. */
  const partidaEntera = () => {
    let p = apunta(empieza(), 1, 3, 2_000_000)
    p = apunta(p, 2, 1, 2_010_000)
    p = siguiente(cierra(p, 2_020_000), saca, azarFijo([0.5]), 2_030_000)
    p = siguiente(cierra(apunta(p, 1, 2, 2_040_000), 2_050_000), saca, azarFijo([0.9]), 2_060_000)
    return cierra(p, 2_070_000)
  }

  it('guarda cada ronda cerrada, y no solo la frase', () => {
    const p = partidaEntera()
    expect(p.hechas).toHaveLength(3)
    expect(p.hechas[0].aciertos).toEqual([
      { nombre: 'Vero', puntos: 3 },
      { nombre: 'Leo', puntos: 1 },
    ])
    expect(p.hechas[2].aciertos).toEqual([])
    // Y en el orden en que se jugaron, al contrario que la historia.
    expect(p.hechas[0].titulo).not.toBe(p.hechas[1].titulo)
    expect(p.historia[0]).toContain('Nadie')
  })

  it('cuenta las de la mesa y dice cuáles se escaparon', () => {
    const r = resumen(partidaEntera(), 3)
    expect(r.jugadas).toBe(3)
    expect(r.sacadas).toBe(2)
    expect(r.escapadas).toHaveLength(1)
    // Con su nombre, que es lo que pregunta la mesa al acabar.
    expect(r.escapadas[0].titulo).toBeTruthy()
    expect(r.escapadas[0].aciertos).toEqual([])
  })

  it('cuenta lo de cada uno: puntos, cuántas sacó y cuántas al máximo', () => {
    const r = resumen(partidaEntera(), 3)
    const vero = r.gente.find((g) => g.nombre === 'Vero')
    expect(vero).toEqual({ nombre: 'Vero', puntos: 5, sacadas: 2, plenos: 1 })
    expect(r.gente.find((g) => g.nombre === 'Leo')).toEqual({
      nombre: 'Leo',
      puntos: 1,
      sacadas: 1,
      plenos: 0,
    })
    expect(r.gente.find((g) => g.nombre === 'Javi')?.sacadas).toBe(0)
    expect(r.ganadores).toEqual(['Vero'])
  })

  it('con el mismo orden que el marcador de siempre', () => {
    const p = partidaEntera()
    expect(resumen(p, 3).gente.map((g) => g.nombre)).toEqual(clasificacion(p).map((j) => j.nombre))
  })

  it('sin escala, el tope es uno y todas son plenos', () => {
    const p = cierra(apunta(empieza(), 1, 1, 2_000_000), 2_010_000)
    expect(resumen(p).gente.find((g) => g.nombre === 'Vero')).toEqual({
      nombre: 'Vero',
      puntos: 1,
      sacadas: 1,
      plenos: 1,
    })
  })

  it('empatados arriba, ganan los dos; y si nadie puntuó, nadie gana', () => {
    let p = apunta(empieza(), 1, 2, 2_000_000)
    p = cierra(apunta(p, 2, 2, 2_010_000), 2_020_000)
    expect(resumen(p, 3).ganadores).toEqual(['Leo', 'Vero'])
    expect(resumen(cierra(empieza(), 2_000_000), 3).ganadores).toEqual([])
  })

  it('otra partida empieza las cuentas de cero', () => {
    const p = otraPartida(partidaEntera(), saca, azarFijo([0]), 3_000_000) as Partida
    expect(p.hechas).toEqual([])
    expect(resumen(p, 3)).toMatchObject({ jugadas: 0, sacadas: 0, ganadores: [] })
  })

  it('y una partida recién empezada no tiene nada que contar', () => {
    const r = resumen(empieza(), 3)
    expect(r).toMatchObject({ jugadas: 0, sacadas: 0, escapadas: [], ganadores: [] })
    expect(r.gente.every((g) => g.sacadas === 0)).toBe(true)
  })
})

describe('pasar de ronda', () => {
  it('se acuerda del montón elegido, y la ronda siguiente tira del mismo', () => {
    const p = empieza({ categoria: 'heavy' })
    expect(p.categoria).toBe('heavy')
    expect(siguiente(cierra(p, 1_100_000), saca, azarFijo([0.5]), 1_200_000).categoria).toBe('heavy')
  })

  it('la siguiente trae otra, tapada, sin apuntados y con el reloj parado', () => {
    const p = empieza()
    const dos = siguiente(cierra(apunta(p, 1, 2, 2_000_000), 2_050_000), saca, azarFijo([0.9, 0.1]), 3_000_000)
    expect(dos.numero).toBe(2)
    expect(dos.fase).toBe('sonando')
    expect(dos.ronda.pista.id).not.toBe(p.ronda.pista.id)
    expect(dos.usadas).toHaveLength(2)
    expect(dos.fin).toBeNull()
    expect(dos.ronda.aciertos).toEqual([])
    expect(dos.ronda.destapada).toBe(false)
    // Y lo que se llevó Vero sigue en el marcador.
    expect(marca(dos, 'Vero')).toBe(2)
  })

  it('después de la última ronda se acaba', () => {
    let p = empieza({ rondas: 2 })
    p = siguiente(cierra(apunta(p, 1, 1, 2_000_000), 2_050_000), saca, azarFijo([0.5]), 2_100_000)
    p = cierra(apunta(p, 0, 1, 2_200_000), 2_250_000)
    expect(p.numero).toBe(2)
    expect(siguiente(p, saca, azarFijo([0.5]), 2_300_000).fase).toBe('fin')
  })

  it('solo se pasa de ronda desde una ronda cerrada', () => {
    const p = apunta(empieza(), 1, 2, 2_000_000)
    expect(siguiente(p, saca, azarFijo([0.5]), 2_100_000)).toBe(p)
  })

  it('otra partida mantiene la gente y el mando, y pone el marcador a cero', () => {
    const conPunto = cierra(apunta(empieza(), 1, 3, 2_000_000), 2_050_000)
    const otra = otraPartida(conPunto, saca, azarFijo([0.5]), 3_000_000) as Partida
    expect(otra.numero).toBe(1)
    expect(otra.fase).toBe('sonando')
    expect(otra.jugadores.map((j) => j.nombre)).toEqual(['Javi', 'Vero', 'Leo'])
    expect(otra.jugadores.every((j) => j.puntos === 0)).toBe(true)
    expect(otra.ronda.aciertos).toEqual([])
    expect(otra.moderador).toEqual(JAVI)
    expect(otra.historia).toEqual([])
  })

  it('la clasificación va de más a menos', () => {
    let p = apunta(empieza(), 2, 1, 2_000_000)
    p = apunta(p, 1, 3, 2_010_000)
    expect(clasificacion(p).map((j) => j.nombre)).toEqual(['Vero', 'Leo', 'Javi'])
  })
})

describe('el mando', () => {
  it('otro móvil puede quedarse con la música, y se cuenta', () => {
    const p = tomaElMando(empieza(), 'cuenta-vero', 'Vero', 2_000_000)
    expect(p.moderador).toEqual({ perfil: 'cuenta-vero', nombre: 'Vero' })
    expect(p.historia[0]).toContain('Vero')
  })

  it('el que ya lo lleva no se lo quita a sí mismo', () => {
    const p = empieza()
    expect(tomaElMando(p, 'cuenta-javi', 'Javi', 2_000_000)).toBe(p)
  })

  it('una partida puede empezar sin nadie al mando, y recogerlo luego', () => {
    const p = empieza({ moderador: null })
    expect(p.moderador).toBeNull()
    expect(tomaElMando(p, 'cuenta-leo', 'Leo', 2_000_000).moderador?.nombre).toBe('Leo')
  })
})

describe('guardar y recuperar en el propio móvil', () => {
  it('va y vuelve', () => {
    const { guarda, lee } = trastosDe('rural69-prueba')
    const p = empieza()
    guarda(p)
    expect(lee()?.ronda.pista.titulo).toBe(p.ronda.pista.titulo)
    guarda(null)
    expect(lee()).toBeNull()
  })

  it('cada juego guarda en su llave, sin pisarse', () => {
    const pelis = trastosDe('rural69-quepeli')
    const canciones = trastosDe('rural69-quecancion')
    pelis.guarda(empieza())
    expect(canciones.lee()).toBeNull()
    expect(pelis.lee()).not.toBeNull()
  })

  it('una partida de otra versión se tira', () => {
    localStorage.setItem('rural69-prueba', JSON.stringify({ version: 99 }))
    expect(trastosDe('rural69-prueba').lee()).toBeNull()
  })
})
