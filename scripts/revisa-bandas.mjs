#!/usr/bin/env node
// =====================================================================
// Rural69 · Repasar el repertorio de bandas sonoras
// ---------------------------------------------------------------------
// El hermano de `revisa-canciones.mjs`, que llevaba meses solo: las 119
// pelis no se habían repasado nunca contra la tienda. Pregunta por los
// identificadores ya guardados —en tandas de 150, que `lookup` las
// admite, así que es una petición y no ciento diecinueve— y saca lo
// dudoso: otro autor, otro tema, un directo colado o la previsualización
// caída. Que una grabación desaparezca del catálogo es cuestión de
// tiempo, y hasta que esto existió solo se notaba jugando, con el
// silencio en mitad de la ronda.
//
// Una diferencia con el de canciones, y es la que importa: aquí el año
// de la ficha es el de LA PELÍCULA, no el del disco. Una banda sonora
// reeditada veinte años después no es un error, así que el año no se
// mira: avisaría en media lista y no diría nada.
//
//   node scripts/revisa-bandas.mjs          (solo lo dudoso)
//   node scripts/revisa-bandas.mjs --todas  (las ciento diecinueve)
// =====================================================================

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const AQUI = dirname(fileURLToPath(import.meta.url))
const bandas = JSON.parse(readFileSync(join(AQUI, '..', 'src', 'lib', 'juegos', 'bandas.json'), 'utf8'))

const limpia = (t) =>
  (t ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9ñ ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

// Por palabras enteras, igual que en los dos scripts que resuelven: un
// autor de nombre corto no puede darse por bueno dentro de otro.
const mismoNombre = (uno, otro) => ` ${uno} `.includes(` ${otro} `) || ` ${otro} `.includes(` ${uno} `)

// Lo que delata una versión que no es la del disco. Ojo: aquí NO va
// «symphony orchestra» ni «philharmonic», que media banda sonora la toca
// una orquesta y es la buena.
const RARAS = /\blive\b|en vivo|en directo|\(vivo\)|en concierto|remix|club mix|extended|\bdemo\b|acoustic|unplugged|karaoke|tribute|tributo|parod|8-?bit|lullaby|ringtone|re-?recorded|\bcover\b/i
// Lo mismo, menos «extended»: en el nombre del DISCO no delata nada. Media
// banda sonora se reedita como «Remastered Extended Version», y dentro está
// el tema de siempre —le pasa al de «El bueno, el feo y el malo»—.
const RARAS_DISCO = new RegExp(RARAS.source.replace('|extended', ''), 'i')

const tienda = new Map()
for (let i = 0; i < bandas.length; i += 150) {
  const trozo = bandas.slice(i, i + 150)
  const r = await fetch(`https://itunes.apple.com/lookup?id=${trozo.map((b) => b.id).join(',')}&country=ES`)
  if (!r.ok) {
    console.error(`La tienda no contesta (${r.status}). Prueba dentro de un rato.`)
    process.exit(1)
  }
  const datos = JSON.parse(await r.text())
  for (const x of datos.results ?? []) tienda.set(x.trackId, x)
  await new Promise((s) => setTimeout(s, 2000))
}

const todas = process.argv.includes('--todas')
let dudosas = 0
for (const b of bandas) {
  const t = tienda.get(b.id)
  const avisos = []
  if (!t) avisos.push('LA TIENDA YA NO LA TIENE')
  else {
    if (!mismoNombre(limpia(t.artistName), limpia(b.autor))) avisos.push(`otro autor: ${t.artistName}`)
    const pista = limpia((t.trackName ?? '').replace(/\s*[([][^)\]]*[)\]]\s*$/, ''))
    const tema = limpia(b.tema)
    if (!(pista === tema || pista.includes(tema) || tema.includes(pista))) avisos.push(`otro tema: ${t.trackName}`)
    // Solo lo que va entre paréntesis y el nombre del disco: un tema que
    // se llame «Live and Let Die» no es un directo.
    const entreParentesis = ((t.trackName ?? '').match(/[([][^)\]]*[)\]]/g) ?? []).join(' ')
    if (RARAS.test(entreParentesis) || RARAS_DISCO.test(t.collectionName ?? '')) avisos.push('¿versión rara?')
    if (!t.previewUrl) avisos.push('sin previsualización')
  }
  if (avisos.length > 0) dudosas++
  if (!todas && avisos.length === 0) continue
  const linea = `${(b.anyo + '').padEnd(5)} ${b.peli.slice(0, 32).padEnd(33)} ${b.tema.slice(0, 30).padEnd(31)}`
  console.log(avisos.length > 0 ? `⚠ ${linea} · ${avisos.join(' · ')}` : `  ${linea} → ${(t.trackName ?? '').slice(0, 34)}`)
}
console.log(`\n${bandas.length} bandas sonoras · ${dudosas} para mirar`)
