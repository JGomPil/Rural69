import { describe, expect, it } from 'vitest'
import { soloLatin1 } from './pdf'

describe('lo que cabe en el PDF de la compra', () => {
  it('deja en paz lo que la fuente sabe pintar', () => {
    expect(soloLatin1('Jamón, piña y café')).toBe('Jamón, piña y café')
    expect(soloLatin1('«Leche» — 2 € · 1,5 l')).toBe('«Leche» — 2 € · 1,5 l')
  })

  it('quita los emojis de siempre', () => {
    expect(soloLatin1('Tarta 🎂 de cumpleaños')).toBe('Tarta de cumpleaños')
    expect(soloLatin1('🍺🍷🥃')).toBe('')
  })

  it('y los que la lista de rangos no veía', () => {
    // Reloj y despertador: fuera de los rangos que había, salían de garabato.
    expect(soloLatin1('Café ⌚ a las ocho')).toBe('Café a las ocho')
    expect(soloLatin1('Pan ⏰')).toBe('Pan')
    // Un emoji compuesto son varias personas y unos juntadores invisibles:
    // se quitaban las personas y los juntadores se quedaban.
    expect(soloLatin1('Familia 👨‍👩‍👧 completa')).toBe('Familia completa')
    // El cuadradito de los teclados es un 1 normal con dos invisibles
    // detrás: se van los invisibles y se queda el 1, que es lo que se
    // quiere —la fuente sabe pintarlo y además dice algo—.
    expect(soloLatin1('Caja 1️⃣')).toBe('Caja 1')
    // Y una bandera son dos letras especiales, no dos letras.
    expect(soloLatin1('Vino 🇪🇸')).toBe('Vino')
  })

  it('no pega dos palabras al quitar algo de en medio', () => {
    expect(soloLatin1('Pan 🥖 integral')).toBe('Pan integral')
    expect(soloLatin1('Pan\nintegral')).toBe('Pan integral')
  })

  it('lo que no sabe pintar tampoco lo deja pasar', () => {
    // Cirílico, griego y chino: no están en WinAnsi y saldrían de garabato.
    expect(soloLatin1('Vodka Пшеничная')).toBe('Vodka')
    expect(soloLatin1('Salsa 辣椒 picante')).toBe('Salsa picante')
  })

  it('y recorta los bordes', () => {
    expect(soloLatin1('  Leche  ')).toBe('Leche')
    expect(soloLatin1('🎉 Fiesta 🎉')).toBe('Fiesta')
  })
})
