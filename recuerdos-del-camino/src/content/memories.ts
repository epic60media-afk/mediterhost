/**
 * Content of the collection "Camino Francés · Sarria–Santiago".
 *
 * Facts were checked against open reference sources (Wikipedia in Spanish,
 * Galician and English, and Wikimedia Commons file descriptions). When a
 * fact could not be verified it was left out.
 */
import type { Category, ExtraType, QuizQuestion, Rarity } from "@/db/schema";

type Tr = {
  title: string;
  teaser: string;
  story: string;
  curiosities: string[];
  extraTitle: string;
  extraBody: string;
  quiz?: QuizQuestion[];
  recommendation: string;
  unlockHint: string;
};

export type SeedMemory = {
  slug: string;
  number: number;
  category: Category;
  rarity: Rarity;
  locality: string;
  placeName: string;
  illustration: string;
  extraType: ExtraType;
  isMain: boolean;
  isBonus?: boolean;
  bonusThreshold?: number;
  milestone?: { lat: number; lon: number; radiusM: number; points?: { label: string; lat: number; lon: number; radiusM?: number }[] };
  tr: { es: Tr; en: Tr; gl: Tr };
};

export const MEMORIES: SeedMemory[] = [
  /* 01 ─ Sarria ─────────────────────────────────────────────────────── */
  {
    slug: "la-mochila",
    number: 1,
    category: "symbols",
    rarity: "common",
    locality: "sarria",
    placeName: "Sarria",
    illustration: "mochila",
    extraType: "tips",
    isMain: true,
    milestone: {
      lat: 42.7783,
      lon: -7.4152,
      radiusM: 400,
      points: [{ label: "Rúa do Peregrino", lat: 42.7752, lon: -7.409, radiusM: 300 }],
    },
    tr: {
      es: {
        title: "La mochila",
        teaser: "Todo lo que necesitas cabe a tu espalda.",
        story:
          "Sarria es el gran punto de partida del Camino Francés en Galicia: desde aquí quedan algo más de 110 kilómetros hasta Santiago, por encima de los 100 que hay que recorrer a pie para pedir la Compostela. Por eso cada mañana sus calles se llenan de mochilas recién estrenadas. La villa creció al ritmo de las peregrinaciones: a finales del siglo XIII ya tenía dos iglesias, San Salvador y Santa Marina, y el monasterio de la Magdalena, cuyos religiosos atendían a los peregrinos. De su fortaleza medieval solo queda una torre redonda de unos 14 metros. Subir la Rúa Maior con la mochila al hombro es el primer gesto de muchos: lo que llevas dentro te acompañará hasta el Obradoiro.",
        curiosities: [
          "Sarria es el lugar donde más peregrinos comienzan el Camino de Santiago.",
          "Elías Valiña, el sacerdote que llenó el Camino Francés de flechas amarillas, nació en 1929 en Lier, una parroquia de Sarria.",
          "El antiguo hospital de San Antón se fundó en 1589 para atender a los peregrinos que volvían de Santiago.",
        ],
        extraTitle: "Consejos para tus últimos 100 km",
        extraBody:
          "- Peso: intenta que la mochila no pase del 10 % de tu peso; lo que no uses a diario, mejor en casa.\n- Credencial: sella al menos dos veces al día; la necesitarás para pedir la Compostela en Santiago.\n- Pies: calzado ya usado y calcetines sin costuras. Cuida cualquier rozadura en cuanto aparezca.\n- Lluvia: en Galicia, un chubasquero y una funda para la mochila nunca sobran.\n- Agua y descansos: bebe a menudo y para cada hora o dos, aunque no lo pidas.\n- Respeto: deja fuentes, cruceros y mojones tal como los encontraste.",
        recommendation:
          "Sube la Rúa Maior hasta la torre de la antigua fortaleza y, ya de salida, cruza el puente medieval de A Áspera, de tres arcos, sobre el río Celeiro.",
        unlockHint: "En el casco histórico de Sarria, en torno a la Rúa Maior.",
      },
      en: {
        title: "The backpack",
        teaser: "Everything you need fits on your back.",
        story:
          "Sarria is the great starting point of the French Way in Galicia: from here it is just over 110 kilometres to Santiago, more than the 100 you must walk to request the Compostela. That is why every morning its streets fill with brand-new backpacks. The town grew with the pilgrimages: by the late 13th century it already had two churches, San Salvador and Santa Marina, and the monastery of A Magdalena, whose friars looked after pilgrims. Of its medieval fortress only a round tower about 14 metres high remains. Climbing the Rúa Maior with your pack on your shoulders is the first gesture for many: what you carry inside will travel with you all the way to the Obradoiro.",
        curiosities: [
          "Sarria is the place where more pilgrims start the Camino de Santiago than anywhere else.",
          "Elías Valiña, the priest who filled the French Way with yellow arrows, was born in 1929 in Lier, a parish of Sarria.",
          "The old San Antón hospital was founded in 1589 to care for pilgrims returning from Santiago.",
        ],
        extraTitle: "Tips for your last 100 km",
        extraBody:
          "- Weight: try to keep your pack under 10% of your body weight; anything you won't use daily is better left at home.\n- Credential: get at least two stamps a day; you will need it to request the Compostela in Santiago.\n- Feet: wear broken-in shoes and seamless socks. Treat any rubbing as soon as it appears.\n- Rain: in Galicia a rain jacket and a pack cover are never too much.\n- Water and breaks: drink often and stop every hour or two, even if you don't feel you need to.\n- Respect: leave fountains, wayside crosses and waymarkers as you found them.",
        recommendation:
          "Walk up the Rúa Maior to the tower of the old fortress and, on your way out, cross the three-arched medieval bridge of A Áspera over the river Celeiro.",
        unlockHint: "In Sarria's old town, around the Rúa Maior.",
      },
      gl: {
        title: "A mochila",
        teaser: "Todo o que precisas cabe ás túas costas.",
        story:
          "Sarria é o gran punto de partida do Camiño Francés en Galicia: desde aquí quedan algo máis de 110 quilómetros ata Santiago, por riba dos 100 que hai que percorrer a pé para pedir a Compostela. Por iso cada mañá as súas rúas énchense de mochilas recén estreadas. A vila medrou ao ritmo das peregrinacións: a finais do século XIII xa tiña dúas igrexas, San Salvador e Santa Mariña, e o mosteiro da Madalena, cuxos relixiosos atendían os peregrinos. Da súa fortaleza medieval só queda unha torre redonda duns 14 metros. Subir a Rúa Maior coa mochila ao lombo é o primeiro xesto de moitos: o que levas dentro acompañarate ata o Obradoiro.",
        curiosities: [
          "Sarria é o lugar onde máis peregrinos comezan o Camiño de Santiago.",
          "Elías Valiña, o sacerdote que encheu o Camiño Francés de frechas amarelas, naceu en 1929 en Lier, unha parroquia de Sarria.",
          "O antigo hospital de San Antón fundouse en 1589 para atender os peregrinos que volvían de Santiago.",
        ],
        extraTitle: "Consellos para os teus últimos 100 km",
        extraBody:
          "- Peso: intenta que a mochila non pase do 10 % do teu peso; o que non uses a diario, mellor na casa.\n- Credencial: sela polo menos dúas veces ao día; necesitaraa para pedir a Compostela en Santiago.\n- Pés: calzado xa usado e calcetíns sen costuras. Coida calquera rozadura en canto apareza.\n- Choiva: en Galicia, un chuvasqueiro e unha funda para a mochila nunca sobran.\n- Auga e descansos: bebe a miúdo e para cada hora ou dúas, aínda que non o pidas.\n- Respecto: deixa fontes, cruceiros e marcos tal e como os atopaches.",
        recommendation:
          "Sobe a Rúa Maior ata a torre da antiga fortaleza e, xa de saída, cruza a ponte medieval da Áspera, de tres arcos, sobre o río Celeiro.",
        unlockHint: "No casco histórico de Sarria, arredor da Rúa Maior.",
      },
    },
  },

  /* 02 ─ km 100 ─────────────────────────────────────────────────────── */
  {
    slug: "mojon-100",
    number: 2,
    category: "symbols",
    rarity: "special",
    locality: "portomarin",
    placeName: "A Pena (Paradela)",
    illustration: "mojon",
    extraType: "symbol",
    isMain: false,
    milestone: { lat: 42.7856, lon: -7.5426, radiusM: 250 },
    tr: {
      es: {
        title: "El mojón del kilómetro 100",
        teaser: "Desde aquí, Santiago se cuenta con dos cifras.",
        story:
          "En Galicia, el Camino está jalonado de mojones de granito con la concha de vieira sobre fondo azul, la flecha amarilla y una placa con la distancia que falta hasta Santiago. Entre Sarria y Portomarín, en A Pena (Ferreiros, Paradela), aparece uno de los más esperados: el que marca 100 kilómetros. Es foto obligada y todo un símbolo para quienes empiezan en Sarria, porque 100 kilómetros a pie es la distancia mínima para pedir la Compostela. Muchos peregrinos se detienen aquí un momento para mirar atrás y, sobre todo, adelante: desde este punto, la cuenta atrás hasta el Obradoiro ya no se detiene.",
        curiosities: [
          "Los mojones gallegos indican la distancia con precisión de metros: uno cerca de Lavacolla marca 10,140 km.",
          "Además de los mojones, el Camino se señala con flechas amarillas y conchas de vieira en muros, postes y calles.",
          "Por respeto al Camino y a quien viene detrás, no escribas ni pintes sobre los mojones.",
        ],
        extraTitle: "Cómo leer un mojón",
        extraBody:
          "- La concha de vieira sobre azul confirma que sigues el Camino.\n- La flecha amarilla indica la dirección en cruces y desvíos.\n- La placa muestra los kilómetros que faltan hasta Santiago, con decimales.\n- Si dudas en un cruce, busca el siguiente mojón o una flecha antes de seguir.",
        recommendation:
          "Haz la foto del kilómetro 100 y regálate el tramo siguiente, entre aldeas y caminos de carro, para caminar un rato en silencio.",
        unlockHint: "Entre Sarria y Portomarín, en A Pena (Ferreiros, Paradela).",
      },
      en: {
        title: "The 100 km waymarker",
        teaser: "From here on, Santiago is counted in two digits.",
        story:
          "In Galicia the Camino is lined with granite waymarkers showing the scallop shell on a blue background, the yellow arrow and a plaque with the distance left to Santiago. Between Sarria and Portomarín, at A Pena (Ferreiros, Paradela), stands one of the most eagerly awaited: the one marking 100 kilometres. It is a must-have photo and a real symbol for those starting in Sarria, because 100 kilometres on foot is the minimum distance to request the Compostela. Many pilgrims pause here for a moment to look back and, above all, ahead: from this point, the countdown to the Obradoiro never stops.",
        curiosities: [
          "Galician waymarkers give the distance down to the metre: one near Lavacolla reads 10.140 km.",
          "Besides the stone markers, the Camino is signposted with yellow arrows and scallop shells on walls, posts and streets.",
          "Out of respect for the Camino and for those coming behind you, please don't write or paint on the markers.",
        ],
        extraTitle: "How to read a waymarker",
        extraBody:
          "- The scallop shell on blue confirms you are on the Camino.\n- The yellow arrow shows the direction at junctions and turns.\n- The plaque shows the kilometres left to Santiago, with decimals.\n- If in doubt at a junction, look for the next marker or arrow before carrying on.",
        recommendation:
          "Take your 100 km photo and treat yourself to the next stretch, between hamlets and old cart tracks, to walk for a while in silence.",
        unlockHint: "Between Sarria and Portomarín, at A Pena (Ferreiros, Paradela).",
      },
      gl: {
        title: "O marco do quilómetro 100",
        teaser: "Desde aquí, Santiago cóntase con dúas cifras.",
        story:
          "En Galicia, o Camiño está balizado con marcos de granito coa cuncha de vieira sobre fondo azul, a frecha amarela e unha placa coa distancia que falta ata Santiago. Entre Sarria e Portomarín, na Pena (Ferreiros, Paradela), aparece un dos máis agardados: o que marca 100 quilómetros. É foto obrigada e todo un símbolo para quen comeza en Sarria, porque 100 quilómetros a pé é a distancia mínima para pedir a Compostela. Moitos peregrinos detéñense aquí un momento para mirar atrás e, sobre todo, adiante: desde este punto, a conta atrás ata o Obradoiro xa non se detén.",
        curiosities: [
          "Os marcos galegos indican a distancia con precisión de metros: un preto da Lavacolla marca 10,140 km.",
          "Ademais dos marcos, o Camiño sinálase con frechas amarelas e cunchas de vieira en muros, postes e rúas.",
          "Por respecto ao Camiño e a quen vén detrás, non escribas nin pintes sobre os marcos.",
        ],
        extraTitle: "Como ler un marco",
        extraBody:
          "- A cuncha de vieira sobre azul confirma que segues o Camiño.\n- A frecha amarela indica a dirección en cruces e desvíos.\n- A placa amosa os quilómetros que faltan ata Santiago, con decimais.\n- Se dubidas nun cruce, busca o seguinte marco ou unha frecha antes de continuar.",
        recommendation:
          "Fai a foto do quilómetro 100 e regálate o treito seguinte, entre aldeas e corredoiras, para camiñar un anaco en silencio.",
        unlockHint: "Entre Sarria e Portomarín, na Pena (Ferreiros, Paradela).",
      },
    },
  },

  /* 03 ─ Portomarín: el puente ─────────────────────────────────────── */
  {
    slug: "el-puente",
    number: 3,
    category: "heritage",
    rarity: "common",
    locality: "portomarin",
    placeName: "Portomarín",
    illustration: "puente",
    extraType: "history",
    isMain: true,
    milestone: { lat: 42.8072, lon: -7.6158, radiusM: 400 },
    tr: {
      es: {
        title: "El puente",
        teaser: "El pueblo que se mudó de sitio.",
        story:
          "Portomarín nació junto a un puente sobre el río Miño, de origen romano y reconstruido en la Edad Media, y creció al calor del Camino. Su historia dio un vuelco con la presa de Belesar, cuyas obras terminaron en 1962: el agua iba a cubrir el pueblo viejo. Sus edificios más valiosos se desmontaron y se volvieron a levantar en el cercano Monte do Cristo, donde está la villa actual. Hoy los peregrinos cruzan el embalse por un puente moderno y suben una escalinata para entrar en el pueblo. Cuando baja el nivel del agua, todavía asoman restos de las antiguas casas, del malecón y del puente primitivo.",
        curiosities: [
          "La presa de Belesar es la más grande de Galicia; su embalse anegó casi 5.000 hectáreas de tierra fértil.",
          "El nuevo Portomarín se levantó a apenas medio kilómetro de su emplazamiento original.",
          "El Domingo de Resurrección se celebra la Festa do Augardente, la fiesta del aguardiente, en la plaza frente a la iglesia.",
        ],
        extraTitle: "Un pueblo trasladado piedra a piedra",
        extraBody:
          "Las obras de la presa de Belesar empezaron en 1957 y terminaron en 1962.\nAntes de que el agua cubriera el valle, se llevaron al Monte do Cristo los edificios más importantes, entre ellos la iglesia de San Nicolás y la portada románica de la iglesia de San Pedro.\nLas piedras se numeraron para volver a montarlas en el mismo orden.\nEl Portomarín medieval había sido declarado conjunto histórico-artístico por su importancia en el Camino.",
        recommendation:
          "Al llegar, sube la escalinata y busca un rato de calma frente a la iglesia-fortaleza; luego asómate al embalse e imagina el pueblo que quedó bajo el agua. Si es Pascua, no te pierdas la Festa do Augardente.",
        unlockHint: "En el casco urbano de Portomarín.",
      },
      en: {
        title: "The bridge",
        teaser: "The village that moved house.",
        story:
          "Portomarín was born next to a bridge over the river Miño, Roman in origin and rebuilt in the Middle Ages, and it grew thanks to the Camino. Its history took a sharp turn with the Belesar dam, completed in 1962: the water was going to cover the old village. Its most valuable buildings were taken apart and rebuilt on the nearby Monte do Cristo, where the town stands today. Pilgrims now cross the reservoir on a modern bridge and climb a flight of stone steps to enter the village. When the water level drops, remains of the old houses, the embankment and the original bridge still emerge.",
        curiosities: [
          "The Belesar dam is the largest in Galicia; its reservoir flooded almost 5,000 hectares of fertile land.",
          "The new Portomarín was built barely half a kilometre from its original site.",
          "On Easter Sunday the town holds the Festa do Augardente, the local brandy festival, in the square in front of the church.",
        ],
        extraTitle: "A village moved stone by stone",
        extraBody:
          "Work on the Belesar dam began in 1957 and ended in 1962.\nBefore the water covered the valley, the most important buildings were moved to the Monte do Cristo, including the church of San Nicolás and the Romanesque doorway of the church of San Pedro.\nThe stones were numbered so they could be put back together in the same order.\nMedieval Portomarín had been declared a historic-artistic site because of its importance on the Camino.",
        recommendation:
          "When you arrive, climb the steps and take a quiet moment in front of the fortress-church; then look out over the reservoir and imagine the village that lies beneath the water. If it's Easter, don't miss the Festa do Augardente.",
        unlockHint: "In the centre of Portomarín.",
      },
      gl: {
        title: "A ponte",
        teaser: "A vila que cambiou de sitio.",
        story:
          "Portomarín naceu xunto a unha ponte sobre o río Miño, de orixe romana e reconstruída na Idade Media, e medrou ao amparo do Camiño. A súa historia deu un xiro coa presa de Belesar, cuxas obras remataron en 1962: a auga ía cubrir a vila vella. Os seus edificios máis valiosos desmontáronse e volvéronse erguer no próximo Monte do Cristo, onde está a vila actual. Hoxe os peregrinos cruzan o encoro por unha ponte moderna e soben unha escalinata para entrar na vila. Cando baixa o nivel da auga, aínda asoman restos das antigas casas, do malecón e da ponte primitiva.",
        curiosities: [
          "A presa de Belesar é a máis grande de Galicia; o seu encoro asolagou case 5.000 hectáreas de terra fértil.",
          "O novo Portomarín levantouse a apenas medio quilómetro do seu emprazamento orixinal.",
          "O Domingo de Pascua celébrase a Festa do Augardente na praza fronte á igrexa.",
        ],
        extraTitle: "Unha vila trasladada pedra a pedra",
        extraBody:
          "As obras da presa de Belesar comezaron en 1957 e remataron en 1962.\nAntes de que a auga cubrise o val, leváronse ao Monte do Cristo os edificios máis importantes, entre eles a igrexa de San Nicolao e a portada románica da igrexa de San Pedro.\nAs pedras numeráronse para volvelas montar na mesma orde.\nO Portomarín medieval fora declarado conxunto histórico-artístico pola súa importancia no Camiño.",
        recommendation:
          "Ao chegar, sobe a escalinata e busca un intre de calma fronte á igrexa-fortaleza; despois asómate ao encoro e imaxina a vila que quedou baixo a auga. Se é Pascua, non perdas a Festa do Augardente.",
        unlockHint: "No casco urbano de Portomarín.",
      },
    },
  },

  /* 04 ─ Portomarín: San Nicolás ───────────────────────────────────── */
  {
    slug: "san-nicolas",
    number: 4,
    category: "heritage",
    rarity: "special",
    locality: "portomarin",
    placeName: "Portomarín",
    illustration: "san-nicolas",
    extraType: "heritage",
    isMain: false,
    milestone: { lat: 42.8077, lon: -7.6155, radiusM: 150 },
    tr: {
      es: {
        title: "La iglesia-fortaleza de San Nicolás",
        teaser: "Un templo que viajó piedra a piedra.",
        story:
          "En el centro de Portomarín se alza una iglesia que parece un castillo. La levantó la Orden de San Juan de Jerusalén entre finales del siglo XII y comienzos del XIII, con torres en las esquinas, adarve y almenas, porque debía ser a la vez templo y fortaleza junto al Miño; por eso también se la conoce como San Xoán. En 1962, ante la llegada del embalse de Belesar, se desmontó piedra a piedra y se reconstruyó en el nuevo pueblo. Sus tres portadas románicas son un pequeño museo al aire libre: en la principal, los veinticuatro ancianos del Apocalipsis rodean a Cristo en majestad.",
        curiosities: [
          "Fue declarada monumento histórico-artístico en 1931.",
          "Dos rosetones iluminan su única nave: uno en la fachada occidental y otro sobre el arco del ábside.",
          "En la portada sur aparece San Nicolás, obispo, junto a dos figuras que sostienen su báculo y su libro.",
        ],
        extraTitle: "Qué mirar en sus portadas",
        extraBody:
          "- Portada principal (oeste): Cristo Pantocrátor rodeado por los 24 ancianos del Apocalipsis.\n- Portada norte: la Anunciación y figuras fantásticas, como sirenas y aves con cabeza humana.\n- Portada sur: San Nicolás con dos figuras que sostienen el báculo y el libro.\n- Arriba, las almenas y el adarve recuerdan su función defensiva.",
        recommendation:
          "Rodea el templo despacio para descubrir sus tres portadas; la luz de última hora de la tarde resalta los relieves de la piedra.",
        unlockHint: "En el centro de Portomarín, junto a la plaza principal.",
      },
      en: {
        title: "The fortress-church of San Nicolás",
        teaser: "A church that travelled stone by stone.",
        story:
          "In the centre of Portomarín rises a church that looks like a castle. It was built by the Order of Saint John of Jerusalem between the late 12th and early 13th centuries, with towers at its corners, a wall-walk and battlements, because it had to be both a church and a fortress beside the Miño; that is why it is also known as San Xoán. In 1962, as the Belesar reservoir was about to flood the valley, it was taken apart stone by stone and rebuilt in the new village. Its three Romanesque doorways are a small open-air museum: on the main one, the twenty-four elders of the Apocalypse surround Christ in majesty.",
        curiosities: [
          "It was declared a historic-artistic monument in 1931.",
          "Two rose windows light its single nave: one in the west front and another above the apse arch.",
          "The south doorway shows Saint Nicholas as a bishop, with two figures holding his crozier and his book.",
        ],
        extraTitle: "What to look for on its doorways",
        extraBody:
          "- Main doorway (west): Christ Pantocrator surrounded by the 24 elders of the Apocalypse.\n- North doorway: the Annunciation and fantastic figures such as sirens and birds with human heads.\n- South doorway: Saint Nicholas with two figures holding his crozier and book.\n- Up above, the battlements and wall-walk recall its defensive role.",
        recommendation:
          "Walk slowly around the church to discover its three doorways; late-afternoon light brings out the carvings in the stone.",
        unlockHint: "In the centre of Portomarín, by the main square.",
      },
      gl: {
        title: "A igrexa-fortaleza de San Nicolao",
        teaser: "Un templo que viaxou pedra a pedra.",
        story:
          "No centro de Portomarín érguese unha igrexa que parece un castelo. Levantouna a Orde de San Xoán de Xerusalén entre finais do século XII e comezos do XIII, con torres nas esquinas, adarve e ameas, porque debía ser á vez templo e fortaleza á beira do Miño; por iso tamén se coñece como San Xoán. En 1962, ante a chegada do encoro de Belesar, desmontouse pedra a pedra e reconstruíuse na nova vila. As súas tres portadas románicas son un pequeno museo ao aire libre: na principal, os vinte e catro anciáns da Apocalipse rodean a Cristo en maxestade.",
        curiosities: [
          "Foi declarada monumento histórico-artístico en 1931.",
          "Dous rosetóns iluminan a súa única nave: un na fachada occidental e outro sobre o arco da ábsida.",
          "Na portada sur aparece San Nicolao, bispo, xunto a dúas figuras que suxeitan o báculo e o libro.",
        ],
        extraTitle: "Que mirar nas súas portadas",
        extraBody:
          "- Portada principal (oeste): Cristo Pantocrátor rodeado polos 24 anciáns da Apocalipse.\n- Portada norte: a Anunciación e figuras fantásticas, como sereas e aves con cabeza humana.\n- Portada sur: San Nicolao con dúas figuras que suxeitan o báculo e o libro.\n- Arriba, as ameas e o adarve lembran a súa función defensiva.",
        recommendation:
          "Rodea o templo amodo para descubrir as súas tres portadas; a luz da última hora da tarde realza os relevos da pedra.",
        unlockHint: "No centro de Portomarín, xunto á praza principal.",
      },
    },
  },

  /* 05 ─ Castromaior ────────────────────────────────────────────────── */
  {
    slug: "el-castro",
    number: 5,
    category: "history",
    rarity: "special",
    locality: "palas-de-rei",
    placeName: "Castromaior (Portomarín)",
    illustration: "castro",
    extraType: "history",
    isMain: false,
    milestone: { lat: 42.8332, lon: -7.7199, radiusM: 250 },
    tr: {
      es: {
        title: "El castro de Castromaior",
        teaser: "Un poblado fortificado mucho antes del Camino.",
        story:
          "Poco después de Portomarín, el Camino pasa junto a uno de los yacimientos más llamativos del recorrido: el castro de Castromaior. Los castros eran poblados fortificados de la Edad del Hierro, característicos del noroeste de la península, con casas de piedra protegidas por murallas y fosos. En Castromaior se distingue un recinto principal, más alto, al que se unen cuatro plataformas hacia el este y otra hacia el oeste, delimitadas por líneas de muralla, defensas de tierra y fosos que le dan un aspecto de fortaleza. El nombre del lugar lo delata: viene del latín castrum. Caminar a su lado es asomarse a la Galicia de hace más de dos mil años.",
        curiosities: [
          "El topónimo Castromaior procede del latín castrum, «fortaleza» o «poblado fortificado».",
          "Los castros son tan comunes en esta tierra que solo en el municipio de Melide se han localizado 18.",
          "Castromaior es una pequeña aldea de la etapa Portomarín–Palas de Rei.",
        ],
        extraTitle: "¿Qué es un castro?",
        extraBody:
          "Los castros son poblados fortificados de la Edad del Hierro del noroeste de la península ibérica.\n- Se levantaban en lugares elevados y fáciles de defender.\n- Se protegían con murallas, terraplenes y fosos.\n- Dentro, las casas solían ser de piedra y de planta circular.\nRespeta el yacimiento: no subas a los muros ni muevas piedras.",
        recommendation:
          "Desvíate unos pasos del Camino para recorrer el castro con calma: desde lo alto se entiende por qué eligieron este lugar.",
        unlockHint: "Junto al Camino, en la aldea de Castromaior.",
      },
      en: {
        title: "The hillfort of Castromaior",
        teaser: "A fortified village long before the Camino.",
        story:
          "Shortly after Portomarín, the Camino passes one of the most striking archaeological sites of the route: the castro of Castromaior. Castros were fortified Iron Age villages typical of north-western Iberia, with stone houses protected by walls and ditches. At Castromaior you can make out a higher main enclosure, joined by four platforms to the east and another to the west, bounded by lines of wall, earth defences and ditches that give it the look of a fortress. The place name gives it away: it comes from the Latin castrum. Walking past it is like glimpsing the Galicia of more than two thousand years ago.",
        curiosities: [
          "The place name Castromaior comes from the Latin castrum, a “fortress” or “fortified settlement”.",
          "Castros are so common here that 18 have been located in the municipality of Melide alone.",
          "Castromaior is a small hamlet on the Portomarín–Palas de Rei stage.",
        ],
        extraTitle: "What is a castro?",
        extraBody:
          "Castros are fortified Iron Age settlements of north-western Iberia.\n- They were built on high ground that was easy to defend.\n- They were protected by walls, earthworks and ditches.\n- Inside, houses were usually made of stone with a round floor plan.\nRespect the site: don't climb on the walls or move any stones.",
        recommendation:
          "Step off the Camino for a moment to explore the castro calmly: from the top you'll understand why this spot was chosen.",
        unlockHint: "Beside the Camino, in the hamlet of Castromaior.",
      },
      gl: {
        title: "O castro de Castromaior",
        teaser: "Un poboado fortificado moito antes do Camiño.",
        story:
          "Pouco despois de Portomarín, o Camiño pasa xunto a un dos xacementos máis rechamantes do percorrido: o castro de Castromaior. Os castros eran poboados fortificados da Idade do Ferro, característicos do noroeste peninsular, con casas de pedra protexidas por murallas e foxos. En Castromaior distínguese un recinto principal, máis alto, ao que se unen catro plataformas cara ao leste e outra cara ao oeste, delimitadas por liñas de muralla, defensas de terra e foxos que lle dan aspecto de fortaleza. O nome do lugar delátao: vén do latín castrum. Camiñar ao seu carón é asomarse á Galicia de hai máis de dous mil anos.",
        curiosities: [
          "O topónimo Castromaior procede do latín castrum, «fortaleza» ou «poboado fortificado».",
          "Os castros son tan comúns nesta terra que só no concello de Melide se localizaron 18.",
          "Castromaior é unha pequena aldea da etapa Portomarín–Palas de Rei.",
        ],
        extraTitle: "Que é un castro?",
        extraBody:
          "Os castros son poboados fortificados da Idade do Ferro do noroeste da península ibérica.\n- Erguíanse en lugares elevados e fáciles de defender.\n- Protexíanse con murallas, terrapléns e foxos.\n- Dentro, as casas adoitaban ser de pedra e de planta circular.\nRespecta o xacemento: non subas aos muros nin movas pedras.",
        recommendation:
          "Desvíate uns pasos do Camiño para percorrer o castro con calma: desde o alto enténdese por que escolleron este lugar.",
        unlockHint: "Xunto ao Camiño, na aldea de Castromaior.",
      },
    },
  },

  /* 06 ─ Palas de Rei: la flecha ───────────────────────────────────── */
  {
    slug: "la-flecha",
    number: 6,
    category: "symbols",
    rarity: "common",
    locality: "palas-de-rei",
    placeName: "Palas de Rei",
    illustration: "flecha",
    extraType: "quiz",
    isMain: true,
    milestone: { lat: 42.8736, lon: -7.8694, radiusM: 400 },
    tr: {
      es: {
        title: "La flecha",
        teaser: "La señal más humilde y la más querida.",
        story:
          "Palas de Rei es parada histórica del Camino: la guía medieval del Códice Calixtino ya la cita, y su nombre se relaciona con un antiguo palacio real, el Palatium Regis que aparece en un documento de 1153. Aquí, como en todo el recorrido, la guía más fiel es una simple flecha amarilla pintada en piedras, muros y postes. La idea fue de Elías Valiña, el cura de O Cebreiro, nacido en 1929 en Lier (Sarria): en los años ochenta recorrió el Camino Francés señalizándolo con pintura amarilla y recuperó tramos perdidos desde Francia hasta Galicia. Gracias a aquellas flechas, millones de peregrinos han encontrado su camino sin necesidad de mapas.",
        curiosities: [
          "Elías Valiña dirigió en 1982 la publicación de una Guía del Peregrino del Camino de Santiago.",
          "Su tesis doctoral, leída en 1965, se tituló «El Camino de Santiago: estudio histórico-jurídico».",
          "En el municipio de Palas de Rei se alza el castillo de Pambre, del siglo XIV, una de las fortalezas medievales mejor conservadas de Galicia.",
        ],
        extraTitle: "Quiz: los símbolos del Camino",
        extraBody: "Tres preguntas rápidas sobre las señales que te guían. ¿Te atreves?",
        quiz: [
          {
            q: "¿Quién empezó a pintar las flechas amarillas del Camino Francés?",
            options: ["Un rey medieval", "Elías Valiña, el cura de O Cebreiro", "Un club de ciclistas"],
            answer: 1,
          },
          {
            q: "¿Qué símbolo aparece sobre fondo azul en los mojones gallegos?",
            options: ["La concha de vieira", "Una estrella", "Una campana"],
            answer: 0,
          },
          {
            q: "¿Cuántos kilómetros hay que recorrer a pie, como mínimo, para pedir la Compostela?",
            options: ["50 km", "100 km", "200 km"],
            answer: 1,
          },
        ],
        recommendation:
          "Antes de seguir, acércate a la iglesia de San Tirso, patrón de Palas de Rei, y juega a contar flechas amarillas al salir del pueblo.",
        unlockHint: "En el centro de Palas de Rei.",
      },
      en: {
        title: "The arrow",
        teaser: "The humblest sign, and the most beloved.",
        story:
          "Palas de Rei is a historic stop on the Camino: the medieval guide in the Codex Calixtinus already mentions it, and its name is linked to an old royal palace, the Palatium Regis recorded in a document from 1153. Here, as along the whole route, your most faithful guide is a simple yellow arrow painted on stones, walls and posts. It was the idea of Elías Valiña, the parish priest of O Cebreiro, born in 1929 in Lier (Sarria): in the 1980s he travelled the French Way marking it with yellow paint and recovered lost stretches from France to Galicia. Thanks to those arrows, millions of pilgrims have found their way without needing a map.",
        curiosities: [
          "In 1982 Elías Valiña directed the publication of a Pilgrim's Guide to the Camino de Santiago.",
          "His doctoral thesis, defended in 1965, was titled “The Camino de Santiago: a historical and legal study”.",
          "The municipality of Palas de Rei is home to the 14th-century Pambre castle, one of the best-preserved medieval fortresses in Galicia.",
        ],
        extraTitle: "Quiz: the symbols of the Camino",
        extraBody: "Three quick questions about the signs that guide you. Up for it?",
        quiz: [
          {
            q: "Who started painting the yellow arrows on the French Way?",
            options: ["A medieval king", "Elías Valiña, the priest of O Cebreiro", "A cycling club"],
            answer: 1,
          },
          {
            q: "Which symbol appears on a blue background on Galician waymarkers?",
            options: ["The scallop shell", "A star", "A bell"],
            answer: 0,
          },
          {
            q: "What is the minimum distance on foot to request the Compostela?",
            options: ["50 km", "100 km", "200 km"],
            answer: 1,
          },
        ],
        recommendation:
          "Before moving on, stop by the church of San Tirso, patron saint of Palas de Rei, and play at counting yellow arrows as you leave town.",
        unlockHint: "In the centre of Palas de Rei.",
      },
      gl: {
        title: "A frecha",
        teaser: "O sinal máis humilde e o máis querido.",
        story:
          "Palas de Rei é parada histórica do Camiño: a guía medieval do Códice Calixtino xa a cita, e o seu nome relaciónase cun antigo pazo real, o Palatium Regis que aparece nun documento de 1153. Aquí, como en todo o percorrido, a guía máis fiel é unha simple frecha amarela pintada en pedras, muros e postes. A idea foi de Elías Valiña, o cura do Cebreiro, nado en 1929 en Lier (Sarria): nos anos oitenta percorreu o Camiño Francés sinalizándoo con pintura amarela e recuperou treitos perdidos desde Francia ata Galicia. Grazas a aquelas frechas, millóns de peregrinos atoparon o seu camiño sen necesidade de mapas.",
        curiosities: [
          "Elías Valiña dirixiu en 1982 a publicación dunha Guía do Peregrino do Camiño de Santiago.",
          "A súa tese de doutoramento, defendida en 1965, titulouse «El Camino de Santiago: estudio histórico-jurídico».",
          "No concello de Palas de Rei érguese o castelo de Pambre, do século XIV, unha das fortalezas medievais mellor conservadas de Galicia.",
        ],
        extraTitle: "Quiz: os símbolos do Camiño",
        extraBody: "Tres preguntas rápidas sobre os sinais que te guían. Atréveste?",
        quiz: [
          {
            q: "Quen comezou a pintar as frechas amarelas do Camiño Francés?",
            options: ["Un rei medieval", "Elías Valiña, o cura do Cebreiro", "Un clube de ciclistas"],
            answer: 1,
          },
          {
            q: "Que símbolo aparece sobre fondo azul nos marcos galegos?",
            options: ["A cuncha de vieira", "Unha estrela", "Unha campá"],
            answer: 0,
          },
          {
            q: "Cantos quilómetros hai que percorrer a pé, como mínimo, para pedir a Compostela?",
            options: ["50 km", "100 km", "200 km"],
            answer: 1,
          },
        ],
        recommendation:
          "Antes de seguir, achégate á igrexa de San Tirso, patrón de Palas de Rei, e xoga a contar frechas amarelas ao saír da vila.",
        unlockHint: "No centro de Palas de Rei.",
      },
    },
  },

  /* 07 ─ Leboreiro ──────────────────────────────────────────────────── */
  {
    slug: "leboreiro",
    number: 7,
    category: "heritage",
    rarity: "common",
    locality: "melide",
    placeName: "Leboreiro (Melide)",
    illustration: "leboreiro",
    extraType: "heritage",
    isMain: false,
    milestone: { lat: 42.8882, lon: -7.9655, radiusM: 200 },
    tr: {
      es: {
        title: "Santa María de Leboreiro",
        teaser: "Una Virgen de piedra que vigila el Camino.",
        story:
          "Leboreiro es una pequeña aldea de Melide atravesada por el Camino, con calzada empedrada, hórreos y casas de granito. Su iglesia de Santa María, levantada entre finales del siglo XIII y el XIV, está a caballo entre el románico y el gótico: tiene ábside circular y, sobre la puerta, un tímpano con la figura de la Virgen. Dentro guarda pinturas murales del siglo XVI. En la aldea hubo también un hospital de peregrinos, reedificado en el siglo XV por Sancho de Ulloa. Cuenta una leyenda local que una imagen de la Virgen apareció junto a una fuente y que, cada vez que la llevaban a la iglesia, regresaba a su manantial, hasta que la tallaron en el tímpano.",
        curiosities: [
          "Las pinturas murales del interior, del siglo XVI, muestran escenas como la Anunciación, la Crucifixión o San Sebastián.",
          "Sancho de Ulloa reedificó en el siglo XV el hospital de peregrinos de Leboreiro.",
          "Poco después, el Camino entra en Melide por Furelos, cuya iglesia de San Juan conserva elementos románicos del siglo XIII.",
        ],
        extraTitle: "Un tímpano para mirar despacio",
        extraBody:
          "- Busca la figura de la Virgen en el tímpano de la puerta principal.\n- Fíjate en los canecillos, las piezas de piedra que sostienen el alero: cada uno es distinto.\n- Si la iglesia está abierta, entra a ver las pinturas murales del siglo XVI.\n- Fuera, observa la calzada empedrada y los hórreos de la aldea.",
        recommendation:
          "Haz una pausa en el atrio de la iglesia: es uno de los rincones más tranquilos de la etapa antes de llegar a Melide.",
        unlockHint: "En la aldea de Leboreiro, junto a la iglesia de Santa María.",
      },
      en: {
        title: "Santa María de Leboreiro",
        teaser: "A stone Virgin watching over the Camino.",
        story:
          "Leboreiro is a small hamlet in Melide crossed by the Camino, with a cobbled road, hórreos (raised granaries) and granite houses. Its church of Santa María, built between the late 13th and the 14th century, sits halfway between Romanesque and Gothic: it has a round apse and, above the door, a tympanum with the figure of the Virgin. Inside it keeps 16th-century wall paintings. The hamlet also had a pilgrims' hospital, rebuilt in the 15th century by Sancho de Ulloa. A local legend tells that an image of the Virgin appeared by a spring and that, every time it was taken to the church, it returned to its spring, until it was carved into the tympanum.",
        curiosities: [
          "The 16th-century wall paintings inside show scenes such as the Annunciation, the Crucifixion and Saint Sebastian.",
          "Sancho de Ulloa rebuilt Leboreiro's pilgrims' hospital in the 15th century.",
          "Shortly afterwards, the Camino enters Melide through Furelos, whose church of San Xoán keeps 13th-century Romanesque features.",
        ],
        extraTitle: "A tympanum worth a slow look",
        extraBody:
          "- Find the figure of the Virgin on the tympanum above the main door.\n- Look at the corbels, the stone pieces holding up the eaves: each one is different.\n- If the church is open, go in to see the 16th-century wall paintings.\n- Outside, notice the cobbled road and the village's hórreos.",
        recommendation:
          "Take a break in the church porch: it is one of the quietest spots of the stage before reaching Melide.",
        unlockHint: "In the hamlet of Leboreiro, by the church of Santa María.",
      },
      gl: {
        title: "Santa María do Leboreiro",
        teaser: "Unha Virxe de pedra que vixía o Camiño.",
        story:
          "O Leboreiro é unha pequena aldea de Melide atravesada polo Camiño, con calzada empedrada, hórreos e casas de granito. A súa igrexa de Santa María, levantada entre finais do século XIII e o XIV, está a cabalo entre o románico e o gótico: ten ábsida circular e, sobre a porta, un tímpano coa figura da Virxe. Dentro garda pinturas murais do século XVI. Na aldea houbo tamén un hospital de peregrinos, reedificado no século XV por Sancho de Ulloa. Conta unha lenda local que unha imaxe da Virxe apareceu xunto a unha fonte e que, cada vez que a levaban á igrexa, volvía ao seu manancial, ata que a tallaron no tímpano.",
        curiosities: [
          "As pinturas murais do interior, do século XVI, amosan escenas como a Anunciación, a Crucifixión ou San Sebastián.",
          "Sancho de Ulloa reedificou no século XV o hospital de peregrinos do Leboreiro.",
          "Pouco despois, o Camiño entra en Melide por Furelos, cuxa igrexa de San Xoán conserva elementos románicos do século XIII.",
        ],
        extraTitle: "Un tímpano para mirar amodo",
        extraBody:
          "- Busca a figura da Virxe no tímpano da porta principal.\n- Fíxate nos canzorros, as pezas de pedra que soportan o beirado: cada un é distinto.\n- Se a igrexa está aberta, entra ver as pinturas murais do século XVI.\n- Fóra, observa a calzada empedrada e os hórreos da aldea.",
        recommendation:
          "Fai unha pausa no adro da igrexa: é un dos recunchos máis tranquilos da etapa antes de chegar a Melide.",
        unlockHint: "Na aldea do Leboreiro, xunto á igrexa de Santa María.",
      },
    },
  },

  /* 08 ─ Melide: el encuentro ──────────────────────────────────────── */
  {
    slug: "el-encuentro",
    number: 8,
    category: "history",
    rarity: "common",
    locality: "melide",
    placeName: "Melide",
    illustration: "encuentro",
    extraType: "gastronomy",
    isMain: true,
    milestone: { lat: 42.9146, lon: -8.0136, radiusM: 400 },
    tr: {
      es: {
        title: "El encuentro",
        teaser: "Dos caminos que se hacen uno.",
        story:
          "En Melide se unen dos de las grandes rutas jacobeas: el Camino Francés y el Camino Primitivo, que llega desde Oviedo. Este último pasa por ser el más antiguo, porque, según la tradición, el rey Alfonso II de Asturias lo recorrió en el siglo IX para visitar el sepulcro del apóstol recién descubierto, lo que lo convertiría en el primer peregrino conocido. Desde Melide, quienes vienen por ambas rutas comparten ya camino, albergues y mesa. La villa, documentada desde 1140, guarda junto a la capilla de San Roque un cruceiro del siglo XIV que Castelao consideraba el más antiguo de Galicia, y un museo instalado en un antiguo hospital de peregrinos fundado en 1502.",
        curiosities: [
          "En Galicia, al Camino Primitivo también se le llama Camiño de Oviedo.",
          "La iglesia de Santa María de Melide, de finales del siglo XII, fue declarada Monumento Nacional.",
          "De la desaparecida iglesia de San Pedro se conserva la portada del siglo XIII, hoy en la capilla de San Roque.",
        ],
        extraTitle: "Pulpo á feira",
        extraBody:
          "Melide es famosa entre los peregrinos por su pulpo á feira (polbo á feira), un plato de fiesta y de feria.\n- Se cuece entero, tradicionalmente en ollas de cobre, y antes se «asusta» metiéndolo y sacándolo tres veces del agua hirviendo.\n- Se corta con tijeras en rodajas y se sirve sobre un plato de madera.\n- Se aliña con aceite de oliva, pimentón dulce o picante y sal gorda.\n- Lo acompañan los cachelos: patatas cocidas con piel.",
        recommendation:
          "Comparte una ración de pulpo á feira con pan y cachelos con alguien que hayas conocido en el Camino: en Melide, el encuentro también se celebra en la mesa.",
        unlockHint: "En el centro de Melide.",
      },
      en: {
        title: "The meeting",
        teaser: "Two ways that become one.",
        story:
          "In Melide two of the great pilgrim routes join together: the French Way and the Primitive Way, which comes from Oviedo. The latter is said to be the oldest because, according to tradition, King Alfonso II of Asturias walked it in the 9th century to visit the newly discovered tomb of the apostle, which would make him the first known pilgrim. From Melide onwards, those arriving on both routes share the path, the hostels and the table. The town, documented since 1140, keeps a 14th-century stone cross beside the chapel of San Roque, which the artist Castelao considered the oldest in Galicia, and a museum housed in a former pilgrims' hospital founded in 1502.",
        curiosities: [
          "In Galicia the Primitive Way is also called the Camiño de Oviedo.",
          "The late-12th-century church of Santa María de Melide was declared a National Monument.",
          "The 13th-century doorway of the lost church of San Pedro survives today in the chapel of San Roque.",
        ],
        extraTitle: "Pulpo á feira",
        extraBody:
          "Melide is famous among pilgrims for its pulpo á feira (polbo á feira), a dish for festivals and fairs.\n- The octopus is boiled whole, traditionally in copper pots, after being “scared” by dipping it three times into boiling water.\n- It is cut into slices with scissors and served on a wooden plate.\n- It is dressed with olive oil, sweet or hot paprika and coarse salt.\n- It comes with cachelos: potatoes boiled in their skins.",
        recommendation:
          "Share a plate of pulpo á feira with bread and cachelos with someone you have met on the Camino: in Melide, meeting is celebrated at the table too.",
        unlockHint: "In the centre of Melide.",
      },
      gl: {
        title: "O encontro",
        teaser: "Dous camiños que se fan un.",
        story:
          "En Melide únense dúas das grandes rutas xacobeas: o Camiño Francés e o Camiño Primitivo, que chega desde Oviedo. Este último ten fama de ser o máis antigo porque, segundo a tradición, o rei Afonso II de Asturias percorreuno no século IX para visitar o sepulcro do apóstolo recén descuberto, o que o convertería no primeiro peregrino coñecido. Desde Melide, quen vén polas dúas rutas comparte xa camiño, albergues e mesa. A vila, documentada desde 1140, garda xunto á capela de San Roque un cruceiro do século XIV que Castelao consideraba o máis antigo de Galicia, e un museo instalado nun antigo hospital de peregrinos fundado en 1502.",
        curiosities: [
          "En Galicia, ao Camiño Primitivo tamén se lle chama Camiño de Oviedo.",
          "A igrexa de Santa María de Melide, de finais do século XII, foi declarada Monumento Nacional.",
          "Da desaparecida igrexa de San Pedro consérvase a portada do século XIII, hoxe na capela de San Roque.",
        ],
        extraTitle: "Polbo á feira",
        extraBody:
          "Melide é famosa entre os peregrinos polo seu polbo á feira, un prato de festa e de feira.\n- Cócese enteiro, tradicionalmente en potas de cobre, e antes «asústase» meténdoo e sacándoo tres veces da auga fervendo.\n- Córtase con tesoiras en rodas e sérvese nun prato de madeira.\n- Aderézase con aceite de oliva, pemento doce ou picante e sal grosa.\n- Acompáñano os cachelos: patacas cocidas con pel.",
        recommendation:
          "Comparte unha ración de polbo á feira con pan e cachelos con alguén que coñeceses no Camiño: en Melide, o encontro tamén se celebra na mesa.",
        unlockHint: "No centro de Melide.",
      },
    },
  },

  /* 09 ─ Ribadiso ───────────────────────────────────────────────────── */
  {
    slug: "ribadiso",
    number: 9,
    category: "history",
    rarity: "common",
    locality: "arzua",
    placeName: "Ribadiso (Arzúa)",
    illustration: "ribadiso",
    extraType: "history",
    isMain: false,
    milestone: { lat: 42.9308, lon: -8.1303, radiusM: 200 },
    tr: {
      es: {
        title: "El puente de Ribadiso",
        teaser: "Un descanso medieval junto al río Iso.",
        story:
          "Antes de llegar a Arzúa, el Camino baja hasta el río Iso y lo cruza por el puente de Ribadiso, de origen medieval. Junto a él se conserva el antiguo hospital de peregrinos, que hoy, rehabilitado, sigue cumpliendo su función como albergue público. Es uno de esos lugares donde se siente la continuidad del Camino: los peregrinos de hoy descansan junto al mismo río y entre los mismos muros de piedra que acogieron a los de hace siglos. Muchos aprovechan para quitarse las botas y refrescar los pies en el agua antes de afrontar los últimos kilómetros de la etapa hasta Arzúa.",
        curiosities: [
          "Los mojones de la zona ya marcan menos de 40 kilómetros hasta Santiago.",
          "El río Iso es uno de los cursos que, en el municipio de Arzúa, vierten sus aguas hacia el Ulla.",
          "Ribadiso es una aldea de la parroquia de Arzúa, y su entorno junto al río es hoy área recreativa.",
        ],
        extraTitle: "Hospitales de peregrinos",
        extraBody:
          "En la Edad Media surgieron a lo largo del Camino hospitales para acoger a los peregrinos: no eran solo para enfermos, también ofrecían cama, comida y descanso.\n- En Sarria, los religiosos de la Magdalena atendían peregrinos desde el siglo XIII.\n- En Melide, el hospital fundado en 1502 acoge hoy el museo de la Tierra de Melide.\n- En Ribadiso, el antiguo hospital sigue recibiendo peregrinos como albergue público.",
        recommendation:
          "Quítate las botas y descansa un rato en el prado junto al río antes de la subida final hacia Arzúa.",
        unlockHint: "Junto al puente sobre el río Iso, antes de Arzúa.",
      },
      en: {
        title: "The bridge of Ribadiso",
        teaser: "A medieval rest stop by the river Iso.",
        story:
          "Before reaching Arzúa, the Camino drops down to the river Iso and crosses it on the bridge of Ribadiso, which is medieval in origin. Next to it stands the old pilgrims' hospital which, restored, still fulfils its purpose today as a public hostel. It is one of those places where you can feel the continuity of the Camino: today's pilgrims rest by the same river and within the same stone walls that welcomed those of centuries ago. Many take the chance to pull off their boots and cool their feet in the water before tackling the last kilometres of the stage to Arzúa.",
        curiosities: [
          "Waymarkers around here already show less than 40 kilometres to Santiago.",
          "The Iso is one of the streams in the municipality of Arzúa that flow towards the river Ulla.",
          "Ribadiso is a hamlet in the parish of Arzúa, and its riverside setting is now a recreation area.",
        ],
        extraTitle: "Pilgrims' hospitals",
        extraBody:
          "In the Middle Ages, hospitals sprang up along the Camino to take in pilgrims: they were not only for the sick, they also offered a bed, food and rest.\n- In Sarria, the friars of A Magdalena cared for pilgrims from the 13th century.\n- In Melide, the hospital founded in 1502 now houses the local museum.\n- In Ribadiso, the old hospital still welcomes pilgrims as a public hostel.",
        recommendation:
          "Take off your boots and rest for a while on the meadow by the river before the final climb towards Arzúa.",
        unlockHint: "By the bridge over the river Iso, before Arzúa.",
      },
      gl: {
        title: "A ponte de Ribadiso",
        teaser: "Un descanso medieval á beira do río Iso.",
        story:
          "Antes de chegar a Arzúa, o Camiño baixa ata o río Iso e crúzao pola ponte de Ribadiso, de orixe medieval. Xunto a ela consérvase o antigo hospital de peregrinos, que hoxe, rehabilitado, segue cumprindo a súa función como albergue público. É un deses lugares onde se sente a continuidade do Camiño: os peregrinos de hoxe descansan á beira do mesmo río e entre os mesmos muros de pedra que acolleron os de hai séculos. Moitos aproveitan para quitar as botas e refrescar os pés na auga antes de enfrontar os últimos quilómetros da etapa ata Arzúa.",
        curiosities: [
          "Os marcos da zona xa sinalan menos de 40 quilómetros ata Santiago.",
          "O río Iso é un dos cursos que, no concello de Arzúa, verten as súas augas cara ao Ulla.",
          "Ribadiso é unha aldea da parroquia de Arzúa, e a súa contorna á beira do río é hoxe área recreativa.",
        ],
        extraTitle: "Hospitais de peregrinos",
        extraBody:
          "Na Idade Media xurdiron ao longo do Camiño hospitais para acoller os peregrinos: non eran só para enfermos, tamén ofrecían cama, comida e descanso.\n- En Sarria, os relixiosos da Madalena atendían peregrinos desde o século XIII.\n- En Melide, o hospital fundado en 1502 acolle hoxe o museo da Terra de Melide.\n- En Ribadiso, o antigo hospital segue recibindo peregrinos como albergue público.",
        recommendation:
          "Quita as botas e descansa un anaco no prado á beira do río antes da subida final cara a Arzúa.",
        unlockHint: "Xunto á ponte sobre o río Iso, antes de Arzúa.",
      },
    },
  },

  /* 10 ─ Arzúa: el sello ───────────────────────────────────────────── */
  {
    slug: "el-sello",
    number: 10,
    category: "symbols",
    rarity: "special",
    locality: "arzua",
    placeName: "Arzúa",
    illustration: "sello",
    extraType: "credential",
    isMain: true,
    milestone: { lat: 42.9266, lon: -8.1634, radiusM: 400 },
    tr: {
      es: {
        title: "El sello",
        teaser: "Tu credencial, página a página.",
        story:
          "Para el peregrino, cada sello es un pequeño trofeo. La credencial es un cuadernillo plegado en acordeón donde se van reuniendo los sellos de iglesias, albergues y otros lugares del Camino: acredita que estás haciendo la peregrinación, da acceso a los albergues públicos y es imprescindible para pedir la Compostela en Santiago. Conviene sellarla al menos dos veces al día. Arzúa, la «Vilanova» que citan antiguas guías jacobeas, es un buen lugar para hacerlo: la villa creció en la Edad Media gracias a las peregrinaciones y hoy presume de ser tierra de queso, el Arzúa-Ulloa, con denominación de origen protegida.",
        curiosities: [
          "Antes de las credenciales existieron las «cartas probatorias»: desde el siglo XIII, la iglesia compostelana certificaba la peregrinación para evitar falsificaciones.",
          "El modelo moderno de credencial del peregrino se diseñó en 1971.",
          "La Festa do Queixo de Arzúa se celebra desde 1975, a comienzos de marzo.",
        ],
        extraTitle: "La credencial y el queso de Arzúa",
        extraBody:
          "La credencial del peregrino:\n- Es un cuadernillo plegado en acordeón.\n- Se sella en iglesias, albergues y otros lugares del Camino.\n- Da acceso a los albergues públicos.\n- En Santiago es imprescindible para pedir la Compostela.\nEl queso Arzúa-Ulloa:\n- Tiene denominación de origen protegida y se elabora con leche de vaca.\n- El tierno es de pasta blanda y untuosa, con aroma a leche fresca y mantequilla.\n- Combina de maravilla con miel o membrillo.",
        recommendation:
          "Prueba un trozo de queso Arzúa-Ulloa con miel o membrillo y, de paso, añade un sello más a tu credencial: es el recuerdo más auténtico de Arzúa.",
        unlockHint: "En el centro de Arzúa.",
      },
      en: {
        title: "The stamp",
        teaser: "Your credential, page by page.",
        story:
          "For a pilgrim, every stamp is a small trophy. The credential is a booklet folded like an accordion in which you collect stamps from churches, hostels and other places on the Camino: it shows you are making the pilgrimage, gives you access to public hostels and is essential to request the Compostela in Santiago. It's best to get it stamped at least twice a day. Arzúa, the “Vilanova” mentioned in old pilgrim guides, is a good place to do it: the town grew in the Middle Ages thanks to the pilgrimages and today is proud to be cheese country, home of Arzúa-Ulloa, which has a protected designation of origin.",
        curiosities: [
          "Before credentials there were “letters of proof”: from the 13th century, the church of Compostela certified pilgrimages to prevent forgeries.",
          "The modern design of the pilgrim's credential dates from 1971.",
          "Arzúa's cheese festival, the Festa do Queixo, has been held since 1975, in early March.",
        ],
        extraTitle: "The credential and Arzúa's cheese",
        extraBody:
          "The pilgrim's credential:\n- It is a booklet folded like an accordion.\n- It is stamped at churches, hostels and other places on the Camino.\n- It gives access to public hostels.\n- In Santiago it is essential to request the Compostela.\nArzúa-Ulloa cheese:\n- It has a protected designation of origin and is made from cow's milk.\n- The young cheese is soft and creamy, smelling of fresh milk and butter.\n- It pairs beautifully with honey or quince paste.",
        recommendation:
          "Try a piece of Arzúa-Ulloa cheese with honey or quince paste and, while you're at it, add one more stamp to your credential: it's Arzúa's most authentic souvenir.",
        unlockHint: "In the centre of Arzúa.",
      },
      gl: {
        title: "O selo",
        teaser: "A túa credencial, páxina a páxina.",
        story:
          "Para o peregrino, cada selo é un pequeno trofeo. A credencial é un caderniño pregado en acordeón onde se van xuntando os selos de igrexas, albergues e outros lugares do Camiño: acredita que estás a facer a peregrinación, dá acceso aos albergues públicos e é imprescindible para pedir a Compostela en Santiago. Convén selala polo menos dúas veces ao día. Arzúa, a «Vilanova» que citan antigas guías xacobeas, é un bo lugar para facelo: a vila medrou na Idade Media grazas ás peregrinacións e hoxe presume de ser terra de queixo, o Arzúa-Ulloa, con denominación de orixe protexida.",
        curiosities: [
          "Antes das credenciais existiron as «cartas probatorias»: desde o século XIII, a igrexa compostelá certificaba a peregrinación para evitar falsificacións.",
          "O modelo moderno de credencial do peregrino deseñouse en 1971.",
          "A Festa do Queixo de Arzúa celébrase desde 1975, a comezos de marzo.",
        ],
        extraTitle: "A credencial e o queixo de Arzúa",
        extraBody:
          "A credencial do peregrino:\n- É un caderniño pregado en acordeón.\n- Sélase en igrexas, albergues e outros lugares do Camiño.\n- Dá acceso aos albergues públicos.\n- En Santiago é imprescindible para pedir a Compostela.\nO queixo Arzúa-Ulloa:\n- Ten denominación de orixe protexida e elabórase con leite de vaca.\n- O tenro é de pasta branda e untuosa, con aroma a leite fresco e manteiga.\n- Combina de marabilla con mel ou marmelo.",
        recommendation:
          "Proba un anaco de queixo Arzúa-Ulloa con mel ou marmelo e, de paso, engade un selo máis á túa credencial: é a lembranza máis auténtica de Arzúa.",
        unlockHint: "No centro de Arzúa.",
      },
    },
  },

  /* 11 ─ O Pedrouzo: la última etapa ───────────────────────────────── */
  {
    slug: "la-ultima-etapa",
    number: 11,
    category: "history",
    rarity: "special",
    locality: "o-pedrouzo",
    placeName: "O Pedrouzo",
    illustration: "ultima-etapa",
    extraType: "motivation",
    isMain: true,
    milestone: { lat: 42.9047, lon: -8.3622, radiusM: 400 },
    tr: {
      es: {
        title: "La última etapa",
        teaser: "Veinte kilómetros que se recuerdan toda la vida.",
        story:
          "O Pedrouzo, capital del municipio de O Pino, es para muchos el último final de etapa antes de Santiago: desde aquí quedan unos 20 kilómetros. La jornada atraviesa bosques de eucaliptos, aldeas y suaves repechos, y pasa por Lavacolla. Allí, según una de las explicaciones de su nombre, los peregrinos medievales se aseaban en el río antes de entrar en la ciudad santa, como gesto de purificación. Más adelante espera el Monte do Gozo y, por fin, las calles de piedra que conducen al Obradoiro. Es la etapa de las emociones mezcladas: la alegría de llegar y la pena de que el Camino se acabe.",
        curiosities: [
          "Hay otra teoría sobre el nombre de Lavacolla: «lava» (pasto bajo) y «colla» (colina), es decir, el pasto bajo de la colina.",
          "Cerca de Lavacolla, un mojón indica que ya solo faltan 10,140 km.",
          "La madre del pintor y escritor Luís Seoane heredó tierras en Arca (O Pino); en O Pedrouzo un centro cultural lleva su nombre.",
        ],
        extraTitle: "Para tu última jornada",
        extraBody:
          "Hoy no tengas prisa. Sal temprano, camina a tu ritmo y deja que el bosque haga su trabajo.\nAcuérdate de quien empezó contigo en Sarria y de quien te echó una mano por el camino.\nEn el Monte do Gozo, para un momento: desde allí se divisan las torres de la catedral.\nY cuando llegues al Obradoiro, quítate la mochila, siéntate en la piedra y mira la fachada sin prisa. Lo has conseguido. ¡Buen Camino!",
        recommendation:
          "Desayuna fuerte antes de salir y guarda algo de fruta para el Monte do Gozo: querrás detenerte allí sin mirar el reloj.",
        unlockHint: "En O Pedrouzo (Arca, O Pino).",
      },
      en: {
        title: "The last stage",
        teaser: "Twenty kilometres you will remember for life.",
        story:
          "O Pedrouzo, the main town of the municipality of O Pino, is for many the last overnight stop before Santiago: from here it is about 20 kilometres. The day's walk runs through eucalyptus woods, hamlets and gentle climbs, and passes Lavacolla. There, according to one explanation of its name, medieval pilgrims washed in the river before entering the holy city, as an act of purification. Further on, the Monte do Gozo awaits and, at last, the stone streets that lead to the Obradoiro. It is the stage of mixed emotions: the joy of arriving and the sadness that the Camino is ending.",
        curiosities: [
          "Another theory about the name Lavacolla: “lava” (low pasture) and “colla” (hill), meaning the low pasture of the hill.",
          "Near Lavacolla, a waymarker shows just 10.140 km left to go.",
          "The mother of painter and writer Luís Seoane inherited land in Arca (O Pino); a cultural centre in O Pedrouzo bears his name.",
        ],
        extraTitle: "For your last day",
        extraBody:
          "Don't rush today. Set off early, walk at your own pace and let the woods do their work.\nThink of whoever started with you in Sarria and of everyone who gave you a hand along the way.\nAt the Monte do Gozo, stop for a moment: from there you can make out the towers of the cathedral.\nAnd when you reach the Obradoiro, take off your backpack, sit on the stone and look at the façade without hurrying. You made it. Buen Camino!",
        recommendation:
          "Have a good breakfast before setting off and save some fruit for the Monte do Gozo: you'll want to linger there without looking at the clock.",
        unlockHint: "In O Pedrouzo (Arca, O Pino).",
      },
      gl: {
        title: "A derradeira etapa",
        teaser: "Vinte quilómetros que se lembran toda a vida.",
        story:
          "O Pedrouzo, capital do concello do Pino, é para moitos o último final de etapa antes de Santiago: desde aquí quedan uns 20 quilómetros. A xornada atravesa bosques de eucaliptos, aldeas e suaves costas, e pasa pola Lavacolla. Alí, segundo unha das explicacións do seu nome, os peregrinos medievais aseábanse no río antes de entrar na cidade santa, como xesto de purificación. Máis adiante agarda o Monte do Gozo e, por fin, as rúas de pedra que levan ao Obradoiro. É a etapa das emocións mesturadas: a alegría de chegar e a mágoa de que o Camiño remate.",
        curiosities: [
          "Hai outra teoría sobre o nome da Lavacolla: «lava» (pasto baixo) e «colla» (outeiro), é dicir, o pasto baixo do outeiro.",
          "Preto da Lavacolla, un marco indica que xa só faltan 10,140 km.",
          "A nai do pintor e escritor Luís Seoane herdou terras en Arca (O Pino); no Pedrouzo un centro cultural leva o seu nome.",
        ],
        extraTitle: "Para a túa derradeira xornada",
        extraBody:
          "Hoxe non teñas présa. Sae cedo, camiña ao teu ritmo e deixa que o bosque faga o seu traballo.\nLémbrate de quen comezou contigo en Sarria e de quen che botou unha man polo camiño.\nNo Monte do Gozo, para un momento: desde alí albíscanse as torres da catedral.\nE cando chegues ao Obradoiro, quita a mochila, séntate na pedra e mira a fachada sen présa. Conseguíchelo. Bo Camiño!",
        recommendation:
          "Almorza ben antes de saír e garda algo de froita para o Monte do Gozo: quererás deterte alí sen mirar o reloxo.",
        unlockHint: "No Pedrouzo (Arca, O Pino).",
      },
    },
  },

  /* 12 ─ Monte do Gozo ──────────────────────────────────────────────── */
  {
    slug: "monte-do-gozo",
    number: 12,
    category: "history",
    rarity: "special",
    locality: "santiago",
    placeName: "Monte do Gozo",
    illustration: "monte-do-gozo",
    extraType: "history",
    isMain: false,
    milestone: { lat: 42.8893, lon: -8.4937, radiusM: 250 },
    tr: {
      es: {
        title: "Monte do Gozo",
        teaser: "La primera vez que ves las torres.",
        story:
          "El Monte do Gozo es una colina de unos 370 metros situada a unos 4,5 kilómetros del centro de Santiago. Su nombre lo dice todo: desde aquí los peregrinos podían divisar por primera vez las torres de la catedral, la meta de su viaje. En la Edad Media hubo en el monte una capilla, mandada construir en 1105 por Diego Gelmírez, donde los peregrinos se arrodillaban para dar gracias por haber llegado hasta allí. Muchos de los que viajaban a caballo hacían a pie el último tramo, y algunos incluso descalzos. Tras las grandes obras de 1989, el monte es hoy un amplio espacio de acogida para peregrinos.",
        curiosities: [
          "La capilla medieval del monte quedó abandonada en el siglo XVII.",
          "En 1989 se hicieron grandes obras en el monte para acoger la Jornada Mundial de la Juventud, con la visita del papa Juan Pablo II.",
          "Su auditorio al aire libre ha acogido conciertos multitudinarios de artistas internacionales.",
        ],
        extraTitle: "El último alto del Camino",
        extraBody:
          "Con sus 370 metros, el Monte do Gozo es la última colina antes de la catedral, que queda a una o dos horas a pie.\n- En el monte hubo una capilla del siglo XII donde los peregrinos daban gracias.\n- Muchos peregrinos a caballo hacían a pie el último tramo, algunos descalzos.\n- Desde 1989 cuenta con grandes instalaciones de acogida para peregrinos.",
        recommendation:
          "Sube hasta el monumento de la cima y busca las torres de la catedral en el horizonte: es el mejor sitio para la foto de grupo antes de bajar a Santiago.",
        unlockHint: "En el Monte do Gozo, a unos 4,5 km del centro de Santiago.",
      },
      en: {
        title: "Monte do Gozo",
        teaser: "The first time you see the towers.",
        story:
          "The Monte do Gozo (Hill of Joy) is a hill about 370 metres high, some 4.5 kilometres from the centre of Santiago. Its name says it all: from here pilgrims could see the cathedral towers for the first time, the goal of their journey. In the Middle Ages there was a chapel on the hill, built in 1105 by order of Diego Gelmírez, where pilgrims knelt to give thanks for having made it this far. Many who travelled on horseback walked the last stretch, and some even went barefoot. After major works in 1989, the hill is today a large welcome area for pilgrims.",
        curiosities: [
          "The medieval chapel on the hill was abandoned in the 17th century.",
          "In 1989 major works were carried out to host World Youth Day, with the visit of Pope John Paul II.",
          "Its open-air auditorium has hosted huge concerts by international artists.",
        ],
        extraTitle: "The last height of the Camino",
        extraBody:
          "At 370 metres, the Monte do Gozo is the last hill before the cathedral, which is one or two hours away on foot.\n- There was a 12th-century chapel on the hill where pilgrims gave thanks.\n- Many pilgrims on horseback walked the last stretch, some of them barefoot.\n- Since 1989 it has large facilities to welcome pilgrims.",
        recommendation:
          "Climb up to the monument at the top and look for the cathedral towers on the horizon: it's the best place for a group photo before heading down to Santiago.",
        unlockHint: "On the Monte do Gozo, about 4.5 km from the centre of Santiago.",
      },
      gl: {
        title: "Monte do Gozo",
        teaser: "A primeira vez que ves as torres.",
        story:
          "O Monte do Gozo é un outeiro duns 370 metros situado a uns 4,5 quilómetros do centro de Santiago. O seu nome dio todo: desde aquí os peregrinos podían albiscar por primeira vez as torres da catedral, a meta da súa viaxe. Na Idade Media houbo no monte unha capela, mandada construír en 1105 por Diego Xelmírez, onde os peregrinos se axeonllaban para dar grazas por chegaren ata alí. Moitos dos que viaxaban a cabalo facían a pé o último treito, e algúns mesmo descalzos. Despois das grandes obras de 1989, o monte é hoxe un amplo espazo de acollida para peregrinos.",
        curiosities: [
          "A capela medieval do monte quedou abandonada no século XVII.",
          "En 1989 fixéronse grandes obras no monte para acoller a Xornada Mundial da Mocidade, coa visita do papa Xoán Paulo II.",
          "O seu auditorio ao aire libre acolleu concertos multitudinarios de artistas internacionais.",
        ],
        extraTitle: "O último alto do Camiño",
        extraBody:
          "Cos seus 370 metros, o Monte do Gozo é o último outeiro antes da catedral, que queda a unha ou dúas horas a pé.\n- No monte houbo unha capela do século XII onde os peregrinos daban grazas.\n- Moitos peregrinos a cabalo facían a pé o último treito, algúns descalzos.\n- Desde 1989 conta con grandes instalacións de acollida para peregrinos.",
        recommendation:
          "Sobe ata o monumento do cumio e busca as torres da catedral no horizonte: é o mellor sitio para a foto de grupo antes de baixar a Santiago.",
        unlockHint: "No Monte do Gozo, a uns 4,5 km do centro de Santiago.",
      },
    },
  },

  /* 13 ─ Santiago: la llegada ──────────────────────────────────────── */
  {
    slug: "la-llegada",
    number: 13,
    category: "heritage",
    rarity: "legendary",
    locality: "santiago",
    placeName: "Santiago de Compostela",
    illustration: "llegada",
    extraType: "final",
    isMain: true,
    milestone: { lat: 42.8805, lon: -8.5457, radiusM: 250 },
    tr: {
      es: {
        title: "La llegada",
        teaser: "Kilómetro cero: la Praza do Obradoiro.",
        story:
          "Al final de las calles de piedra se abre la Praza do Obradoiro, el corazón de Santiago de Compostela. Su nombre recuerda el taller de canteros que trabajaba en la catedral durante su construcción. Al este se alza la fachada barroca del Obradoiro, terminada hacia 1740 por Fernando de Casas Novoa; al norte, el antiguo hospital real que daba cobijo a los peregrinos; al oeste, el palacio de Raxoi, y al sur, el colegio de San Xerome. En el centro de la plaza está el kilómetro cero de todos los caminos. La catedral románica se empezó a construir en 1075 y se consagró en 1211. Bienvenido, peregrino: has llegado.",
        curiosities: [
          "El Pórtico de la Gloria, obra del maestro Mateo, se terminó en 1188: la fecha quedó grabada en la piedra.",
          "La ciudad vieja de Santiago es Patrimonio de la Humanidad desde 1985.",
          "La Compostela, el certificado de la peregrinación, está redactada en latín.",
        ],
        extraTitle: "Tu llegada a Santiago",
        extraBody:
          "Has completado el Camino Francés desde Sarria. Algunas ideas para cerrar tu peregrinación:\n- Siéntate unos minutos en la piedra del Obradoiro y contempla la fachada.\n- Busca en la plaza el kilómetro cero de todos los caminos.\n- Con tu credencial sellada puedes pedir la Compostela en la oficina de acogida al peregrino; si quieres, también un certificado con la distancia recorrida.\n- Entra en la catedral y descubre el Pórtico de la Gloria.\nEn Mi Camino ya tienes tu «Recuerdo de Santiago», con las fechas de tu viaje.",
        recommendation:
          "Cierra el día paseando por las plazas que rodean la catedral (Praterías, Quintana y Azabachería) y prueba la tarta de Santiago, el dulce de almendra más típico de la ciudad.",
        unlockHint: "En la Praza do Obradoiro, frente a la catedral.",
      },
      en: {
        title: "The arrival",
        teaser: "Kilometre zero: the Praza do Obradoiro.",
        story:
          "At the end of the stone streets, the Praza do Obradoiro opens up: the heart of Santiago de Compostela. Its name recalls the stonemasons' workshop that worked on the cathedral while it was being built. To the east rises the Baroque Obradoiro façade, finished around 1740 by Fernando de Casas Novoa; to the north, the old royal hospital that sheltered pilgrims; to the west, the Raxoi palace; and to the south, the college of San Xerome. In the middle of the square is kilometre zero of all the routes. Work on the Romanesque cathedral began in 1075 and it was consecrated in 1211. Welcome, pilgrim: you have arrived.",
        curiosities: [
          "The Portico of Glory, by Master Mateo, was finished in 1188: the date was carved into the stone.",
          "The old town of Santiago has been a World Heritage Site since 1985.",
          "The Compostela, the certificate of pilgrimage, is written in Latin.",
        ],
        extraTitle: "Your arrival in Santiago",
        extraBody:
          "You have completed the French Way from Sarria. Some ideas to round off your pilgrimage:\n- Sit for a few minutes on the stones of the Obradoiro and take in the façade.\n- Look for kilometre zero of all the routes in the square.\n- With your stamped credential you can request the Compostela at the pilgrims' welcome office and, if you like, a certificate of the distance you walked.\n- Go into the cathedral and discover the Portico of Glory.\nYour “Santiago keepsake”, with the dates of your journey, is now in My Camino.",
        recommendation:
          "End the day strolling through the squares around the cathedral (Praterías, Quintana and Azabachería) and try tarta de Santiago, the city's classic almond cake.",
        unlockHint: "In the Praza do Obradoiro, in front of the cathedral.",
      },
      gl: {
        title: "A chegada",
        teaser: "Quilómetro cero: a Praza do Obradoiro.",
        story:
          "Ao final das rúas de pedra ábrese a Praza do Obradoiro, o corazón de Santiago de Compostela. O seu nome lembra o obradoiro de canteiros que traballaba na catedral durante a súa construción. Ao leste érguese a fachada barroca do Obradoiro, rematada cara a 1740 por Fernando de Casas Novoa; ao norte, o antigo hospital real que daba acubillo aos peregrinos; ao oeste, o pazo de Raxoi, e ao sur, o colexio de San Xerome. No centro da praza está o quilómetro cero de todos os camiños. A catedral románica comezou a construírse en 1075 e consagrouse en 1211. Benvido, peregrino: chegaches.",
        curiosities: [
          "O Pórtico da Gloria, obra do mestre Mateo, rematouse en 1188: a data quedou gravada na pedra.",
          "A cidade vella de Santiago é Patrimonio da Humanidade desde 1985.",
          "A Compostela, o certificado da peregrinación, está redactada en latín.",
        ],
        extraTitle: "A túa chegada a Santiago",
        extraBody:
          "Completaches o Camiño Francés desde Sarria. Algunhas ideas para pechar a túa peregrinación:\n- Séntate uns minutos na pedra do Obradoiro e contempla a fachada.\n- Busca na praza o quilómetro cero de todos os camiños.\n- Coa túa credencial selada podes pedir a Compostela na oficina de acollida ao peregrino; se queres, tamén un certificado coa distancia percorrida.\n- Entra na catedral e descobre o Pórtico da Gloria.\nEn O meu Camiño xa tes a túa «Lembranza de Santiago», coas datas da túa viaxe.",
        recommendation:
          "Pecha o día paseando polas prazas que rodean a catedral (Praterías, Quintana e Acibechería) e proba a torta de Santiago, o doce de améndoa máis típico da cidade.",
        unlockHint: "Na Praza do Obradoiro, fronte á catedral.",
      },
    },
  },

  /* 14 ─ Bonus: la concha dorada ───────────────────────────────────── */
  {
    slug: "la-concha-dorada",
    number: 14,
    category: "symbols",
    rarity: "legendary",
    locality: "arzua",
    placeName: "Camino Francés",
    illustration: "concha",
    extraType: "symbol",
    isMain: false,
    isBonus: true,
    bonusThreshold: 5,
    tr: {
      es: {
        title: "La concha dorada",
        teaser: "La recompensa de quien sigue caminando.",
        story:
          "La concha de vieira es el símbolo por excelencia del peregrino. Entre los siglos X y XII, la peregrinación se acreditaba precisamente con una concha, que solo podía conseguirse en Santiago: típica de las costas gallegas, los peregrinos la llevaban de vuelta a casa como prueba de haber llegado hasta el final. En tumbas medievales de España y de otros países de Europa se han encontrado vieiras con dos pequeños agujeros, para coserlas a la ropa o colgarlas del cuello. Con el tiempo se convirtió también en atributo del apóstol Santiago. Esta concha dorada es tu recompensa por haber reunido cinco recuerdos del Camino: sigue así.",
        curiosities: [
          "En Galicia, la vieira también se llama peregrina, cuncha de pelegrín o xacobea.",
          "Su nombre científico es Pecten maximus.",
          "Las conchas halladas en tumbas medievales se interpretan como señal de que aquellas personas peregrinaron en vida.",
        ],
        extraTitle: "Por qué una concha",
        extraBody:
          "- Es típica de las costas gallegas: llevarla de vuelta era la prueba de haber llegado.\n- Con los siglos pasó a la iconografía del apóstol Santiago y de otros santos peregrinos.\n- Hoy la verás en mojones, calles, mochilas y fachadas de todo el Camino.",
        recommendation:
          "Busca la vieira en las señales de cada pueblo que cruces: verás que el Camino entero está firmado con ella.",
        unlockHint: "Se desbloquea sola al conseguir 5 recuerdos.",
      },
      en: {
        title: "The golden shell",
        teaser: "The reward for those who keep on walking.",
        story:
          "The scallop shell is the pilgrim's symbol par excellence. Between the 10th and 12th centuries, a pilgrimage was proved precisely with a shell, which could only be obtained in Santiago: common on the Galician coast, pilgrims took it home as proof that they had reached the end. Scallop shells with two small holes, for sewing onto clothes or hanging around the neck, have been found in medieval graves in Spain and other European countries. Over time it also became an emblem of Saint James himself. This golden shell is your reward for gathering five keepsakes on the Camino: keep it up.",
        curiosities: [
          "In Galicia the scallop is also called peregrina, cuncha de pelegrín or xacobea.",
          "Its scientific name is Pecten maximus.",
          "Shells found in medieval graves are taken as a sign that those people made the pilgrimage during their lives.",
        ],
        extraTitle: "Why a shell",
        extraBody:
          "- It is common on the Galician coast: bringing one home was proof of having arrived.\n- Over the centuries it became part of the imagery of Saint James and other pilgrim saints.\n- Today you'll see it on waymarkers, streets, backpacks and façades all along the Camino.",
        recommendation:
          "Look for the scallop on the signs of every village you pass through: you'll see the whole Camino is signed with it.",
        unlockHint: "Unlocks automatically when you collect 5 keepsakes.",
      },
      gl: {
        title: "A cuncha dourada",
        teaser: "A recompensa de quen segue camiñando.",
        story:
          "A cuncha de vieira é o símbolo por excelencia do peregrino. Entre os séculos X e XII, a peregrinación acreditábase precisamente cunha cuncha, que só se podía conseguir en Santiago: típica das costas galegas, os peregrinos levábana de volta á casa como proba de chegaren ata o final. En sepulturas medievais de España e doutros países de Europa atopáronse vieiras con dous pequenos buratos, para coselas á roupa ou colgalas do pescozo. Co tempo converteuse tamén en atributo do apóstolo Santiago. Esta cuncha dourada é a túa recompensa por xuntares cinco lembranzas do Camiño: segue así.",
        curiosities: [
          "En Galicia, a vieira tamén se chama peregrina, cuncha de pelegrín ou xacobea.",
          "O seu nome científico é Pecten maximus.",
          "As cunchas atopadas en sepulturas medievais interprétanse como sinal de que aquelas persoas peregrinaron en vida.",
        ],
        extraTitle: "Por que unha cuncha",
        extraBody:
          "- É típica das costas galegas: levala de volta era a proba de ter chegado.\n- Co paso dos séculos pasou á iconografía do apóstolo Santiago e doutros santos peregrinos.\n- Hoxe verala en marcos, rúas, mochilas e fachadas de todo o Camiño.",
        recommendation:
          "Busca a vieira nos sinais de cada vila que cruces: verás que o Camiño enteiro está asinado con ela.",
        unlockHint: "Desbloquéase soa ao conseguir 5 lembranzas.",
      },
    },
  },
];
