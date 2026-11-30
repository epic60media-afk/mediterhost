/**
 * The 7 places of the collection (Camino Francés, Sarria → Santiago).
 * Coordinates: town centres (reference: Wikipedia/Wikidata coordinates).
 * kmToSantiago: approximate walking distance along the Camino.
 */
export const LOCALITIES = [
  { slug: "sarria", name: "Sarria", lat: 42.7778, lon: -7.4144, stage: 1, kmToSantiago: 112 },
  { slug: "portomarin", name: "Portomarín", lat: 42.8072, lon: -7.6158, stage: 2, kmToSantiago: 92 },
  { slug: "palas-de-rei", name: "Palas de Rei", lat: 42.8736, lon: -7.8694, stage: 3, kmToSantiago: 68 },
  { slug: "melide", name: "Melide", lat: 42.9146, lon: -8.0136, stage: 4, kmToSantiago: 53 },
  { slug: "arzua", name: "Arzúa", lat: 42.9266, lon: -8.1634, stage: 5, kmToSantiago: 39 },
  { slug: "o-pedrouzo", name: "O Pedrouzo", lat: 42.9047, lon: -8.3622, stage: 6, kmToSantiago: 20 },
  { slug: "santiago", name: "Santiago", lat: 42.8805, lon: -8.5457, stage: 7, kmToSantiago: 0 },
] as const;

export const COLLECTION = {
  slug: "camino-frances-sarria-santiago",
  route: "camino-frances",
  name: {
    es: "Camino Francés · Sarria–Santiago",
    en: "French Way · Sarria–Santiago",
    gl: "Camiño Francés · Sarria–Santiago",
  },
};

export const SITE_TEXTS: Record<string, { es: string; en: string; gl: string }> = {
  home_title: {
    es: "Camina · Descubre · Colecciona",
    en: "Walk · Discover · Collect",
    gl: "Camiña · Descobre · Colecciona",
  },
  home_subtitle: {
    es: "Llega a cada lugar del Camino entre Sarria y Santiago y recoge su recuerdo digital. Tu ubicación es la llave.",
    en: "Reach each place on the Camino between Sarria and Santiago and collect its digital keepsake. Your location is the key.",
    gl: "Chega a cada lugar do Camiño entre Sarria e Santiago e recolle a súa lembranza dixital. A túa localización é a chave.",
  },
  welcome: {
    es: "¡Buen Camino, {name}!",
    en: "Buen Camino, {name}!",
    gl: "Bo Camiño, {name}!",
  },
  how_1_title: { es: "Explora el Camino", en: "Explore the Camino", gl: "Explora o Camiño" },
  how_1_body: {
    es: "Un mapa ilustrado te muestra dónde se esconden los recuerdos: {places} lugares · {memories} recuerdos · 1 Camino.",
    en: "An illustrated map shows you where the keepsakes are hidden: {places} places · {memories} keepsakes · 1 Camino.",
    gl: "Un mapa ilustrado amósache onde se agochan as lembranzas: {places} lugares · {memories} lembranzas · 1 Camiño.",
  },
  how_2_title: { es: "Llega y desbloquea", en: "Arrive and unlock", gl: "Chega e desbloquea" },
  how_2_body: {
    es: "Tu ubicación es la llave. Cuando llegues, pulsa «Recoger recuerdo» y permite comprobar tu ubicación en ese momento.",
    en: "Your location is the key. When you arrive, tap “Collect keepsake” and allow your location to be checked at that moment.",
    gl: "A túa localización é a chave. Cando chegues, preme «Recoller lembranza» e permite comprobar a túa localización nese momento.",
  },
  how_3_title: { es: "Descubre el recuerdo", en: "Discover the keepsake", gl: "Descobre a lembranza" },
  how_3_body: {
    es: "La carta pasa del gris y el candado al color, y revela su historia, curiosidades, fotos y una recomendación local.",
    en: "The card turns from grey and padlocked to full colour, revealing its story, fun facts, photos and a local tip.",
    gl: "A carta pasa do gris e o cadeado á cor, e revela a súa historia, curiosidades, fotos e unha recomendación local.",
  },
  how_4_title: { es: "Completa tu Camino", en: "Complete your Camino", gl: "Completa o teu Camiño" },
  how_4_body: {
    es: "Tu álbum crece etapa tras etapa: los recuerdos conseguidos tienen color y los pendientes esperan tu llegada. Ahora llevas {owned} ({percent} %).",
    en: "Your album grows stage by stage: collected keepsakes are in colour and the rest await your arrival. You have {owned} so far ({percent}%).",
    gl: "O teu álbum medra etapa tras etapa: as lembranzas conseguidas teñen cor e as pendentes agardan a túa chegada. Agora levas {owned} ({percent} %).",
  },
  how_5_title: { es: "Conserva la experiencia", en: "Keep the experience", gl: "Conserva a experiencia" },
  how_5_body: {
    es: "Guarda tu álbum personal y, al llegar a Santiago, recibe tu recuerdo final con las fechas de tu viaje; si completas la colección, llevará el sello «Colección completada».",
    en: "Keep your personal album and, when you reach Santiago, receive your final keepsake with the dates of your journey; complete the collection and it gets the “Collection completed” stamp.",
    gl: "Garda o teu álbum persoal e, ao chegar a Santiago, recibe a túa lembranza final coas datas da viaxe; se completas a colección, levará o selo «Colección completada».",
  },
};
