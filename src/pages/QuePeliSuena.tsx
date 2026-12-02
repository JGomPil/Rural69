import { JuegoDeMusica } from '../components/juegos/JuegoDeMusica'
import { cargaLasBandas } from '../lib/juegos/bandas'

export function QuePeliSuena() {
  return (
    <JuegoDeMusica
      juego="quepeli"
      llave="rural69-quepeli"
      titulo="¿Qué peli suena?"
      lema="Treinta segundos de banda sonora, y a ver quién la saca."
      cosa="película"
      cosas="películas"
      segundosPorDefecto={45}
      rondasPorDefecto={10}
      carga={cargaLasBandas}
      comoVa={
        <>
          Suenan treinta segundos de una banda sonora y se grita de qué película es. La música sale
          por <strong>un solo móvil</strong> —el que esté al lado del altavoz—, y ese mismo apunta
          quién la ha sacado. Nadie escribe nada.
        </>
      }
      comoSeJuega={
        <>
          <p>
            Suenan treinta segundos de una banda sonora —el tema de la película, no una versión— y{' '}
            <strong>se grita</strong>. Nadie escribe nada: el que pone la música hace de moderador,
            toca el nombre del que la ha sacado y a la siguiente.
          </p>
          <p>
            <strong>Suena en un solo móvil</strong>, el que esté más cerca del altavoz. Diez
            teléfonos medio segundo desincronizados no es música, es ruido. Quien modera juega
            igual: no ve nada que no oigan los demás hasta que se destapa. Y si se va con el móvil
            en el bolsillo, cualquiera recoge el mando con «que suene aquí».
          </p>
          <p>
            <strong>El reloj no cierra la ronda.</strong> Cuando se acaba el tiempo la música se
            para y ya está: la mesa sigue diciendo títulos, y si alguien la saca entonces se le
            apunta igual. La ronda la cierra el moderador, con el nombre del que acertó o con «no
            la sacó nadie».
          </p>
          <p>
            <strong>Y si no hay acuerdo, se destapa antes de apuntar.</strong> Cuando cuatro han
            dicho cuatro películas, con «ver la solución» sale cuál era con la ronda todavía
            abierta: se ve quién dio en el clavo y luego se le apunta el punto. Si la sacaron
            varios, se van tocando sus nombres uno a uno y se llevan un punto cada uno; la ronda se
            cierra al pasar a la siguiente.
          </p>
          <p>
            Lo que vale y lo que no lo decide la mesa, como en el salón de casa: «la de los piratas»
            cuenta si todo el mundo está de acuerdo.
          </p>
          <p>
            <strong>Y al acabar, las cuentas.</strong> Sale quién ganó, lo que se llevó cada uno y
            cuántas sacó, y la lista de las que no sacó nadie con su nombre y su año: que es lo
            primero que se pregunta cuando se apaga la música.
          </p>
          <p className="text-suave">
            La música son las previsualizaciones de la tienda de Apple, las mismas que suenan al
            mirar una canción antes de comprarla. No se guarda nada: el móvil que hace de altavoz va
            a buscarlas en el momento, así que hace falta internet.
          </p>
        </>
      }
    />
  )
}
