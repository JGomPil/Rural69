// El eco: lo que un móvil escribe le vuelve por tiempo real un instante
// después, y tiene que reconocerlo como suyo. Con una sola hora guardada
// —la del último envío— el eco del penúltimo se colaba como novedad y
// devolvía la partida a como estaba medio segundo antes. En el «¿Qué
// canción suena?» eso borraba la cuenta atrás y dejaba la canción
// sonando sin que nada la parase.
import { describe, expect, it } from 'vitest'
import { apuntaEnvio as apunta, esMio } from './sincronia'

describe('reconocer el propio eco', () => {
  it('el eco de lo último que escribí es mío', () => {
    expect(esMio(apunta([], 1_000), 1_000)).toBe(true)
  })

  it('y el del toque de antes también, que es el que se colaba', () => {
    // Montar la partida y arrancar el reloj al empezar a sonar la música
    // son dos toques en el mismo parpadeo: el eco del primero aterriza
    // cuando ya se ha mandado el segundo.
    const mios = apunta(apunta([], 1_000), 1_003)
    expect(esMio(mios, 1_003)).toBe(true)
    expect(esMio(mios, 1_000)).toBe(true)
  })

  it('lo que escribió otro móvil no es mío', () => {
    expect(esMio(apunta([], 1_000), 1_001)).toBe(false)
  })

  it('y algo sin hora tampoco', () => {
    expect(esMio(apunta([], 1_000), undefined)).toBe(false)
  })

  it('no se acuerda de la partida entera, solo de los últimos', () => {
    let mios: number[] = []
    for (let i = 1; i <= 30; i++) mios = apunta(mios, i)
    expect(mios).toHaveLength(10)
    expect(esMio(mios, 30)).toBe(true)
    expect(esMio(mios, 1)).toBe(false)
  })
})
