#!/usr/bin/env node
// =====================================================================
// Rural69 · El repertorio de «¿Qué canción suena?»
// ---------------------------------------------------------------------
// Lo mismo que `bandas-sonoras.mjs` pero con canciones de pop y rock de
// 1960 a hoy: la lista se escribe aquí a mano y el script la resuelve
// contra la tienda de Apple para quedarse con el identificador y la
// previsualización de 30 segundos, que es lo que suena en la partida.
//
// Las trampas de las canciones no son las de las bandas sonoras. Aquí lo
// que sale primero no es una orquesta de tributo: es la misma canción
// pero en directo, remezclada, en acústico, en maqueta o regrabada
// treinta años después por el único miembro que queda del grupo. Todas
// suenan parecidas en la ficha y ninguna es la que la gente conoce. Por
// eso el puntuador resta por «live», «remix», «demo», «acoustic» y
// compañía, y suma si el año de la grabación cuadra con el de la ficha:
// un remaster conserva el año original en los metadatos, una regrabación
// no. Lo que diga «Remastered» pasa, que es la misma cinta.
//
//   node scripts/canciones.mjs            (revisar en pantalla)
//   node scripts/canciones.mjs --escribe  (guardar el JSON)
//   node scripts/canciones.mjs --todo     (rehacerlo desde cero)
//
// La tienda corta a las cincuenta y pico peticiones por IP, así que esto
// va por oleadas: no reintenta, guarda lo resuelto sobre la marcha y
// sale con error mientras queden canciones, para que el bucle de fuera
// lo vuelva a llamar después de un descanso.
// =====================================================================

import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const AQUI = dirname(fileURLToPath(import.meta.url))
const DESTINO = join(AQUI, '..', 'src', 'lib', 'juegos', 'canciones.json')

// titulo/artista: qué buscar y qué se destapa · anyo: el del disco
// extra: lo que se añade a la búsqueda —el disco, normalmente— cuando con el
// título y el grupo la tienda devuelve antes quince versiones de otros
// alias: cómo la llama la gente, cuando no es el título de la ficha
const CANCIONES = [
  // --- Los sesenta ---------------------------------------------------
  { titulo: 'Stand by Me', artista: 'Ben E. King', anyo: 1961 },
  { titulo: "Can't Help Falling in Love", artista: 'Elvis Presley', anyo: 1961 },
  { titulo: 'Twist and Shout', artista: 'The Beatles', anyo: 1963 },
  { titulo: 'I Want to Hold Your Hand', artista: 'The Beatles', anyo: 1963 },
  { titulo: "Blowin' in the Wind", artista: 'Bob Dylan', anyo: 1963 },
  { titulo: "Surfin' U.S.A.", artista: 'The Beach Boys', anyo: 1963 },
  { titulo: 'The House of the Rising Sun', artista: 'The Animals', anyo: 1964 },
  { titulo: 'My Girl', artista: 'The Temptations', anyo: 1964 },
  { titulo: 'The Sound of Silence', artista: 'Simon & Garfunkel', anyo: 1964 },
  { titulo: 'Yesterday', artista: 'The Beatles', anyo: 1965 },
  { titulo: 'Like a Rolling Stone', artista: 'Bob Dylan', anyo: 1965 },
  { titulo: "(I Can't Get No) Satisfaction", artista: 'The Rolling Stones', anyo: 1965, alias: ['Satisfaction'] },
  { titulo: "California Dreamin'", artista: 'The Mamas & The Papas', anyo: 1965 },
  { titulo: 'Paint It Black', artista: 'The Rolling Stones', anyo: 1966 },
  { titulo: 'Good Vibrations', artista: 'The Beach Boys', anyo: 1966 },
  { titulo: 'Wouldn’t It Be Nice', artista: 'The Beach Boys', anyo: 1966 },
  { titulo: 'Light My Fire', artista: 'The Doors', anyo: 1967 },
  { titulo: 'Purple Haze', artista: 'Jimi Hendrix', anyo: 1967 },
  { titulo: 'A Whiter Shade of Pale', artista: 'Procol Harum', anyo: 1967 },
  { titulo: 'Respect', artista: 'Aretha Franklin', anyo: 1967 },
  { titulo: 'White Rabbit', artista: 'Jefferson Airplane', anyo: 1967 },
  { titulo: 'Brown Eyed Girl', artista: 'Van Morrison', anyo: 1967 },
  { titulo: 'Nights in White Satin', artista: 'The Moody Blues', anyo: 1967 },
  { titulo: 'Hey Jude', artista: 'The Beatles', anyo: 1968 },
  { titulo: 'Sympathy for the Devil', artista: 'The Rolling Stones', anyo: 1968 },
  { titulo: 'All Along the Watchtower', artista: 'Jimi Hendrix', anyo: 1968 },
  { titulo: 'Mrs. Robinson', artista: 'Simon & Garfunkel', anyo: 1968 },
  { titulo: 'Born to Be Wild', artista: 'Steppenwolf', anyo: 1968 },
  { titulo: 'I Heard It Through the Grapevine', artista: 'Marvin Gaye', anyo: 1968 },
  { titulo: 'Here Comes the Sun', artista: 'The Beatles', anyo: 1969 },
  { titulo: 'Come Together', artista: 'The Beatles', anyo: 1969 },
  { titulo: 'Whole Lotta Love', artista: 'Led Zeppelin', anyo: 1969 },
  { titulo: 'Space Oddity', artista: 'David Bowie', anyo: 1969 },
  { titulo: 'Suspicious Minds', artista: 'Elvis Presley', anyo: 1969 },
  { titulo: 'Proud Mary', artista: 'Creedence Clearwater Revival', anyo: 1969 },
  { titulo: 'Fortunate Son', artista: 'Creedence Clearwater Revival', anyo: 1969 },
  { titulo: 'Black Is Black', artista: 'Los Bravos', anyo: 1966 },
  { titulo: 'Yo soy aquel', artista: 'Raphael', anyo: 1966 },
  { titulo: 'Mi gran noche', artista: 'Raphael', anyo: 1967 },
  { titulo: 'La, la, la', artista: 'Massiel', anyo: 1968 },
  { titulo: 'Flamenco', artista: 'Los Brincos', anyo: 1964 },
  { titulo: 'El baúl de los recuerdos', artista: 'Karina', anyo: 1969 },
  { titulo: 'Soy rebelde', artista: 'Jeanette', anyo: 1971 },
  { titulo: 'Un rayo de sol', artista: 'Los Diablos', anyo: 1970 },
  { titulo: 'Eres tú', artista: 'Mocedades', anyo: 1973, extra: 'Mocedades 1973' },
  { titulo: 'Un beso y una flor', artista: 'Nino Bravo', anyo: 1972 },
  { titulo: 'Libre', artista: 'Nino Bravo', anyo: 1972 },
  { titulo: 'Mediterráneo', artista: 'Joan Manuel Serrat', anyo: 1971 },
  // --- Los setenta ---------------------------------------------------
  { titulo: 'Let It Be', artista: 'The Beatles', anyo: 1970 },
  { titulo: 'Bridge Over Troubled Water', artista: 'Simon & Garfunkel', anyo: 1970 },
  { titulo: 'Layla', artista: 'Derek & The Dominos', anyo: 1970 },
  { titulo: 'Paranoid', artista: 'Black Sabbath', anyo: 1970 },
  { titulo: 'Your Song', artista: 'Elton John', anyo: 1970 },
  { titulo: 'Imagine', artista: 'John Lennon', anyo: 1971 },
  { titulo: 'Stairway to Heaven', artista: 'Led Zeppelin', anyo: 1971 },
  { titulo: 'American Pie', artista: 'Don McLean', anyo: 1971 },
  { titulo: 'Life on Mars?', artista: 'David Bowie', anyo: 1971 },
  { titulo: "What's Going On", artista: 'Marvin Gaye', anyo: 1971 },
  { titulo: 'Smoke On the Water', artista: 'Deep Purple', anyo: 1972 },
  { titulo: "Rocket Man (I Think It's Going to Be a Long, Long Time)", artista: 'Elton John', anyo: 1972, alias: ['Rocket Man'] },
  { titulo: 'Starman', artista: 'David Bowie', anyo: 1972 },
  { titulo: 'Superstition', artista: 'Stevie Wonder', anyo: 1972 },
  { titulo: 'School’s Out', artista: 'Alice Cooper', anyo: 1972 },
  { titulo: 'Piano Man', artista: 'Billy Joel', anyo: 1973 },
  { titulo: 'Dream On', artista: 'Aerosmith', anyo: 1973 },
  { titulo: 'Free Bird', artista: 'Lynyrd Skynyrd', anyo: 1973 },
  { titulo: 'Money', artista: 'Pink Floyd', anyo: 1973 },
  { titulo: 'Sweet Home Alabama', artista: 'Lynyrd Skynyrd', anyo: 1974 },
  { titulo: 'No Woman No Cry', artista: 'Bob Marley & The Wailers', anyo: 1974 },
  { titulo: 'Waterloo', artista: 'ABBA', anyo: 1974 },
  { titulo: 'Walk This Way', artista: 'Aerosmith', anyo: 1975 },
  { titulo: 'Born to Run', artista: 'Bruce Springsteen', anyo: 1975 },
  { titulo: 'Wish You Were Here', artista: 'Pink Floyd', anyo: 1975 },
  { titulo: 'Hotel California', artista: 'Eagles', anyo: 1976 },
  { titulo: 'Dancing Queen', artista: 'ABBA', anyo: 1976 },
  { titulo: 'More Than a Feeling', artista: 'Boston', anyo: 1976 },
  { titulo: 'Carry On Wayward Son', artista: 'Kansas', anyo: 1976 },
  { titulo: 'Anarchy In the U.K.', artista: 'Sex Pistols', anyo: 1976 },
  { titulo: 'We Will Rock You', artista: 'Queen', anyo: 1977 },
  { titulo: 'We Are the Champions', artista: 'Queen', anyo: 1977 },
  { titulo: '"Heroes"', artista: 'David Bowie', anyo: 1977, alias: ['Heroes'] },
  { titulo: 'I Will Survive', artista: 'Gloria Gaynor', anyo: 1978 },
  { titulo: 'Y.M.C.A.', artista: 'Village People', anyo: 1978 },
  { titulo: 'September', artista: 'Earth, Wind & Fire', anyo: 1978 },
  { titulo: 'Le Freak', artista: 'Chic', anyo: 1978 },
  { titulo: 'Rasputin', artista: 'Boney M.', anyo: 1978 },
  { titulo: 'London Calling', artista: 'The Clash', anyo: 1979 },
  { titulo: 'Highway to Hell', artista: 'AC/DC', anyo: 1979 },
  { titulo: 'Comfortably Numb', artista: 'Pink Floyd', anyo: 1979 },
  { titulo: 'Another Brick In the Wall', artista: 'Pink Floyd', anyo: 1979 },
  { titulo: 'Heart of Glass', artista: 'Blondie', anyo: 1979 },
  { titulo: "Don't Stop Me Now", artista: 'Queen', anyo: 1979 },
  { titulo: "Rapper's Delight", artista: 'The Sugarhill Gang', anyo: 1979 },
  { titulo: 'Vivir así es morir de amor', artista: 'Camilo Sesto', anyo: 1978 },
  { titulo: 'Te estoy amando locamente', artista: 'Las Grecas', anyo: 1974 },
  { titulo: 'Libertad sin ira', artista: 'Jarcha', anyo: 1976 },
  { titulo: 'Mi querida España', artista: 'Cecilia', anyo: 1975, extra: 'Un Ramito de Violetas' },
  { titulo: 'Abre la puerta', artista: 'Triana', anyo: 1975 },
  { titulo: 'Quiero ser libre', artista: 'Los Chichos', anyo: 1974 },
  { titulo: '¿Qué hace una chica como tú en un sitio como este?', artista: 'Burning', anyo: 1978 },
  { titulo: 'Salta!', artista: 'Tequila', anyo: 1979 },
  { titulo: 'Al alba', artista: 'Luis Eduardo Aute', anyo: 1978 },
  { titulo: 'Para la libertad', artista: 'Joan Manuel Serrat', anyo: 1972 },
  { titulo: 'La puerta de Alcalá', artista: 'Víctor Manuel', anyo: 1986 },
  { titulo: 'Entre dos aguas', artista: 'Paco de Lucía', anyo: 1973 },
  { titulo: 'Soy un truhán, soy un señor', artista: 'Julio Iglesias', anyo: 1976 },
  { titulo: 'Como una ola', artista: 'Rocío Jurado', anyo: 1981 },
  { titulo: 'Bienvenidos', artista: 'Miguel Ríos', anyo: 1982 },
  { titulo: 'Mi carro', artista: 'Manolo Escobar', anyo: 1969 },
  // --- Los ochenta ---------------------------------------------------
  { titulo: 'Another One Bites the Dust', artista: 'Queen', anyo: 1980 },
  { titulo: 'Back In Black', artista: 'AC/DC', anyo: 1980 },
  { titulo: 'Love Will Tear Us Apart', artista: 'Joy Division', anyo: 1980 },
  { titulo: 'Call Me', artista: 'Blondie', anyo: 1980 },
  { titulo: 'In the Air Tonight', artista: 'Phil Collins', anyo: 1981 },
  { titulo: 'Under Pressure', artista: 'Queen & David Bowie', anyo: 1981 },
  { titulo: "Don't Stop Believin'", artista: 'Journey', anyo: 1981 },
  { titulo: 'Tainted Love', artista: 'Soft Cell', anyo: 1981 },
  { titulo: "Just Can't Get Enough", artista: 'Depeche Mode', anyo: 1981 },
  { titulo: 'Africa', artista: 'TOTO', anyo: 1982 },
  { titulo: 'Should I Stay or Should I Go', artista: 'The Clash', anyo: 1982 },
  { titulo: 'Billie Jean', artista: 'Michael Jackson', anyo: 1982 },
  { titulo: 'Beat It', artista: 'Michael Jackson', anyo: 1982 },
  { titulo: 'Thriller', artista: 'Michael Jackson', anyo: 1982 },
  { titulo: 'Every Breath You Take', artista: 'The Police', anyo: 1983 },
  { titulo: 'Sweet Dreams (Are Made of This)', artista: 'Eurythmics', anyo: 1983 },
  { titulo: 'Blue Monday', artista: 'New Order', anyo: 1983 },
  { titulo: 'Girls Just Want to Have Fun', artista: 'Cyndi Lauper', anyo: 1983 },
  { titulo: 'Time After Time', artista: 'Cyndi Lauper', anyo: 1983 },
  { titulo: 'Total Eclipse of the Heart', artista: 'Bonnie Tyler', anyo: 1983 },
  { titulo: 'Relax', artista: 'Frankie Goes to Hollywood', anyo: 1983 },
  { titulo: 'Holiday', artista: 'Madonna', anyo: 1983 },
  { titulo: 'Like a Virgin', artista: 'Madonna', anyo: 1984 },
  { titulo: 'Careless Whisper', artista: 'George Michael', anyo: 1984 },
  { titulo: 'Wake Me Up Before You Go-Go', artista: 'Wham!', anyo: 1984 },
  { titulo: 'Last Christmas', artista: 'Wham!', anyo: 1984 },
  { titulo: 'Jump', artista: 'Van Halen', anyo: 1984 },
  { titulo: 'When Doves Cry', artista: 'Prince', anyo: 1984 },
  { titulo: 'Purple Rain', artista: 'Prince', anyo: 1984 },
  { titulo: 'Take On Me', artista: 'a-ha', anyo: 1985 },
  { titulo: 'West End Girls', artista: 'Pet Shop Boys', anyo: 1985 },
  { titulo: 'Material Girl', artista: 'Madonna', anyo: 1985 },
  { titulo: 'Livin’ On a Prayer', artista: 'Bon Jovi', anyo: 1986 },
  { titulo: 'You Give Love a Bad Name', artista: 'Bon Jovi', anyo: 1986 },
  { titulo: 'The Final Countdown', artista: 'Europe', anyo: 1986 },
  { titulo: 'Walk Like an Egyptian', artista: 'The Bangles', anyo: 1986 },
  { titulo: 'Sledgehammer', artista: 'Peter Gabriel', anyo: 1986 },
  { titulo: 'Sweet Child O’ Mine', artista: "Guns N' Roses", anyo: 1987 },
  { titulo: 'Welcome to the Jungle', artista: "Guns N' Roses", anyo: 1987 },
  { titulo: 'With or Without You', artista: 'U2', anyo: 1987 },
  { titulo: 'Where the Streets Have No Name', artista: 'U2', anyo: 1987 },
  { titulo: 'Faith', artista: 'George Michael', anyo: 1987 },
  { titulo: 'La Bamba', artista: 'Los Lobos', anyo: 1987, esp: true },
  { titulo: 'I Wanna Dance With Somebody (Who Loves Me)', artista: 'Whitney Houston', anyo: 1987 },
  { titulo: 'Sign o’ the Times', artista: 'Prince', anyo: 1987 },
  { titulo: 'Personal Jesus', artista: 'Depeche Mode', anyo: 1989 },
  { titulo: 'Like a Prayer', artista: 'Madonna', anyo: 1989 },
  { titulo: 'Another Day In Paradise', artista: 'Phil Collins', anyo: 1989 },
  // --- Los ochenta, en español --------------------------------------
  { titulo: 'La chica de ayer', artista: 'Nacha Pop', anyo: 1980 },
  { titulo: 'Enamorado de la moda juvenil', artista: 'Radio Futura', anyo: 1980 },
  { titulo: 'Déjame', artista: 'Los Secretos', anyo: 1981 },
  { titulo: 'Los rockeros van al infierno', artista: 'Barón Rojo', anyo: 1981 },
  { titulo: 'Cadillac solitario', artista: 'Loquillo y Trogloditas', anyo: 1983 },
  { titulo: 'No controles', artista: 'Olé Olé', anyo: 1983 },
  { titulo: 'Escuela de calor', artista: 'Radio Futura', anyo: 1984 },
  { titulo: 'Lobo hombre en París', artista: 'La Unión', anyo: 1984 },
  { titulo: 'No mires a los ojos de la gente', artista: 'Golpes Bajos', anyo: 1983 },
  { titulo: 'Devuélveme a mi chica', artista: 'Hombres G', anyo: 1985, alias: ['Sufre mamón'] },
  { titulo: 'Venezia', artista: 'Hombres G', anyo: 1986 },
  { titulo: 'Agradecido', artista: 'Rosendo', anyo: 1985 },
  { titulo: 'Cien gaviotas', artista: 'Duncan Dhu', anyo: 1986, alias: ['100 gaviotas'] },
  { titulo: 'En algún lugar', artista: 'Duncan Dhu', anyo: 1987 },
  { titulo: 'A quién le importa', artista: 'Alaska y Dinarama', anyo: 1986 },
  { titulo: 'Ni tú ni nadie', artista: 'Alaska y Dinarama', anyo: 1984 },
  { titulo: 'Hijo de la luna', artista: 'Mecano', anyo: 1986 },
  { titulo: 'Me colé en una fiesta', artista: 'Mecano', anyo: 1982 },
  { titulo: 'Mujer contra mujer', artista: 'Mecano', anyo: 1988 },
  { titulo: 'Maquillaje', artista: 'Mecano', anyo: 1982 },
  { titulo: 'Camino Soria', artista: 'Gabinete Caligari', anyo: 1987 },
  { titulo: 'Insurrección', artista: 'El Último de la Fila', anyo: 1986 },
  { titulo: 'Resistiré', artista: 'Dúo Dinámico', anyo: 1988 },
  { titulo: 'Sin aliento', artista: 'Danza Invisible', anyo: 1988 },
  { titulo: 'Mi agüita amarilla', artista: 'Los Toreros Muertos', anyo: 1986 },
  // --- Los noventa ---------------------------------------------------
  { titulo: 'Smells Like Teen Spirit', artista: 'Nirvana', anyo: 1991 },
  { titulo: 'Come As You Are', artista: 'Nirvana', anyo: 1991 },
  { titulo: 'Enter Sandman', artista: 'Metallica', anyo: 1991 },
  { titulo: 'Nothing Else Matters', artista: 'Metallica', anyo: 1991 },
  { titulo: 'Losing My Religion', artista: 'R.E.M.', anyo: 1991 },
  { titulo: 'Under the Bridge', artista: 'Red Hot Chili Peppers', anyo: 1991 },
  { titulo: 'Give It Away', artista: 'Red Hot Chili Peppers', anyo: 1991 },
  { titulo: 'Alive', artista: 'Pearl Jam', anyo: 1991 },
  { titulo: 'Even Flow', artista: 'Pearl Jam', anyo: 1991 },
  { titulo: 'Thunderstruck', artista: 'AC/DC', anyo: 1990 },
  { titulo: 'Enjoy the Silence', artista: 'Depeche Mode', anyo: 1990 },
  { titulo: 'Nothing Compares 2 U', artista: "Sinéad O'Connor", anyo: 1990 },
  // De Radiohead la tienda española no vende el «Creep» del disco, solo el
  // acústico del EP y una pila de versiones. Y no es la mentira de la
  // previsualización: el «Pablo Honey» no existe en la tienda de España,
  // preguntado por el disco entero. Es un hueco del catálogo, así que el
  // «Creep» sigue en la lista y sigue siendo el único fallo de cada
  // vuelta. Esta sí está.
  { titulo: 'Karma Police', artista: 'Radiohead', anyo: 1997 },
  { titulo: 'Everybody Hurts', artista: 'R.E.M.', anyo: 1992 },
  // De Rage Against the Machine la tienda española solo tiene los directos
  // de México del 99, así que se quedan fuera: lo que suena tiene que ser la
  // grabación que conoce la gente, no un bootleg con el público encima.
  { titulo: "Cryin'", artista: 'Aerosmith', anyo: 1993 },
  { titulo: 'Tears In Heaven', artista: 'Eric Clapton', anyo: 1992 },
  { titulo: "What's Up?", artista: '4 Non Blondes', anyo: 1992 },
  { titulo: 'Jump Around', artista: 'House of Pain', anyo: 1992 },
  { titulo: 'Linger', artista: 'The Cranberries', anyo: 1993 },
  { titulo: 'Mr. Jones', artista: 'Counting Crows', anyo: 1993 },
  { titulo: 'Are You Gonna Go My Way', artista: 'Lenny Kravitz', anyo: 1993 },
  { titulo: 'Zombie', artista: 'The Cranberries', anyo: 1994 },
  { titulo: 'Black Hole Sun', artista: 'Soundgarden', anyo: 1994 },
  { titulo: 'Basket Case', artista: 'Green Day', anyo: 1994 },
  { titulo: 'When I Come Around', artista: 'Green Day', anyo: 1994 },
  { titulo: 'Self Esteem', artista: 'The Offspring', anyo: 1994 },
  { titulo: 'Hallelujah', artista: 'Jeff Buckley', anyo: 1994 },
  { titulo: 'Sabotage', artista: 'Beastie Boys', anyo: 1994 },
  { titulo: 'Waterfalls', artista: 'TLC', anyo: 1994 },
  { titulo: 'Wonderwall', artista: 'Oasis', anyo: 1995 },
  { titulo: 'Common People', artista: 'Pulp', anyo: 1995 },
  { titulo: "Gangsta's Paradise", artista: 'Coolio', anyo: 1995 },
  { titulo: 'California Love', artista: '2Pac', anyo: 1995 },
  { titulo: 'Insomnia', artista: 'Faithless', anyo: 1995 },
  { titulo: "Don't Look Back In Anger", artista: 'Oasis', anyo: 1996 },
  { titulo: 'Wannabe', artista: 'Spice Girls', anyo: 1996 },
  { titulo: 'Firestarter', artista: 'The Prodigy', anyo: 1996 },
  { titulo: 'Loser', artista: 'Beck', anyo: 1994 },
  { titulo: 'Bitter Sweet Symphony', artista: 'The Verve', anyo: 1997 },
  { titulo: 'Song 2', artista: 'Blur', anyo: 1997 },
  { titulo: 'Everlong', artista: 'Foo Fighters', anyo: 1997 },
  { titulo: 'Around the World', artista: 'Daft Punk', anyo: 1997 },
  { titulo: 'Torn', artista: 'Natalie Imbruglia', anyo: 1997 },
  { titulo: 'No Surprises', artista: 'Radiohead', anyo: 1997 },
  { titulo: 'Barbie Girl', artista: 'Aqua', anyo: 1997 },
  { titulo: '...Baby One More Time', artista: 'Britney Spears', anyo: 1998 },
  { titulo: 'Believe', artista: 'Cher', anyo: 1998 },
  { titulo: 'Iris', artista: 'The Goo Goo Dolls', anyo: 1998 },
  { titulo: 'I Want It That Way', artista: 'Backstreet Boys', anyo: 1999 },
  { titulo: 'Smooth', artista: 'Santana', anyo: 1999 },
  { titulo: 'Californication', artista: 'Red Hot Chili Peppers', anyo: 1999 },
  { titulo: 'Learn to Fly', artista: 'Foo Fighters', anyo: 1999 },
  // --- Los noventa, en español --------------------------------------
  { titulo: 'Entre dos tierras', artista: 'Héroes del Silencio', anyo: 1990 },
  { titulo: 'Maldito duende', artista: 'Héroes del Silencio', anyo: 1990 },
  { titulo: 'Un año de amor', artista: 'Luz Casal', anyo: 1991 },
  { titulo: '20 de abril', artista: 'Celtas Cortos', anyo: 1991 },
  { titulo: 'Chiquilla', artista: 'Seguridad Social', anyo: 1991 },
  { titulo: 'Macarena', artista: 'Los del Río', anyo: 1993 },
  { titulo: 'Sin documentos', artista: 'Los Rodríguez', anyo: 1993 },
  { titulo: 'No dudaría', artista: 'Antonio Flores', anyo: 1995 },
  { titulo: 'La flaca', artista: 'Jarabe de Palo', anyo: 1996 },
  { titulo: 'A fuego lento', artista: 'Rosana', anyo: 1996 },
  { titulo: 'Lo echamos a suertes', artista: 'Ella Baila Sola', anyo: 1996 },
  { titulo: 'Qué puedo hacer', artista: 'Los Planetas', anyo: 1996 },
  { titulo: 'So payaso', artista: 'Extremoduro', anyo: 1996 },
  { titulo: 'Corazón partío', artista: 'Alejandro Sanz', anyo: 1997 },
  { titulo: 'Flaca', artista: 'Andrés Calamaro', anyo: 1997 },
  { titulo: 'Devil Came to Me', artista: 'Dover', anyo: 1997 },
  { titulo: 'Molinos de viento', artista: 'Mägo de Oz', anyo: 1998, extra: 'La leyenda de la Mancha' },
  { titulo: 'Cuéntame al oído', artista: 'La Oreja de Van Gogh', anyo: 1998 },
  { titulo: 'Clavado en un bar', artista: 'Maná', anyo: 1997 },
  { titulo: 'La raja de tu falda', artista: 'Estopa', anyo: 1999 },
  { titulo: 'El sitio de mi recreo', artista: 'Antonio Vega', anyo: 1992 },
  { titulo: 'Y sin embargo', artista: 'Joaquín Sabina', anyo: 1996 },
  { titulo: 'Y nos dieron las diez', artista: 'Joaquín Sabina', anyo: 1992 },
  { titulo: '19 días y 500 noches', artista: 'Joaquín Sabina', anyo: 1999 },
  { titulo: 'La del pirata cojo', artista: 'Joaquín Sabina', anyo: 1990 },
  // --- Los dos mil ---------------------------------------------------
  { titulo: 'Yellow', artista: 'Coldplay', anyo: 2000 },
  { titulo: 'Beautiful Day', artista: 'U2', anyo: 2000 },
  { titulo: 'In the End', artista: 'Linkin Park', anyo: 2000 },
  { titulo: 'The Real Slim Shady', artista: 'Eminem', anyo: 2000 },
  { titulo: 'Rock DJ', artista: 'Robbie Williams', anyo: 2000 },
  { titulo: 'Last Nite', artista: 'The Strokes', anyo: 2001 },
  { titulo: 'Clint Eastwood', artista: 'Gorillaz', anyo: 2001, extra: 'Gorillaz' },
  { titulo: 'Chop Suey!', artista: 'System of a Down', anyo: 2001 },
  { titulo: 'Whenever, Wherever', artista: 'Shakira', anyo: 2001, alias: ['Suerte'] },
  { titulo: 'Clocks', artista: 'Coldplay', anyo: 2002 },
  { titulo: 'Lose Yourself', artista: 'Eminem', anyo: 2002 },
  { titulo: 'By the Way', artista: 'Red Hot Chili Peppers', anyo: 2002 },
  { titulo: 'A Dios le pido', artista: 'Juanes', anyo: 2002 },
  { titulo: 'Seven Nation Army', artista: 'The White Stripes', anyo: 2003 },
  { titulo: 'Hey Ya!', artista: 'OutKast', anyo: 2003 },
  { titulo: 'In da Club', artista: '50 Cent', anyo: 2003 },
  { titulo: 'Crazy In Love', artista: 'Beyoncé', anyo: 2003, extra: 'Dangerously in Love' },
  { titulo: 'Toxic', artista: 'Britney Spears', anyo: 2003 },
  { titulo: 'Numb', artista: 'Linkin Park', anyo: 2003 },
  { titulo: 'Bring Me to Life', artista: 'Evanescence', anyo: 2003 },
  { titulo: 'Maps', artista: 'Yeah Yeah Yeahs', anyo: 2003 },
  { titulo: 'Where Is the Love?', artista: 'The Black Eyed Peas', anyo: 2003 },
  { titulo: 'Are You Gonna Be My Girl', artista: 'Jet', anyo: 2003 },
  { titulo: 'Mad World', artista: 'Michael Andrews & Gary Jules', anyo: 2003 },
  { titulo: 'Mr. Brightside', artista: 'The Killers', anyo: 2004 },
  { titulo: 'Somebody Told Me', artista: 'The Killers', anyo: 2004 },
  { titulo: 'Take Me Out', artista: 'Franz Ferdinand', anyo: 2004 },
  // Del «American Idiot» la tienda vende estas dos y no las otras.
  { titulo: 'Holiday', artista: 'Green Day', anyo: 2004 },
  { titulo: 'Wake Me Up When September Ends', artista: 'Green Day', anyo: 2004 },
  { titulo: 'Vertigo', artista: 'U2', anyo: 2004 },
  { titulo: 'Feel Good Inc.', artista: 'Gorillaz', anyo: 2005 },
  { titulo: 'Fix You', artista: 'Coldplay', anyo: 2005, extra: 'X&Y' },
  { titulo: 'I Bet You Look Good On the Dancefloor', artista: 'Arctic Monkeys', anyo: 2005 },
  { titulo: 'Dakota', artista: 'Stereophonics', anyo: 2005 },
  { titulo: 'Rehab', artista: 'Amy Winehouse', anyo: 2006 },
  { titulo: 'Back to Black', artista: 'Amy Winehouse', anyo: 2006 },
  { titulo: 'Chasing Cars', artista: 'Snow Patrol', anyo: 2006 },
  { titulo: "Hips Don't Lie", artista: 'Shakira', anyo: 2006 },
  { titulo: 'Dani California', artista: 'Red Hot Chili Peppers', anyo: 2006 },
  { titulo: 'Umbrella', artista: 'Rihanna', anyo: 2007 },
  { titulo: 'Apologize', artista: 'Timbaland', anyo: 2007 },
  { titulo: 'Fluorescent Adolescent', artista: 'Arctic Monkeys', anyo: 2007 },
  { titulo: 'Valerie', artista: 'Mark Ronson', anyo: 2007, extra: 'Amy Winehouse' },
  { titulo: 'Low', artista: 'Flo Rida', anyo: 2007 },
  { titulo: 'Viva La Vida', artista: 'Coldplay', anyo: 2008, alias: ['Viva la vida'] },
  { titulo: 'Sex On Fire', artista: 'Kings of Leon', anyo: 2008 },
  { titulo: 'Use Somebody', artista: 'Kings of Leon', anyo: 2008 },
  { titulo: 'Poker Face', artista: 'Lady Gaga', anyo: 2008 },
  { titulo: 'Just Dance', artista: 'Lady Gaga', anyo: 2008 },
  { titulo: 'I Kissed a Girl', artista: 'Katy Perry', anyo: 2008 },
  { titulo: 'Single Ladies (Put a Ring On It)', artista: 'Beyoncé', anyo: 2008 },
  { titulo: 'Paper Planes', artista: 'M.I.A.', anyo: 2008 },
  { titulo: 'Love Story', artista: 'Taylor Swift', anyo: 2008 },
  { titulo: 'Chasing Pavements', artista: 'Adele', anyo: 2008 },
  { titulo: 'I Gotta Feeling', artista: 'The Black Eyed Peas', anyo: 2009 },
  { titulo: 'Bad Romance', artista: 'Lady Gaga', anyo: 2009 },
  { titulo: 'Empire State of Mind', artista: 'JAY-Z', anyo: 2009 },
  // --- Los dos mil, en español --------------------------------------
  { titulo: 'La playa', artista: 'La Oreja de Van Gogh', anyo: 2000 },
  { titulo: 'Rosas', artista: 'La Oreja de Van Gogh', anyo: 2003 },
  { titulo: 'Tu calorro', artista: 'Estopa', anyo: 2000 },
  { titulo: 'Soldadito marinero', artista: 'Fito y Fitipaldis', anyo: 2001, extra: 'Los sueños locos' },
  { titulo: 'Aserejé', artista: 'Las Ketchup', anyo: 2002, extra: 'Hijas del Tomate' },
  { titulo: 'Por la boca vive el pez', artista: 'Fito y Fitipaldis', anyo: 2006, extra: 'Por la boca vive el pez' },
  { titulo: 'Sin ti no soy nada', artista: 'Amaral', anyo: 2002 },
  { titulo: 'Te necesito', artista: 'Amaral', anyo: 2002 },
  { titulo: 'Zapatillas', artista: 'El Canto del Loco', anyo: 2003 },
  { titulo: 'Puede ser', artista: 'El Canto del Loco', anyo: 2002, extra: 'A Contracorriente' },
  { titulo: 'Ella', artista: 'Bebe', anyo: 2003, extra: 'Pafuera Telarañas' },
  { titulo: 'Pokito a poko', artista: 'Chambao', anyo: 2005 },
  { titulo: 'Estrella polar', artista: 'Pereza', anyo: 2005 },
  { titulo: 'Princesas', artista: 'Pereza', anyo: 2005 },
  { titulo: 'Caminando por la vida', artista: 'Melendi', anyo: 2005 },
  { titulo: 'Bonito', artista: 'Jarabe de Palo', anyo: 2003 },
  { titulo: 'Ciudad de los gitanos', artista: 'Marea', anyo: 2004 },
  { titulo: 'Copenhague', artista: 'Vetusta Morla', anyo: 2008 },
  { titulo: 'Tenía tanto que darte', artista: 'Nena Daconte', anyo: 2008 },
  { titulo: 'Club de fans de John Boy', artista: 'Love of Lesbian', anyo: 2009 },
  { titulo: 'Moving', artista: 'Macaco', anyo: 2009 },
  { titulo: 'La tortura', artista: 'Shakira', anyo: 2005, esp: true },
  { titulo: 'Labios compartidos', artista: 'Maná', anyo: 2006 },
  { titulo: 'Me enamora', artista: 'Juanes', anyo: 2007 },
  // --- Rock del de siempre -------------------------------------------
  // Faltaba melena. Lo de arriba sale por décadas porque así se ve si una
  // está vacía; esto va aparte a propósito, que es una tanda entera de
  // rock duro, heavy y grunge metida después de jugar unas cuantas
  // partidas y echarlo en falta.
  { titulo: 'Immigrant Song', artista: 'Led Zeppelin', anyo: 1970 },
  { titulo: 'Rock and Roll', artista: 'Led Zeppelin', anyo: 1971 },
  { titulo: 'Kashmir', artista: 'Led Zeppelin', anyo: 1975 },
  { titulo: 'Master of Puppets', artista: 'Metallica', anyo: 1986 },
  { titulo: 'One', artista: 'Metallica', anyo: 1988, extra: 'And Justice for All' },
  { titulo: 'The Unforgiven', artista: 'Metallica', anyo: 1991 },
  { titulo: 'Paradise City', artista: "Guns N' Roses", anyo: 1987 },
  { titulo: 'November Rain', artista: "Guns N' Roses", anyo: 1991 },
  { titulo: 'You Shook Me All Night Long', artista: 'AC/DC', anyo: 1980 },
  { titulo: 'Iron Man', artista: 'Black Sabbath', anyo: 1970, extra: 'Paranoid' },
  { titulo: 'War Pigs', artista: 'Black Sabbath', anyo: 1970, extra: 'Paranoid' },
  { titulo: 'Highway Star', artista: 'Deep Purple', anyo: 1972 },
  { titulo: 'Run to the Hills', artista: 'Iron Maiden', anyo: 1982 },
  { titulo: 'The Trooper', artista: 'Iron Maiden', anyo: 1983 },
  { titulo: 'Breaking the Law', artista: 'Judas Priest', anyo: 1980 },
  { titulo: 'Ace of Spades', artista: 'Motörhead', anyo: 1980 },
  { titulo: 'Crazy Train', artista: 'Ozzy Osbourne', anyo: 1980, extra: 'Blizzard of Ozz' },
  { titulo: 'Holy Diver', artista: 'Dio', anyo: 1983 },
  { titulo: 'Rock You Like a Hurricane', artista: 'Scorpions', anyo: 1984, extra: 'Love at First Sting' },
  { titulo: 'Still Loving You', artista: 'Scorpions', anyo: 1984, extra: 'Love at First Sting' },
  { titulo: 'Wind of Change', artista: 'Scorpions', anyo: 1990 },
  { titulo: 'Pour Some Sugar on Me', artista: 'Def Leppard', anyo: 1987 },
  { titulo: 'Here I Go Again', artista: 'Whitesnake', anyo: 1987 },
  { titulo: "We're Not Gonna Take It", artista: 'Twisted Sister', anyo: 1984 },
  { titulo: 'Eye of the Tiger', artista: 'Survivor', anyo: 1982 },
  { titulo: 'Kickstart My Heart', artista: 'Mötley Crüe', anyo: 1989 },
  { titulo: '18 and Life', artista: 'Skid Row', anyo: 1989 },
  { titulo: 'More Than Words', artista: 'Extreme', anyo: 1990 },
  { titulo: "It's My Life", artista: 'Bon Jovi', anyo: 2000 },
  { titulo: 'Sultans of Swing', artista: 'Dire Straits', anyo: 1978, extra: '1978' },
  { titulo: 'Money for Nothing', artista: 'Dire Straits', anyo: 1985 },
  { titulo: 'The Boys Are Back in Town', artista: 'Thin Lizzy', anyo: 1976 },
  { titulo: 'Sunshine of Your Love', artista: 'Cream', anyo: 1967 },
  { titulo: 'My Generation', artista: 'The Who', anyo: 1965 },
  { titulo: "Baba O'Riley", artista: 'The Who', anyo: 1971, alias: ['Teenage Wasteland'] },
  { titulo: 'You Really Got Me', artista: 'The Kinks', anyo: 1964 },
  { titulo: 'Get It On', artista: 'T. Rex', anyo: 1971, alias: ['Bang a Gong'] },
  { titulo: '(Don\'t Fear) The Reaper', artista: 'Blue Öyster Cult', anyo: 1976 },
  { titulo: 'Barracuda', artista: 'Heart', anyo: 1977 },
  { titulo: 'All Right Now', artista: 'Free', anyo: 1970 },
  { titulo: "I Love Rock 'n' Roll", artista: 'Joan Jett & The Blackhearts', anyo: 1982 },
  { titulo: 'Rebel Yell', artista: 'Billy Idol', anyo: 1983 },
  { titulo: "Summer of '69", artista: 'Bryan Adams', anyo: 1984 },
  // --- Grunge y lo que vino detrás -----------------------------------
  // De Alice In Chains la tienda española solo tiene «Man in the Box» en
  // directo, así que suena la del «Dirt», que además es la de la peli.
  { titulo: 'Would?', artista: 'Alice In Chains', anyo: 1992 },
  { titulo: 'Lithium', artista: 'Nirvana', anyo: 1991 },
  { titulo: 'Heart-Shaped Box', artista: 'Nirvana', anyo: 1993 },
  { titulo: 'Plush', artista: 'Stone Temple Pilots', anyo: 1992 },
  { titulo: 'Bullet With Butterfly Wings', artista: 'The Smashing Pumpkins', anyo: 1995 },
  { titulo: '1979', artista: 'The Smashing Pumpkins', anyo: 1995 },
  { titulo: 'Du Hast', artista: 'Rammstein', anyo: 1997 },
  { titulo: 'Freak On a Leash', artista: 'Korn', anyo: 1998 },
  { titulo: 'All the Small Things', artista: 'blink-182', anyo: 1999 },
  { titulo: 'Kryptonite', artista: '3 Doors Down', anyo: 2000 },
  { titulo: 'Last Resort', artista: 'Papa Roach', anyo: 2000 },
  { titulo: 'How You Remind Me', artista: 'Nickelback', anyo: 2001 },
  { titulo: 'Fat Lip', artista: 'Sum 41', anyo: 2001 },
  { titulo: 'Toxicity', artista: 'System of a Down', anyo: 2001 },
  { titulo: 'Like a Stone', artista: 'Audioslave', anyo: 2002 },
  { titulo: 'No One Knows', artista: 'Queens of the Stone Age', anyo: 2002 },
  { titulo: 'Hysteria', artista: 'Muse', anyo: 2003 },
  { titulo: 'Supermassive Black Hole', artista: 'Muse', anyo: 2006 },
  { titulo: 'I Believe in a Thing Called Love', artista: 'The Darkness', anyo: 2003 },
  // --- Rock duro en español ------------------------------------------
  { titulo: 'El flautista', artista: 'Ñu', anyo: 1978, extra: 'Chapa el disco de oro' },
  { titulo: 'Rocinante', artista: 'Asfalto', anyo: 1978 },
  { titulo: 'Rock and roll en la plaza del pueblo', artista: 'Tequila', anyo: 1978, extra: 'Matrícula de honor' },
  { titulo: 'Maneras de vivir', artista: 'Leño', anyo: 1981 },
  { titulo: 'Larga vida al rock & roll', artista: 'Barón Rojo', anyo: 1981, alias: ['Larga vida al rock and roll'] },
  { titulo: 'Necesito respirar', artista: 'Medina Azahara', anyo: 1979 },
  { titulo: 'Va a estallar el obús', artista: 'Obús', anyo: 1982 },
  { titulo: 'Soy un macarra', artista: 'Ilegales', anyo: 1984 },
  { titulo: 'Bailaré sobre tu tumba', artista: 'Siniestro Total', anyo: 1985 },
  { titulo: 'No sé qué hacer contigo', artista: 'Barricada', anyo: 1987, id: 1443292489 },
  { titulo: 'Adiós papá', artista: 'Los Ronaldos', anyo: 1987 },
  { titulo: 'El rompeolas', artista: 'Loquillo y Los Trogloditas', anyo: 1988 },
  { titulo: 'Cuéntame un cuento', artista: 'Celtas Cortos', anyo: 1991 },
  { titulo: 'Sin solución', artista: 'Platero y Tú', anyo: 1992 },
  { titulo: 'Hay poco rock & roll', artista: 'Platero y Tú', anyo: 1995 },
  { titulo: 'Dolores se llamaba Lola', artista: 'Los Suaves', anyo: 1988 },
  { titulo: 'La chispa adecuada', artista: 'Héroes del Silencio', anyo: 1995, alias: ['Bendecida 3'], extra: 'Avalancha' },
  { titulo: 'Standby', artista: 'Extremoduro', anyo: 2002 },
  { titulo: 'El vals del obrero', artista: 'Ska-P', anyo: 1996 },
  { titulo: 'Cannabis', artista: 'Ska-P', anyo: 1998 },
  { titulo: 'Fiesta pagana', artista: 'Mägo de Oz', anyo: 2000 },
  { titulo: 'La costa del silencio', artista: 'Mägo de Oz', anyo: 2003 },
  { titulo: 'Salir', artista: 'Extremoduro', anyo: 1998 },
  { titulo: 'Que se joda el viento', artista: 'Marea', anyo: 2004 },
  // Y el rock de allí, que en este sofá suena tanto como el de aquí.
  { titulo: 'Mujer amante', artista: 'Rata Blanca', anyo: 1990 },
  { titulo: 'De música ligera', artista: 'Soda Stereo', anyo: 1990 },
  { titulo: 'Rayando el sol', artista: 'Maná', anyo: 1990 },
  { titulo: 'Matador', artista: 'Los Fabulosos Cadillacs', anyo: 1993 },
  { titulo: 'Lamento boliviano', artista: 'Los Enanitos Verdes', anyo: 1994 },
  // --- Del 2010 para acá ---------------------------------------------
  // Las que suenan en el coche de los que no habían nacido cuando salió
  // el «Paranoid». Aquí lo famoso se mide distinto: no hay treinta años
  // de criba, así que va lo que ha sonado hasta el hartazgo en la radio,
  // en las bodas y en los anuncios.
  { titulo: 'Rolling In the Deep', artista: 'Adele', anyo: 2010 },
  { titulo: 'Love the Way You Lie', artista: 'Eminem', anyo: 2010 },
  { titulo: 'Waka Waka (This Time for Africa)', artista: 'Shakira', anyo: 2010, alias: ['Esto es África'] },
  { titulo: 'Firework', artista: 'Katy Perry', anyo: 2010 },
  { titulo: 'Party Rock Anthem', artista: 'LMFAO', anyo: 2011 },
  { titulo: 'Someone Like You', artista: 'Adele', anyo: 2011 },
  { titulo: 'Moves Like Jagger', artista: 'Maroon 5', anyo: 2011 },
  { titulo: 'We Found Love', artista: 'Rihanna', anyo: 2011 },
  { titulo: 'Titanium', artista: 'David Guetta', anyo: 2011 },
  { titulo: 'Somebody That I Used to Know', artista: 'Gotye', anyo: 2011 },
  { titulo: 'Pumped Up Kicks', artista: 'Foster the People', anyo: 2011 },
  { titulo: 'Gangnam Style', artista: 'PSY', anyo: 2012 },
  { titulo: 'Call Me Maybe', artista: 'Carly Rae Jepsen', anyo: 2012 },
  { titulo: 'Radioactive', artista: 'Imagine Dragons', anyo: 2012 },
  { titulo: 'Get Lucky', artista: 'Daft Punk', anyo: 2013 },
  { titulo: 'Blurred Lines', artista: 'Robin Thicke', anyo: 2013 },
  { titulo: 'Royals', artista: 'Lorde', anyo: 2013 },
  { titulo: 'Wake Me Up', artista: 'Avicii', anyo: 2013 },
  { titulo: 'Happy', artista: 'Pharrell Williams', anyo: 2013 },
  { titulo: 'Wrecking Ball', artista: 'Miley Cyrus', anyo: 2013, extra: 'Bangerz' },
  { titulo: 'Counting Stars', artista: 'OneRepublic', anyo: 2013 },
  { titulo: 'Take Me to Church', artista: 'Hozier', anyo: 2013 },
  { titulo: 'Do I Wanna Know?', artista: 'Arctic Monkeys', anyo: 2013 },
  { titulo: 'Pompeii', artista: 'Bastille', anyo: 2013 },
  { titulo: 'All of Me', artista: 'John Legend', anyo: 2013 },
  { titulo: 'Uptown Funk', artista: 'Mark Ronson', anyo: 2014 },
  { titulo: 'Shake It Off', artista: 'Taylor Swift', anyo: 2014 },
  { titulo: 'Chandelier', artista: 'Sia', anyo: 2014 },
  { titulo: 'Thinking Out Loud', artista: 'Ed Sheeran', anyo: 2014 },
  { titulo: 'Hello', artista: 'Adele', anyo: 2015 },
  { titulo: 'Sorry', artista: 'Justin Bieber', anyo: 2015 },
  { titulo: 'See You Again', artista: 'Wiz Khalifa', anyo: 2015 },
  { titulo: 'Closer', artista: 'The Chainsmokers', anyo: 2016 },
  { titulo: 'Shape of You', artista: 'Ed Sheeran', anyo: 2017 },
  { titulo: 'Believer', artista: 'Imagine Dragons', anyo: 2017 },
  { titulo: 'Havana', artista: 'Camila Cabello', anyo: 2017 },
  { titulo: "Beggin'", artista: 'Måneskin', anyo: 2017 },
  { titulo: 'Shallow', artista: 'Lady Gaga & Bradley Cooper', anyo: 2018 },
  { titulo: 'Bad Guy', artista: 'Billie Eilish', anyo: 2019 },
  { titulo: 'Old Town Road', artista: 'Lil Nas X', anyo: 2019 },
  { titulo: 'Señorita', artista: 'Shawn Mendes & Camila Cabello', anyo: 2019 },
  { titulo: 'Dance Monkey', artista: 'Tones and I', anyo: 2019 },
  { titulo: 'Blinding Lights', artista: 'The Weeknd', anyo: 2019 },
  { titulo: 'Levitating', artista: 'Dua Lipa', anyo: 2020 },
  { titulo: 'Stay', artista: 'The Kid LAROI & Justin Bieber', anyo: 2021 },
  { titulo: 'As It Was', artista: 'Harry Styles', anyo: 2022 },
  { titulo: 'Anti-Hero', artista: 'Taylor Swift', anyo: 2022 },
  { titulo: 'Flowers', artista: 'Miley Cyrus', anyo: 2023 },
  { titulo: 'Espresso', artista: 'Sabrina Carpenter', anyo: 2024 },
  { titulo: 'Die With a Smile', artista: 'Lady Gaga & Bruno Mars', anyo: 2024 },
  // --- Del 2010 para acá, en español ---------------------------------
  { titulo: 'Loca', artista: 'Shakira', anyo: 2010, esp: true },
  { titulo: 'Danza Kuduro', artista: 'Don Omar', anyo: 2010 },
  { titulo: 'Solamente tú', artista: 'Pablo Alborán', anyo: 2011 },
  { titulo: 'Vivir mi vida', artista: 'Marc Anthony', anyo: 2013 },
  { titulo: 'Propuesta indecente', artista: 'Romeo Santos', anyo: 2013 },
  { titulo: 'Bailando', artista: 'Enrique Iglesias', anyo: 2014 },
  { titulo: 'La bicicleta', artista: 'Carlos Vives & Shakira', anyo: 2016 },
  { titulo: 'Cómo te atreves', artista: 'Morat', anyo: 2016 },
  { titulo: 'Despacito', artista: 'Luis Fonsi', anyo: 2017 },
  { titulo: 'Mi gente', artista: 'J Balvin', anyo: 2017 },
  { titulo: 'Felices los 4', artista: 'Maluma', anyo: 2017 },
  { titulo: 'La puerta violeta', artista: 'Rozalén', anyo: 2017 },
  { titulo: 'Malamente', artista: 'Rosalía', anyo: 2018 },
  { titulo: 'Lo malo', artista: 'Aitana & Ana Guerra', anyo: 2018 },
  { titulo: 'Con altura', artista: 'Rosalía', anyo: 2019 },
  { titulo: 'Si antes te hubiera conocido', artista: 'Karol G', anyo: 2024 },
  { titulo: 'Con calma', artista: 'Daddy Yankee', anyo: 2019 },
  { titulo: 'Hawái', artista: 'Maluma', anyo: 2020 },
  { titulo: 'La noche de anoche', artista: 'Bad Bunny', anyo: 2020 },
  { titulo: 'Tú me dejaste de querer', artista: 'C. Tangana', anyo: 2020 },
  { titulo: 'Provenza', artista: 'Karol G', anyo: 2022 },
  { titulo: 'Neverita', artista: 'Bad Bunny', anyo: 2022 },
  { titulo: 'Beso', artista: 'Rosalía', anyo: 2023 },
  { titulo: 'Quédate', artista: 'Quevedo', anyo: 2022, alias: ['Bzrp Music Sessions 52'], id: 1632746802 },
  { titulo: 'Shakira: Bzrp Music Sessions, Vol. 53', artista: 'Bizarrap', anyo: 2023, alias: ['La sesión de Shakira'] },
  // --- Más de los que pide la mesa -----------------------------------
  // Segunda vuelta por los grupos que en el salón se reconocen con dos
  // notas. Y sí: el «Bohemian Rhapsody» no estaba.
  { titulo: 'Bohemian Rhapsody', artista: 'Queen', anyo: 1975, extra: 'A Night at the Opera' },
  { titulo: 'Somebody to Love', artista: 'Queen', anyo: 1976 },
  { titulo: 'I Want to Break Free', artista: 'Queen', anyo: 1984 },
  { titulo: 'Radio Ga Ga', artista: 'Queen', anyo: 1984 },
  { titulo: 'The Show Must Go On', artista: 'Queen', anyo: 1991 },
  { titulo: 'Patience', artista: "Guns N' Roses", anyo: 1988 },
  { titulo: "Don't Cry", artista: "Guns N' Roses", anyo: 1991 },
  { titulo: 'Always', artista: 'Bon Jovi', anyo: 1994 },
  { titulo: 'Bed of Roses', artista: 'Bon Jovi', anyo: 1992 },
  { titulo: 'Keep the Faith', artista: 'Bon Jovi', anyo: 1992 },
  { titulo: 'Sunday Bloody Sunday', artista: 'U2', anyo: 1983 },
  { titulo: 'Pride (In the Name of Love)', artista: 'U2', anyo: 1984 },
  { titulo: "I Still Haven't Found What I'm Looking For", artista: 'U2', anyo: 1987 },
  { titulo: 'One', artista: 'U2', anyo: 1991, extra: 'Achtung Baby' },
  { titulo: 'T.N.T.', artista: 'AC/DC', anyo: 1975 },
  { titulo: 'Hells Bells', artista: 'AC/DC', anyo: 1980 },
  { titulo: 'Panama', artista: 'Van Halen', anyo: 1984 },
  { titulo: "Ain't Talkin' 'Bout Love", artista: 'Van Halen', anyo: 1978 },
  { titulo: 'Dr. Feelgood', artista: 'Mötley Crüe', anyo: 1989 },
  { titulo: 'Girls, Girls, Girls', artista: 'Mötley Crüe', anyo: 1987 },
  { titulo: 'Home Sweet Home', artista: 'Mötley Crüe', anyo: 1985 },
  { titulo: 'Live Forever', artista: 'Oasis', anyo: 1994 },
  { titulo: 'Champagne Supernova', artista: 'Oasis', anyo: 1995 },
  { titulo: 'High and Dry', artista: 'Radiohead', anyo: 1995 },
  { titulo: 'Paranoid Android', artista: 'Radiohead', anyo: 1997 },
  { titulo: 'In Bloom', artista: 'Nirvana', anyo: 1991 },
  { titulo: 'All Apologies', artista: 'Nirvana', anyo: 1993 },
  { titulo: 'Take It Easy', artista: 'Eagles', anyo: 1972 },
  { titulo: 'Desperado', artista: 'Eagles', anyo: 1973 },
  // --- Y más rock de aquí --------------------------------------------
  { titulo: 'Héroe de leyenda', artista: 'Héroes del Silencio', anyo: 1987 },
  { titulo: 'Nuestros nombres', artista: 'Héroes del Silencio', anyo: 1993 },
  { titulo: 'Avalancha', artista: 'Héroes del Silencio', anyo: 1995 },
  { titulo: 'La senda del tiempo', artista: 'Celtas Cortos', anyo: 1991 },
  { titulo: 'En blanco y negro', artista: 'Barricada', anyo: 1991 },
  { titulo: 'Sildavia', artista: 'La Unión', anyo: 1984 },
  { titulo: 'Carolina', artista: 'M Clan', anyo: 1996 },
  { titulo: 'Llamando a la Tierra', artista: 'M Clan', anyo: 1999 },
  { titulo: 'Ojos de gata', artista: 'Los Secretos', anyo: 1991 },
  { titulo: 'Pero a tu lado', artista: 'Los Secretos', anyo: 1983 },
  { titulo: 'Lucha de gigantes', artista: 'Nacha Pop', anyo: 1986 },
  { titulo: 'Qué fue del siglo XX', artista: '091', anyo: 1988 },
  { titulo: 'Chica de la ciudad', artista: 'Barón Rojo', anyo: 1981 },
  // --- Las de toda la vida -------------------------------------------
  // Las que se cantan en la sobremesa del domingo sin que nadie ponga
  // la música: copla, verbena y pop español de cuando la tele era en
  // blanco y negro. Aquí no hace falta ni el título: con dos compases
  // ya está la mesa entera cantando.
  { titulo: 'Tómbola', artista: 'Marisol', anyo: 1962 },
  { titulo: 'Corazón contento', artista: 'Marisol', anyo: 1968 },
  { titulo: 'Que se mueran los feos', artista: 'Los Sirex', anyo: 1965 },
  { titulo: 'Un sorbito de champagne', artista: 'Los Brincos', anyo: 1966 },
  { titulo: 'Hilo de seda', artista: 'Los Pekenikes', anyo: 1967 },
  { titulo: 'La caza', artista: 'Juan y Junior', anyo: 1967 },
  { titulo: 'Cuando salí de Cuba', artista: 'Luis Aguilé', anyo: 1967 },
  { titulo: 'Las flechas del amor', artista: 'Karina', anyo: 1968 },
  { titulo: 'María Isabel', artista: 'Los Payos', anyo: 1969 },
  { titulo: 'Todo tiene su fin', artista: 'Los Módulos', anyo: 1969 },
  { titulo: 'Penélope', artista: 'Joan Manuel Serrat', anyo: 1969 },
  { titulo: 'El chiringuito', artista: 'Georgie Dann', anyo: 1988 },
  { titulo: 'Yo no soy esa', artista: 'Mari Trini', anyo: 1971 },
  { titulo: 'Algo de mí', artista: 'Camilo Sesto', anyo: 1972 },
  { titulo: 'Eva María', artista: 'Fórmula V', anyo: 1973 },
  { titulo: 'Y viva España', artista: 'Manolo Escobar', anyo: 1973 },
  { titulo: 'Porque te vas', artista: 'Jeanette', anyo: 1974 },
  { titulo: 'Un ramito de violetas', artista: 'Cecilia', anyo: 1975 },
  { titulo: 'Hoy tengo ganas de ti', artista: 'Miguel Gallardo', anyo: 1975 },
  { titulo: 'Gavilán o paloma', artista: 'Pablo Abraira', anyo: 1976 },
  { titulo: 'Escándalo', artista: 'Raphael', anyo: 1991 },
  { titulo: 'Ese hombre', artista: 'Rocío Jurado', anyo: 1979 },
  { titulo: 'Amor de hombre', artista: 'Mocedades', anyo: 1982 },
  { titulo: '¿Y cómo es él?', artista: 'José Luis Perales', anyo: 1982 },
  { titulo: 'Me quedo contigo', artista: 'Los Chunguitos', anyo: 1980 },
  { titulo: 'Amor eterno', artista: 'Rocío Dúrcal', anyo: 1984 },
  { titulo: 'Marinero de luces', artista: 'Isabel Pantoja', anyo: 1985 },
  { titulo: 'Bamboleo', artista: 'Gipsy Kings', anyo: 1987 },
  { titulo: 'Bandido', artista: 'Azúcar Moreno', anyo: 1990 },
  { titulo: 'Bailar pegados', artista: 'Sergio Dalma', anyo: 1991 },
  { titulo: 'La barbacoa', artista: 'Georgie Dann', anyo: 1994 },
  // --- Las que no pueden faltar --------------------------------------
  // Repaso con una lista de cien míticas delante, a ver cuáles no
  // estaban. Faltaban treinta y una, y entre ellas el «Stayin' Alive»,
  // el «Mamma Mia» y el «Boys Don't Cry»: por ahí no se puede pasar.
  // Aquí entran las dos primeras de antes del 60, que el rock and roll
  // empieza un poco antes del repertorio.
  { titulo: 'Jailhouse Rock', artista: 'Elvis Presley', anyo: 1957 },
  { titulo: 'Johnny B. Goode', artista: 'Chuck Berry', anyo: 1958 },
  { titulo: 'Ring of Fire', artista: 'Johnny Cash', anyo: 1963 },
  { titulo: 'Unchained Melody', artista: 'The Righteous Brothers', anyo: 1965 },
  { titulo: 'What a Wonderful World', artista: 'Louis Armstrong', anyo: 1967 },
  { titulo: 'Gimme Shelter', artista: 'The Rolling Stones', anyo: 1969 },
  { titulo: 'My Way', artista: 'Frank Sinatra', anyo: 1969 },
  { titulo: 'Riders on the Storm', artista: 'The Doors', anyo: 1971 },
  { titulo: 'Walk on the Wild Side', artista: 'Lou Reed', anyo: 1972 },
  { titulo: 'Mamma Mia', artista: 'ABBA', anyo: 1975 },
  { titulo: "Stayin' Alive", artista: 'Bee Gees', anyo: 1977 },
  { titulo: 'Roxanne', artista: 'The Police', anyo: 1978 },
  { titulo: "Boys Don't Cry", artista: 'The Cure', anyo: 1979 },
  { titulo: 'Santa Lucía', artista: 'Miguel Ríos', anyo: 1980 },
  { titulo: 'Pongamos que hablo de Madrid', artista: 'Joaquín Sabina', anyo: 1980 },
  { titulo: 'Bailando', artista: 'Alaska y los Pegamoides', anyo: 1982 },
  { titulo: 'Smooth Criminal', artista: 'Michael Jackson', anyo: 1987 },
  { titulo: 'Where Is My Mind?', artista: 'Pixies', anyo: 1988 },
  { titulo: 'Lambada', artista: 'Kaoma', anyo: 1989 },
  { titulo: 'Burbujas de amor', artista: 'Juan Luis Guerra', anyo: 1990 },
  { titulo: '(Everything I Do) I Do It for You', artista: 'Bryan Adams', anyo: 1991 },
  { titulo: 'Creep', artista: 'Radiohead', anyo: 1992, extra: 'Pablo Honey' },
  { titulo: 'I Will Always Love You', artista: 'Whitney Houston', anyo: 1992 },
  { titulo: 'Mujer florero', artista: 'Ella Baila Sola', anyo: 1996 },
  { titulo: 'Chan Chan', artista: 'Buena Vista Social Club', anyo: 1997 },
  { titulo: 'My Heart Will Go On', artista: 'Céline Dion', anyo: 1997 },
  { titulo: "Livin' la Vida Loca", artista: 'Ricky Martin', anyo: 1999 },
  { titulo: 'Color esperanza', artista: 'Diego Torres', anyo: 2001 },
  { titulo: 'Hurt', artista: 'Johnny Cash', anyo: 2002 },
  { titulo: 'La camisa negra', artista: 'Juanes', anyo: 2004 },
  { titulo: 'Crazy', artista: 'Gnarls Barkley', anyo: 2006 },
  // --- Las que pidió la casa -----------------------------------------
  // Peticiones de la mesa, que para eso es su repertorio: el country de
  // Dolly Parton y Kenny Rogers, el indie asturiano de Nosoträsh y la
  // balada latina de las bodas —Chayanne, Enrique, Baute—. El country
  // no tiene montón propio y cae en «pop y baile», que de las cuatro
  // cosas que se piden en un salón es la que menos chirría.
  //
  // Aquí se quedó fuera «The Gambler»: el buscador lo devolvía sin
  // previsualización en todas sus versiones. Era mentira —lo mismo que le
  // pasó al Barry White—, y entra. Esa mentira se mira sola desde que
  // `conSonido` lo confirma antes de rendirse.
  { titulo: 'Coat of Many Colors', artista: 'Dolly Parton', anyo: 1971 },
  { titulo: 'Jolene', artista: 'Dolly Parton', anyo: 1973 },
  { titulo: '9 to 5', artista: 'Dolly Parton', anyo: 1980 },
  { titulo: 'The Gambler', artista: 'Kenny Rogers', anyo: 1978 },
  { titulo: 'Coward of the County', artista: 'Kenny Rogers', anyo: 1979 },
  { titulo: 'Mis muñecas', artista: 'Nosoträsh', anyo: 1997 },
  { titulo: 'Right Round', artista: 'Flo Rida', anyo: 2009 },
  { titulo: 'Salomé', artista: 'Chayanne', anyo: 1995 },
  { titulo: 'Dejaría todo', artista: 'Chayanne', anyo: 1998 },
  { titulo: 'Torero', artista: 'Chayanne', anyo: 2002 },
  { titulo: 'Y tú te vas', artista: 'Chayanne', anyo: 2002 },
  { titulo: 'Si nos quedara poco tiempo', artista: 'Chayanne', anyo: 2007 },
  // En inglés, aunque Enrique esté en la lista de los que cantan en
  // español: por eso lleva el `esp` a mano, como las de Shakira.
  { titulo: 'Hero', artista: 'Enrique Iglesias', anyo: 2001, esp: false },
  { titulo: 'Cuando me enamoro', artista: 'Enrique Iglesias', anyo: 2010 },
  // La que conoce la mesa es la del dúo, y la búsqueda saca antes la
  // suya a solas del mismo disco: aquí va el identificador a pelo.
  { id: 295619127, titulo: 'Colgando en tus manos', artista: 'Carlos Baute y Marta Sánchez', anyo: 2008, esp: true },
  // La misma canción que el «Whenever, Wherever» de más arriba, pero
  // cantada en español y grabación aparte: es esta la que entra en el
  // montón de «solo en español», donde la inglesa no puede estar.
  { titulo: 'Suerte', artista: 'Shakira', anyo: 2001, esp: true, alias: ['Whenever, Wherever'] },
  // --- Y las que se cantan a gritos ----------------------------------
  // Segunda tanda de la casa. De las veintinueve que pidió ya estaban
  // trece, y estas dieciséis son las que faltaban: más pop español de
  // los ochenta, la verbena, la tuna y las de la guardería.
  //
  // Dos nombres no eran los de la ficha y van como alias, que es como
  // se gritan: el «tengo un tractor amarillo» es «Tractor amarillo», y
  // el «semos las niñas del colegio de la Saye» es «Las niñas de la
  // Saye». Y el «Club de navajas» de Mecano es «Cruz de navajas».
  { titulo: 'Hoy no me puedo levantar', artista: 'Mecano', anyo: 1981 },
  { titulo: 'Cruz de navajas', artista: 'Mecano', anyo: 1986 },
  { titulo: 'Voy a pasármelo bien', artista: 'Hombres G', anyo: 1985 },
  { titulo: 'Feo, fuerte y formal', artista: 'Loquillo y Los Trogloditas', anyo: 2001 },
  { titulo: 'Acuarela', artista: 'Seguridad Social', anyo: 1989 },
  { titulo: 'Quiero tener tu presencia', artista: 'Seguridad Social', anyo: 1993 },
  { titulo: 'Tractor amarillo', artista: 'Zapato Veloz', anyo: 1992, alias: ['Tengo un tractor amarillo'] },
  { titulo: 'Qué güeno que estoy', artista: 'Mojinos Escozios', anyo: 2001 },
  {
    titulo: 'Las niñas de la Saye',
    artista: 'Mojinos Escozios',
    anyo: 2004,
    alias: ['Semos las niñas del colegio de la Saye'],
  },
  { titulo: 'Estando contigo', artista: 'Marisol', anyo: 1961, alias: ['Estando contigo me siento feliz'] },
  // La tuna, las tres del mismo disco y por identificador. Dos razones:
  // «Fonseca» está en la tienda escrita «Foneseca» y por título no se
  // encuentra, y así las tres salen con el mismo grupo detrás en vez de
  // con tres tunas distintas, que al destapar queda raro.
  { id: 287623067, titulo: 'Tuna compostelana', artista: 'Tuna Universitaria Compostelana', anyo: 1995, alias: ['Compostelana'] },
  { id: 287623088, titulo: 'Clavelitos', artista: 'Tuna Universitaria Compostelana', anyo: 1995 },
  { id: 287623121, titulo: 'Fonseca', artista: 'Tuna Universitaria Compostelana', anyo: 1995 },
  // Las de la guardería. El año es el de ESTA grabación, no el de la
  // canción: «el patio de mi casa» lo cantaba ya nuestra abuela.
  { titulo: 'El patio de mi casa', artista: 'CantaJuego', anyo: 2014 },
  // Esta por identificador porque el buscador la devuelve sin
  // previsualización —miente en ese campo— y mirándola de frente sí la
  // tiene.
  { id: 378298919, titulo: 'Vamos a contar mentiras', artista: 'CantaJuego', anyo: 2009 },
  // La sintonía del programa de cocina del 84. La cantan los dos, así
  // que va firmada por los dos aunque Javi la pidiera como de Sabina.
  { id: 1477749502, titulo: 'Con las manos en la masa', artista: 'Vainica Doble y Joaquín Sabina', anyo: 1984, esp: true },
  // --- Tercera tanda de la casa --------------------------------------
  // De seis pedidas ya estaban dos: el «Rolling In the Deep» y el
  // «Clint Eastwood». Estas cuatro son las que faltaban, y dos van por
  // identificador por los dos motivos que ya conocemos.
  { titulo: "These Boots Are Made for Walkin'", artista: 'Nancy Sinatra', anyo: 1966 },
  // Italiana, pero esta la canta en español y es de las de sobremesa.
  { titulo: 'Hay que venir al sur', artista: 'Raffaella Carrà', anyo: 1978, esp: true },
  // La del sea shanty que dio la vuelta al mundo. A pelo porque por
  // título gana el dúo con Santiano, que no es la que se oyó: la suya
  // se llama «Wellerman (Sea Shanty)» y pierde el punto del título
  // exacto contra un «Wellerman» pelado que es otra grabación.
  { id: 1550191532, titulo: 'Wellerman', artista: 'Nathan Evans', anyo: 2021 },
  // Y esta porque el buscador no la devuelve de ninguna manera, ni
  // poniéndole el disco: está en la tienda, pero solo aparece mirando el
  // disco entero con /lookup, que es de donde sale este número.
  { id: 1731060242, titulo: 'El jefe', artista: 'Shakira & Fuerza Regida', anyo: 2023, esp: true },
  // --- Cuarta tanda de la casa ---------------------------------------
  // De once pedidas ya estaban nueve, y hasta de sobra: del AC/DC había
  // seis y de los Zeppelin cinco. Entran dos, y las dos a pelo:
  //
  //   · La de Ghost porque las otras copias de la tienda son la «slowed
  //     + reverb» y dos directos, y porque «Ghost» es nombre corto: el
  //     filtro del artista lo da por bueno dentro de «Ghostface Killah».
  //   · La de Måneskin porque el buscador no devuelve la suya —solo
  //     versiones de otros, incluida una de Operación Triunfo—. Está en
  //     la tienda: sale mirando su catálogo entero.
  { id: 1767041431, titulo: 'Mary on a Cross', artista: 'Ghost', anyo: 2019 },
  { id: 1556035502, titulo: 'I Wanna Be Your Slave', artista: 'Måneskin', anyo: 2021 },
  // --- Quinta tanda de la casa ---------------------------------------
  // De ocho pedidas ya estaban tres. Ojo con el «Bandido»: el que ya
  // había es el de Azúcar Moreno, que es OTRA canción con el mismo
  // título; el de Ana Bárbara entra aparte, así que hay dos.
  { titulo: 'Take Me Home, Country Roads', artista: 'John Denver', anyo: 1971 },
  { titulo: 'Fast Car', artista: 'Tracy Chapman', anyo: 1988 },
  { titulo: "I Was Made for Lovin' You", artista: 'Kiss', anyo: 1979 },
  { titulo: 'One of Us', artista: 'Joan Osborne', anyo: 1995 },
  // Esta por identificador: sus cuatro copias empatan a puntos y una va
  // en un «Cumbias Para Bailar», que puede ser otra versión. Este es el
  // número del disco suyo. El año es el que da la tienda para todas.
  { id: 1443532510, titulo: 'Bandido', artista: 'Ana Bárbara', anyo: 2003, esp: true },
  // --- Sexta tanda de la casa ----------------------------------------
  // De siete pedidas ya estaban tres. Entran cuatro, y dos a pelo.
  { titulo: 'Beautiful Things', artista: 'Benson Boone', anyo: 2024 },
  { titulo: 'Ho Hey', artista: 'The Lumineers', anyo: 2012 },
  // El «Daddy Cool» por identificador porque la tienda tiene una «Remix
  // 2001» y un disco de «The Best 12inch Versions», y la buena empataba
  // a puntos con copias de las que no sé si son el mismo corte. Esta es
  // la del disco suyo del 76.
  { id: 220385921, titulo: 'Daddy Cool', artista: 'Boney M.', anyo: 1976 },
  // Y esta OBLIGATORIAMENTE por identificador. El buscador la devuelve
  // sin previsualización en sus SIETE copias, así que el puntuador las
  // descartaba todas y la canción no entraba: «sin candidato bueno», y
  // mintiendo. De frente con /lookup las siete la tienen. Y aquí no da
  // igual cuál, que hay cortes distintos: 276 s en su disco, 205 s en un
  // recopilatorio y una «Single Version» de 213 s. Esta es la del disco.
  { id: 1431053623, titulo: "You're the First, the Last, My Everything", artista: 'Barry White', anyo: 1974 },
  // --- Séptima tanda de la casa --------------------------------------
  // De quince pedidas ya estaban tres. Entran once y se queda fuera una,
  // el «Halo» de LP: en la tienda de España no hay más que un directo de
  // siete minutos y medio, y en su disco de estudio esa canción no está.
  { titulo: 'My Immortal', artista: 'Evanescence', anyo: 2003 },
  { titulo: 'Love Is All Around', artista: 'Wet Wet Wet', anyo: 1994 },
  { titulo: 'Man! I Feel Like a Woman!', artista: 'Shania Twain', anyo: 1997 },
  { titulo: 'Someone You Loved', artista: 'Lewis Capaldi', anyo: 2018 },
  { titulo: 'Human', artista: "Rag'n'Bone Man", anyo: 2016 },
  { titulo: 'Anxiety', artista: 'Doechii', anyo: 2025 },
  // En galego, así que NO lleva `esp`: el montón de «solo en español» es
  // para que la mesa pueda cantar, y el gallego es otro idioma.
  { titulo: 'Terra', artista: 'Tanxugueiras', anyo: 2021 },
  // Javi la pidió como de «El matador», y en la tienda hay un artista
  // así con esta canción... pero es un RAPERO FRANCÉS: su catálogo es
  // rap en francés y la copla le cuelga de un recopilatorio de folklore
  // mal etiquetado. De los que la tienen de verdad va El Fary, que es la
  // voz con la que suena en España; también están Manolo Escobar, Lola
  // Flores y Los Centellas.
  { titulo: 'La luna y el toro', artista: 'El Fary', anyo: 1984 },
  // El año es el que da la tienda en sus tres copias buenas.
  { titulo: 'Rata de dos patas', artista: 'Paquita la del Barrio', anyo: 2004 },
  // Esta por identificador y por dos cosas. Una: cuatro copias empatan a
  // puntos y no son el mismo corte —254 s en el Cheap Thrills y 267 en un
  // recopilatorio—, así que va la del disco. Y dos: el disco lo firman
  // «Big Brother & The Holding Company & Janis Joplin», pero en el salón
  // esto es de Janis Joplin y así se remata.
  { id: 203774057, titulo: 'Piece of My Heart', artista: 'Janis Joplin', anyo: 1968 },
  // Y esta porque «LP» son dos letras: el filtro del artista compara por
  // inclusión y cualquier grupo que lleve «lp» dentro —Alphaville— se le
  // cuela. Además la tienda fecha el disco en 2009, y la canción es del
  // 2016: lo delata su propia «10th Anniversary Edition».
  { id: 1710227532, titulo: 'Lost on You', artista: 'LP', anyo: 2016 },
]

/** Quita acentos, signos y mayúsculas: se compara lo que suena. */
const limpia = (t) =>
  (t ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9ñ ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

// Lo que no es la canción que la gente conoce, aunque se llame igual.
// «Remastered» no está: un remaster es la misma cinta, y en muchos casos
// es la única que vende la tienda.
const OTRAS = /\blive\b|\ben vivo\b|\ben directo\b|\bdirecto\b|remix|\bmix\b|re-?mix|refix|club mix|club edit|video edit|without rap|extended|radio edit|\bdemo\b|rehearsal|outtake|acoustic|ac[uú]stic|unplugged|karaoke|tribute|tributo|\bcover\b|\bversión\b|cover version|made famous|made popular|\bas sung by\b|instrumental|8-?bit|lullaby|ringtone|workout|\bmix\)|re-?recorded|\bnew recording\b|\brevisited\b|\bsped up\b|slowed|parod|\(vivo\)|\bdirecto\)|en concierto|\bel concierto\b/i

// Discos grabados en un concierto, que no siempre se anuncian en el título
// de la canción.
// Ojo con «tour»: estaba aquí y tiraba el «EL ÚLTIMO TOUR DEL MUNDO» de
// Bad Bunny, que es un disco de estudio con un nombre de gira. Los
// directos de verdad se anuncian: vivo, directo, live, concierto.
const DIRECTOS = /\bvivo\b|\bdirecto\b|\blive\b|\bconcierto\b|unplugged|\bgira\b/i

// Recopilatorios de gasolinera. No se descartan —de algunas canciones es lo
// único que hay— pero pierden contra el disco de verdad: ahí es donde está la
// grabación que conoce la gente, y no una mezcla rara de la reedición.
const COMPILADOS = /grandes [eé]xitos|lo mejor de|\d+ grandes|\d+ a[nñ]os|esencial|icollection|sabor latino|lentos|new woman|m[aá]gicos|serie platino|colecci[oó]n|[eé]xitos\b|\bhits\b|\bvol\.? ?\d|canciones que|cu[eé]ntame c[oó]mo pasó|las \d+ mejores|poetas de la canci[oó]n|very best of|the best of/i

// Y quien no es el grupo: discos de homenajes, bandas de bodas y recopilatorios.
const IMPOSTORES = /tribute|karaoke|hit crew|studio band|various artists|orquesta|orchestra tribute|the sunshine|cast|party|covers?\b/i

// El estilo sale del género que trae la tienda, traducido a las cuatro
// cosas que se piden en un salón: rock, heavy, pop y urbano. La tienda
// acierta casi siempre y cuando no, la ficha lleva `estilo` a mano.
const ESTILOS = {
  'Hard rock': 'heavy',
  Metal: 'heavy',
  'Heavy metal': 'heavy',
  Rock: 'rock',
  'Pop/Rock': 'rock',
  Alternativa: 'rock',
  'Alternativa y rock en español': 'rock',
  'Alternativa para adultos': 'rock',
  'Rock: Independiente': 'rock',
  'Folk rock': 'rock',
  Punk: 'rock',
  'Pop punk': 'rock',
  'Hip-hop/Rap': 'urbano',
  'Urbano latino': 'urbano',
  Reggaeton: 'urbano',
}
// La tienda va por canción y un grupo acaba repartido: el «Ñu» en pop,
// Extremoduro en pop y en rock, Scorpions en tres sitios. Para elegir
// «pon rock» en el salón eso no sirve, así que el estilo lo manda el
// grupo. Estas cuatro listas pesan más que el género de la tienda.
const DE_HEAVY = new Set(['AC/DC', 'Aerosmith', 'Alice Cooper', 'Alice In Chains', 'Audioslave', 'Barón Rojo', 'Black Sabbath', 'Blue Öyster Cult', 'Bon Jovi', 'Deep Purple', 'Def Leppard', 'Dio', 'Europe', 'Evanescence', 'Extreme', 'Ghost', 'Guns N\' Roses', 'Heart', 'Iron Maiden', 'Judas Priest', 'Kiss', 'Korn', 'Led Zeppelin', 'Linkin Park', 'Los Suaves', 'Medina Azahara', 'Metallica', 'Motörhead', 'Mägo de Oz', 'Mötley Crüe', 'Obús', 'Ozzy Osbourne', 'Papa Roach', 'Rammstein', 'Rata Blanca', 'Scorpions', 'Skid Row', 'System of a Down', 'The Darkness', 'Thin Lizzy', 'Twisted Sister', 'Van Halen', 'Whitesnake', 'Ñu'])
const DE_ROCK = new Set(['091', 'Arctic Monkeys', 'Bryan Adams', 'Chuck Berry', 'Lou Reed', 'Pixies', 'The Cure', 'The Doors', 'The Police', 'The Rolling Stones', 'Eagles', 'M Clan', 'Queen', 'Queen & David Bowie', 'Radiohead', 'U2', 'Blondie', 'Bob Dylan', 'David Bowie', 'Dire Straits', 'Elvis Presley', 'Gorillaz', 'Simon & Garfunkel', 'The Beach Boys', 'The Who', 'Asfalto', 'Barricada', 'Beck', 'Blur', 'Burning', 'Celtas Cortos', 'Danza Invisible', 'Dover', 'Duncan Dhu', 'El Último de la Fila', 'Extremoduro', 'Fito y Fitipaldis', 'Foo Fighters', 'Franz Ferdinand', 'Gabinete Caligari', 'Green Day', 'Héroes del Silencio', 'Ilegales', 'Jeff Buckley', 'Leño', 'Los Fabulosos Cadillacs', 'Los Enanitos Verdes', 'Los Planetas', 'Los Rodríguez', 'Los Ronaldos', 'Los Secretos', 'Los Toreros Muertos', 'Mojinos Escozios', 'Loquillo y Trogloditas', 'Loquillo y Los Trogloditas', 'Love of Lesbian', 'Marea', 'Muse', 'Måneskin', 'Nacha Pop', 'Nirvana', 'Oasis', 'Pearl Jam', 'Pereza', 'Platero y Tú', 'Queens of the Stone Age', 'Radio Futura', 'Red Hot Chili Peppers', 'Rosendo', 'Seguridad Social', 'Siniestro Total', 'Ska-P', 'Soda Stereo', 'Soundgarden', 'Stereophonics', 'Stone Temple Pilots', 'Tequila', 'The Cranberries', 'The Offspring', 'The Smashing Pumpkins', 'The Verve', 'Triana', 'Vetusta Morla'])
const DE_POP = new Set(['Billie Eilish', 'Hombres G', 'Jarabe de Palo', 'Joan Osborne', 'Joaquín Sabina', 'Billy Joel', 'Bob Marley & The Wailers', 'Chambao', 'El Canto del Loco', 'Estopa', 'Imagine Dragons', 'La Oreja de Van Gogh', 'Las Grecas', 'Lewis Capaldi', 'Lorde', 'Macaco', 'Maná', "Rag'n'Bone Man", 'Robbie Williams', 'Rosana', 'Tones and I'])
const DE_URBANO = new Set(['2Pac', '50 Cent', 'Bad Bunny', 'Beastie Boys', 'Bizarrap', 'C. Tangana', 'Coolio', 'Daddy Yankee', 'Don Omar', 'Eminem', 'Flo Rida', 'House of Pain', 'J Balvin', 'JAY-Z', 'Karol G', 'Lil Nas X', 'Maluma', 'OutKast', 'Quevedo', 'Rosalía', 'The Sugarhill Gang', 'Wiz Khalifa'])

/** Lo que no está en ninguna lista es pop: pop, dance, soul, baladas, latino. */
function estiloDe(ficha, genero) {
  if (ficha.estilo) return ficha.estilo
  if (DE_HEAVY.has(ficha.artista)) return 'heavy'
  if (DE_ROCK.has(ficha.artista)) return 'rock'
  if (DE_POP.has(ficha.artista)) return 'pop'
  if (DE_URBANO.has(ficha.artista)) return 'urbano'
  return ESTILOS[genero] ?? 'pop'
}

// Quién canta en español. Es por grupo porque casi siempre lo es, y la
// ficha lleva `esp` cuando no: Shakira canta en los dos idiomas.
const EN_ESPANOL = new Set(['091', 'Alaska y Dinarama', 'Alaska y los Pegamoides', 'Buena Vista Social Club', 'Diego Torres', 'Juan Luis Guerra', 'Azúcar Moreno', 'Fórmula V', 'Georgie Dann', 'Gipsy Kings', 'Isabel Pantoja', 'José Luis Perales', 'Juan y Junior', 'Los Chunguitos', 'Los Módulos', 'Los Payos', 'Los Pekenikes', 'Los Sirex', 'Luis Aguilé', 'M Clan', 'Mari Trini', 'Marisol', 'Miguel Gallardo', 'Pablo Abraira', 'Peret', 'Rocío Dúrcal', 'Sergio Dalma', 'Alejandro Sanz', 'Aitana & Ana Guerra', 'Amaral', 'Andrés Calamaro', 'Antonio Flores', 'Antonio Vega', 'Asfalto', 'Bad Bunny', 'Barón Rojo', 'Barricada', 'Bebe', 'Bizarrap', 'Burning', 'C. Tangana', 'Camilo Sesto', 'CantaJuego', 'Carlos Vives & Shakira', 'Cecilia', 'Celtas Cortos', 'Chambao', 'Chayanne', 'Daddy Yankee', 'Danza Invisible', 'Don Omar', 'Duncan Dhu', 'Dúo Dinámico', 'El Canto del Loco', 'El Fary', 'El Último de la Fila', 'Ella Baila Sola', 'Enrique Iglesias', 'Estopa', 'Extremoduro', 'Fito y Fitipaldis', 'Gabinete Caligari', 'Golpes Bajos', 'Héroes del Silencio', 'Hombres G', 'Ilegales', 'J Balvin', 'Jarabe de Palo', 'Jarcha', 'Jeanette', 'Joan Manuel Serrat', 'Joaquín Sabina', 'Juanes', 'Julio Iglesias', 'Karina', 'Karol G', 'La Oreja de Van Gogh', 'La Unión', 'Las Grecas', 'Las Ketchup', 'Leño', 'Los Brincos', 'Los Chichos', 'Los Diablos', 'Los Enanitos Verdes', 'Los Fabulosos Cadillacs', 'Los Planetas', 'Los Rodríguez', 'Los Ronaldos', 'Los Secretos', 'Los Suaves', 'Los Toreros Muertos', 'Los del Río', 'Loquillo y Trogloditas', 'Loquillo y Los Trogloditas', 'Love of Lesbian', 'Luis Eduardo Aute', 'Luis Fonsi', 'Luz Casal', 'Macaco', 'Maluma', 'Manolo Escobar', 'Marc Anthony', 'Marea', 'Massiel', 'Maná', 'Mecano', 'Medina Azahara', 'Melendi', 'Miguel Ríos', 'Mocedades', 'Mojinos Escozios', 'Morat', 'Mägo de Oz', 'Nacha Pop', 'Nena Daconte', 'Nino Bravo', 'Nosoträsh', 'Obús', 'Olé Olé', 'Pablo Alborán', 'Paco de Lucía', 'Paquita la del Barrio', 'Pereza', 'Platero y Tú', 'Quevedo', 'Radio Futura', 'Raphael', 'Rata Blanca', 'Rocío Jurado', 'Romeo Santos', 'Rosalía', 'Rosana', 'Rosendo', 'Rozalén', 'Seguridad Social', 'Siniestro Total', 'Ska-P', 'Soda Stereo', 'Tequila', 'Triana', 'Tuna Universitaria Compostelana', 'Vetusta Morla', 'Víctor Manuel', 'Zapato Veloz', 'Ñu'])

function enEspanyol(ficha) {
  return ficha.esp ?? EN_ESPANOL.has(ficha.artista)
}

/**
 * Si dos nombres de artista son el mismo, uno siendo parte del otro:
 * «Loquillo» y «Loquillo y Los Trogloditas» sí, «Big Brother & The
 * Holding Company & Janis Joplin» y «Janis Joplin» también.
 *
 * Va por PALABRAS ENTERAS y no por letras sueltas, que es como estaba y
 * era un coladero con los nombres cortos: una ficha de «Ghost» daba por
 * bueno a Ghostface Killah, una de «LP» a Alphaville y una de «Marea» a
 * Mareamia. No llegó a colarse ninguna —comprobadas las 786 contra la
 * tienda—, pero fue suerte, y dos canciones hubo que fijarlas a mano
 * justo por esto.
 */
function mismoNombre(uno, otro) {
  return ` ${uno} `.includes(` ${otro} `) || ` ${otro} `.includes(` ${uno} `)
}

function puntua(ficha, r) {
  const artista = limpia(ficha.artista)
  const suyo = limpia(r.artistName)
  const titulo = limpia(ficha.titulo)
  // «Hey Jude (Remastered 2015)» es Hey Jude: el paréntesis no cuenta.
  const pista = limpia((r.trackName ?? '').replace(/\s*[([][^)\]]*[)\]]\s*$/, ''))
  const mismo = mismoNombre(suyo, artista)
  // Dos cosas tienen que cuadrar, y ninguna es negociable:
  //
  //  · El título. El grupo y el año los cumplen todas las canciones del
  //    mismo disco, y así se colaba «Holiday» cuando lo que se pedía era
  //    «Boulevard of Broken Dreams».
  //  · El grupo. Lo que se busca es LA grabación, no la canción: sin esto
  //    se colaba un «Empire State of Mind» que era una parodia de un tal
  //    LOL Crew, y los discos de versiones de cuerda están llenos.
  if (pista !== titulo && !pista.includes(titulo) && !titulo.includes(pista)) return -99
  if (!mismo) return -99
  let p = 0
  if (mismo) p += 4
  if (pista === titulo) p += 3
  else p += 1
  // Y entre dos que se llaman igual, la que no lleva nada entre paréntesis:
  // «Clint Eastwood» y «Clint Eastwood (Phi Life Cypher Version)» empataban,
  // y la del disco es la primera.
  if (limpia(r.trackName) === titulo) p += 1
  // El año del disco distingue la grabación de siempre de la que el grupo
  // volvió a grabar en el 2012 con un solo miembro original.
  const anyo = Number((r.releaseDate ?? '').slice(0, 4))
  if (anyo && Math.abs(anyo - ficha.anyo) <= 1) p += 2
  // Lo que avisa de una versión rara va entre paréntesis —«(Live)»,
  // «[K-Mix]», «(Remastered)»— o en el nombre del disco. En el título a
  // secas no: «Live Forever» de Oasis es la del disco y se caía por
  // llamarse Live.
  const avisos = ((r.trackName ?? '').match(/[([][^)\]]*[)\]]/g) ?? []).join(' ')
  if (OTRAS.test(avisos) || OTRAS.test(r.collectionName ?? '')) p -= 7
  // Y el disco entero puede ser un directo sin que lo diga la canción:
  // «Vivo... Para Contarlo» no lleva paréntesis ninguno y dentro está el
  // «Soldadito marinero» de siete minutos con el público cantando.
  if (DIRECTOS.test(r.collectionName ?? '')) p -= 7
  if (COMPILADOS.test(r.collectionName ?? '')) p -= 2
  if (!mismo && IMPOSTORES.test(r.artistName ?? '')) p -= 7
  // Un trozo de menos de minuto y medio no es la canción, es un interludio.
  if ((r.trackTimeMillis ?? 0) > 0 && r.trackTimeMillis < 90_000) p -= 3
  // Aquí NO se mira `previewUrl`, aunque sea lo único que de verdad hace
  // falta: el buscador lo devuelve vacío en canciones que sí la tienen, y
  // descartar por eso nos costó el «You're the First, the Last, My
  // Everything», que venía muda en sus SIETE copias y las tenía todas. De
  // la previsualización se encarga `conSonido`, que pregunta de frente.
  return p
}

async function pide(url) {
  const r = await fetch(url)
  if (r.ok) return JSON.parse((await r.text()) || '{}')
  throw new Error(r.status === 403 || r.status === 429 ? `la tienda corta (${r.status})` : `HTTP ${r.status}`)
}

/**
 * La primera de la lista que de verdad suena, con su previsualización
 * puesta.
 *
 * El buscador miente en `previewUrl`: lo deja vacío en canciones que sí
 * la tienen —cuatro veces ya, y una nos costó una canción—. Así que
 * cuando al candidato le falta no se descarta: se le pregunta de frente
 * con /lookup, que ese no miente. Si el /lookup también dice que no, esa
 * está muda de verdad —le pasa al «The Gambler»: fichada y sin sonido— y
 * se prueba la siguiente.
 *
 * Las consultas de más se cuentan y se limitan a tres por canción, que
 * esto se ejecuta seiscientas veces y la tienda corta.
 */
async function conSonido(candidatos) {
  const buenos = candidatos.filter(({ p }) => p >= 5)
  let consultas = 0
  let mentira = false
  for (const { c, p } of buenos) {
    if (c.previewUrl) return { elegido: c, puntos: p, consultas, mentira }
    if (consultas >= 3) continue
    consultas++
    await new Promise((s) => setTimeout(s, 2500))
    let datos
    try {
      datos = await pide(`https://itunes.apple.com/lookup?id=${c.trackId}&country=ES`)
    } catch {
      continue
    }
    const uno = (datos.results ?? [])[0]
    if (uno?.previewUrl) {
      mentira = true
      return { elegido: { ...c, previewUrl: uno.previewUrl }, puntos: p, consultas, mentira }
    }
  }
  return { consultas, mentira }
}

async function resuelve(ficha) {
  // `id`: la tienda la tiene pero el buscador no la devuelve ni poniéndole
  // el disco —le pasa a «No sé qué hacer contigo», que es la séptima de un
  // disco que se llama igual—. El identificador sale de mirar el disco
  // entero con /lookup?entity=song, y aquí se va a por él directamente.
  if (ficha.id) {
    let datos
    try {
      datos = await pide(`https://itunes.apple.com/lookup?id=${ficha.id}&country=ES`)
    } catch (e) {
      return { ficha, fallo: e.message }
    }
    const uno = (datos.results ?? [])[0]
    if (!uno) return { ficha, fallo: 'el identificador no existe en la tienda' }
    // Este sí es definitivo: el /lookup no miente, así que si dice que no
    // hay previsualización es que la canción está muda en la tienda.
    if (!uno.previewUrl) return { ficha, fallo: 'muda en la tienda, sin previsualización' }
    return { ficha, elegido: uno, puntos: 'a mano' }
  }
  const term = encodeURIComponent(`${ficha.titulo} ${ficha.artista}${ficha.extra ? ' ' + ficha.extra : ''}`)
  const url = `https://itunes.apple.com/search?term=${term}&media=music&entity=song&limit=15&country=ES`
  let datos
  try {
    datos = await pide(url)
  } catch (e) {
    return { ficha, fallo: e.message }
  }
  const candidatos = (datos.results ?? []).map((c) => ({ c, p: puntua(ficha, c) })).sort((a, b) => b.p - a.p)
  const mejor = candidatos[0]
  if (!mejor || mejor.p < 5) return { ficha, fallo: 'sin candidato bueno', candidatos: candidatos.slice(0, 3) }
  const suena = await conSonido(candidatos)
  if (!suena.elegido) {
    return { ficha, fallo: 'todas mudas en la tienda', candidatos: candidatos.slice(0, 3) }
  }
  return { ficha, elegido: suena.elegido, puntos: suena.puntos, mentira: suena.mentira }
}

// Lo que ya estaba resuelto de una vuelta anterior.
let yaHechas = []
try {
  yaHechas = JSON.parse(readFileSync(DESTINO, 'utf8'))
} catch {
  // Primera vez.
}

const rehacerTodo = process.argv.includes('--todo')
// `--prueba`: solo las primeras, para ver si el puntuador elige bien sin
// gastarse las peticiones de la tienda en las trescientas.
const prueba = process.argv.includes('--prueba')
const escribiendo = process.argv.includes('--escribe') && !prueba
const guarda = (lista) => {
  const limpio = lista.map(({ puntos: _p, album: _a, ...resto }) => resto)
  writeFileSync(DESTINO, JSON.stringify(limpio, null, 1) + '\n')
}

const salida = []
const fallos = []
for (const ficha of prueba ? CANCIONES.slice(0, 12) : CANCIONES) {
  const hecha = rehacerTodo ? null : yaHechas.find((x) => x.titulo === ficha.titulo && x.artista === ficha.artista)
  if (hecha) {
    // De lo ya resuelto se conserva lo que vino de la tienda —el
    // identificador y la previsualización— pero lo escrito a mano se
    // vuelve a leer de la ficha: si no, añadir un alias aquí no servía
    // de nada sin rehacer el JSON entero contra la tienda, que son
    // seiscientas peticiones y dos horas de descansos. El `estilo` no
    // se toca, que ese depende del género que dio la tienda y eso ya no
    // lo tenemos.
    salida.push({ ...hecha, alias: ficha.alias ?? [], esp: enEspanyol(ficha), puntos: '··', album: '(ya estaba)' })
    continue
  }
  const r = await resuelve(ficha)
  if (r.fallo) {
    fallos.push(
      `${ficha.titulo} · ${ficha.artista} · ${r.fallo}${
        r.candidatos?.length ? ` (mejor: ${r.candidatos[0].c.trackName} — ${r.candidatos[0].c.artistName})` : ''
      }`,
    )
    continue
  }
  salida.push({
    id: r.elegido.trackId,
    titulo: ficha.titulo,
    alias: ficha.alias ?? [],
    artista: ficha.artista,
    anyo: ficha.anyo,
    album: r.elegido.collectionName,
    estilo: estiloDe(ficha, r.elegido.primaryGenreName),
    esp: enEspanyol(ficha),
    preview: r.elegido.previewUrl,
    puntos: r.puntos,
  })
  console.log(
    `${salida.length}/${CANCIONES.length} · ${ficha.titulo} → ${r.elegido.trackName} — ${r.elegido.artistName}` +
      (prueba ? ` [${r.elegido.collectionName} · ${(r.elegido.releaseDate ?? '').slice(0, 4)} · ${r.puntos}]` : '') +
      (r.mentira ? ' · el buscador la daba muda y no lo estaba' : ''),
  )
  if (escribiendo) guarda(salida)
  await new Promise((s) => setTimeout(s, 4000))
}

console.log(`\nResueltas ${salida.length} de ${CANCIONES.length}`)
if (fallos.length > 0) {
  console.log(`\nSin resolver (${fallos.length}):`)
  for (const f of fallos) console.log(' · ' + f)
}
if (escribiendo) {
  guarda(salida)
  console.log(`\nEscrito ${DESTINO} con ${salida.length} canciones`)
}
// Mientras queden, sale con error: así el bucle de fuera vuelve a llamarlo.
if (fallos.some((f) => f.includes('la tienda corta'))) process.exit(1)
