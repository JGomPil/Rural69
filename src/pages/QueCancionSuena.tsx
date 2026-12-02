import { JuegoDeMusica } from '../components/juegos/JuegoDeMusica'
import { CATEGORIAS, PREMIOS, cargaLasCanciones } from '../lib/juegos/canciones'

export function QueCancionSuena() {
  return (
    <JuegoDeMusica
      juego="quecancion"
      llave="rural69-quecancion"
      titulo="¿Qué canción suena?"
      lema="Pop y rock, del rock and roll a hoy, treinta segundos cada una."
      cosa="canción"
      cosas="canciones"
      // Media canción se saca en cuatro segundos: con sesenta sobraba medio
      // minuto de relleno, así que aquí el reloj entra más corto y las
      // partidas son más largas.
      segundosPorDefecto={30}
      rondasPorDefecto={15}
      carga={cargaLasCanciones}
      categorias={CATEGORIAS}
      premios={PREMIOS}
      comoVa={
        <>
          Suenan treinta segundos de una canción y se grita cuál es. La música sale por{' '}
          <strong>un solo móvil</strong> —el que esté al lado del altavoz—, y ese mismo destapa la
          solución y apunta a los que la sacaron, de uno en uno y cada uno con lo suyo: uno, dos o
          tres puntos. Nadie escribe nada.
        </>
      }
      comoSeJuega={
        <>
          <p>
            Suenan treinta segundos de una canción de pop o rock —del «Jailhouse Rock» a lo de este
            año— y{' '}
            <strong>se grita</strong>. Nadie escribe nada: el que pone la música hace de moderador,
            toca el nombre del que la ha sacado y a la siguiente.
          </p>
          <p>
            <strong>Primero se destapa y luego se apunta.</strong> Cuando cinco gritan cinco cosas a
            la vez, ni el que lleva el mando sabe quién dio en el clavo: para eso está el botón de{' '}
            <strong>«ver la solución»</strong>, que enseña la canción y el grupo con la ronda
            todavía abierta. Se mira, se discute con la prueba delante y entonces se da el punto.
          </p>
          <p>
            <strong>De uno a tres puntos, y los pones tú.</strong> Uno si sale el título{' '}
            <strong>o</strong> el grupo; dos si salen el título <strong>y</strong> el grupo; tres si
            además la canta o se levanta a bailarla. Se eligen al tocar el nombre del que acertó,
            que es la discusión que la mesa ya tenía a voces —«yo he dicho el grupo», «sí, pero no
            sabías cuál era»—, solo que ahora cuenta para el marcador.
          </p>
          <p>
            <strong>Y la pueden sacar varios.</strong> En el salón la gritan tres a la vez y no
            todos la gritan igual: uno suelta el título, otro el título y el grupo, y otro se
            levanta a bailarla. Se van apuntando uno a uno —cada uno con su nota— y la ronda se
            cierra cuando ya no queda nadie que reclame. Si te equivocas de nombre, se le quita con
            la cruz; y si alguien reclama que él también la cantaba, se toca su nombre y se le
            cambia la nota.
          </p>
          <p>
            <strong>El reloj no cierra la ronda.</strong> Cuando se acaba el tiempo la música se
            para y ya está: si alguien la saca entonces, se le apunta igual. La ronda la cierra el
            moderador, con el nombre del que acertó o con «no la sacó nadie». Con cinco o diez
            segundos la música es un fogonazo y la discusión viene después.
          </p>
          <p>
            <strong>Suena en un solo móvil</strong>, el que esté más cerca del altavoz. Diez
            teléfonos medio segundo desincronizados no es música, es ruido. Y si el que la lleva se
            va con el móvil en el bolsillo, cualquiera recoge el mando con «que suene aquí».
          </p>
          <p>
            <strong>Se elige qué puede sonar.</strong> Con más de seiscientas canciones, «de todo» es
            una tómbola donde al del heavy le toca Camilo Sesto, así que en la pantalla de montar
            partida se puede acotar el montón, y van en tres grupos: por estilo —rock, heavy y hard
            rock, pop y baile, rap y reguetón—, por época —una década cada una, de los 50 a hoy, sin
            huecos— y por idioma —en español, o españolas de toda la vida—. El estilo lo manda el
            grupo y no la canción, para que «rock» no saque la balada que la tienda tiene fichada
            como pop.
          </p>
          <p>
            El trozo lo elige la tienda, no nosotros: en una canción casi siempre cae el estribillo,
            que es justo lo que delata. Un tercio del repertorio es en español.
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
