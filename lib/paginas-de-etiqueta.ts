import type { Destino } from './destino';
import type { Idioma } from './idiomas';
import type { Alterna } from './seo';

/*
 * LAS PÁGINAS DE ETIQUETA: «Hoteles con vista al volcán en La Fortuna».
 *
 * EL AGUJERO QUE TAPA. El sitio tiene 42 etiquetas y 18 de ellas cuelgan de
 * tres o más lugares publicados — «Vista al volcán» de 22, «Piscina» de 19,
 * «Aguas termales propias» de 15. Todas traducidas a inglés y portugués. Y
 * NINGUNA tenía una página donde verse: la etiqueta solo se pintaba dentro de
 * la ficha, como un dato suelto. O sea que el trabajo de etiquetar 70 fichas
 * no estaba rindiendo nada en Google.
 *
 * ⚠️ POR QUÉ LA DIRECCIÓN ES PLANA Y NO `/es/con/vista-al-volcan`.
 * Lo eligió Tony, y es lo correcto: `hoteles-con-vista-al-volcan` es, palabra
 * por palabra, lo que alguien escribe en el buscador. Un prefijo `/con/`
 * sería más fácil de mantener pero la dirección dejaría de calzar con la
 * búsqueda, que es justamente lo único que esta página viene a ganar.
 *
 * ⚠️ POR QUÉ CADA PÁGINA ES SECCIÓN × ETIQUETA Y NO SOLO ETIQUETA.
 * «Vista al volcán» a secas son 22 lugares: 16 hoteles, 3 cosas que hacer y 2
 * de comer. Una lista así mezcla tres decisiones distintas —dormir, comer,
 * hacer— y no calza con ninguna búsqueda. Cruzada con la sección da
 * «Hoteles con vista al volcán», que son 16 y sí es una pregunta que alguien
 * se hace.
 *
 * ⚠️ POR QUÉ ESTA LISTA ES A MANO Y CORTA.
 * Publicar las 18 automáticamente sería tirarse encima el problema que este
 * mismo repositorio ya documentó: páginas casi iguales compitiendo entre
 * ellas. «Estacionamiento» cuelga de 36 de ~70 fichas —medio directorio— y
 * nadie busca «hoteles con estacionamiento en La Fortuna». Entran solo las
 * que son una BÚSQUEDA DE VERDAD y que además achican la lista: 16 de 25
 * hoteles, 18 de 25, 10 de 25.
 *
 * Para agregar una: que la etiqueta tenga nombre en los tres idiomas (ya lo
 * tienen las 18) y que el cruce con la sección deje al menos ~8 lugares. Con
 * menos, la página nace flaca y es peor que no tenerla.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * ⚠️ ESTA FUNCIÓN SE PRENDE Y SE APAGA, Y NACE APAGADA.
 *
 * `dst_destino.paginas_etiqueta_activas`, que se marca en Ajustes. Apagada:
 * estas direcciones dan 404, no sale ningún atajo en el directorio y no entran
 * al mapa del sitio. El sitio queda exactamente como antes de que esto
 * existiera — desplegar el código no estrena nueve direcciones por su cuenta.
 *
 * ⚠️ POR QUÉ LA COMPUERTA ESTÁ ACÁ Y NO EN CADA PANTALLA.
 * Las tres funciones de abajo EXIGEN el destino, aunque para buscar en una
 * lista estática no les haga falta. Es a propósito: así el interruptor se lee
 * en un solo lugar y **una pantalla nueva no puede olvidarse de preguntar**.
 * Un `if (destino.paginas_etiqueta_activas)` repartido en cuatro archivos es
 * un quinto archivo que alguien escribe sin el `if`, y entonces la función
 * apagada se asoma por una rendija.
 *
 * Y si la columna no existiera todavía en la base, `undefined` es falso: la
 * función queda apagada, que es hacia donde hay que fallar.
 */
export type PaginaDeEtiqueta = {
  /** La sección con la que se cruza: solo salen lugares de ella. */
  seccion: string;
  /** La babosa de `dst_etiqueta`. */
  etiqueta: string;
  /** La dirección por idioma. Solo los idiomas en los que la página existe. */
  babosas: Partial<Record<Idioma, string>>;
  /** El h1 y el título de la pestaña, por idioma. */
  titulo: Partial<Record<Idioma, string>>;
};

export const PAGINAS_DE_ETIQUETA: PaginaDeEtiqueta[] = [
  {
    seccion: 'donde_dormir',
    etiqueta: 'vista-al-volcan',
    babosas: {
      es: 'hoteles-con-vista-al-volcan',
      en: 'hotels-with-volcano-view',
      pt: 'hoteis-com-vista-para-o-vulcao',
    },
    titulo: {
      es: 'Hoteles con vista al volcán',
      en: 'Hotels with volcano view',
      pt: 'Hotéis com vista para o vulcão',
    },
  },
  {
    seccion: 'donde_dormir',
    etiqueta: 'piscina',
    babosas: {
      es: 'hoteles-con-piscina',
      en: 'hotels-with-pool',
      pt: 'hoteis-com-piscina',
    },
    titulo: {
      es: 'Hoteles con piscina',
      en: 'Hotels with a pool',
      pt: 'Hotéis com piscina',
    },
  },
  {
    /* La etiqueta se llama «Aguas termales PROPIAS»: el hotel tiene las suyas
       adentro, no queda cerca de unas. La diferencia es justo la que le
       importa a quien busca, así que el título no la suaviza. */
    seccion: 'donde_dormir',
    etiqueta: 'aguas-termales-propias',
    babosas: {
      es: 'hoteles-con-aguas-termales',
      en: 'hotels-with-hot-springs',
      pt: 'hoteis-com-aguas-termais',
    },
    titulo: {
      es: 'Hoteles con aguas termales propias',
      en: 'Hotels with their own hot springs',
      pt: 'Hotéis com águas termais próprias',
    },
  },
];

/**
 * Las páginas de etiqueta que este destino tiene ENCENDIDAS.
 *
 * Es la única puerta: todo lo de abajo pasa por aquí, y el mapa del sitio
 * también. Apagado el interruptor devuelve una lista vacía, y entonces no hay
 * nada que resolver, nada que enlazar y nada que declarar.
 */
export function paginasDeEtiquetaDe(destino: Destino): readonly PaginaDeEtiqueta[] {
  return destino.paginas_etiqueta_activas ? PAGINAS_DE_ETIQUETA : [];
}

/**
 * Qué página de etiqueta es esta babosa, en este idioma. `null` si ninguna
 * —o si la función está apagada, que es lo mismo visto desde afuera: 404.
 *
 * ⚠️ QUIEN LLAMA TIENE QUE HABER BUSCADO PRIMERO entre las categorías y las
 * secciones, en ese orden. Es la misma regla que ya rige para las secciones:
 * las categorías son datos de Tony y pueden llamarse como sea; estas tres
 * direcciones las escribo yo y las puedo cambiar en un minuto. Si alguna vez
 * una categoría se llamara `hoteles-con-piscina`, esa categoría tiene que
 * seguir abriendo y la que se queda sin página es esta.
 */
export function paginaDeEtiquetaPorBabosa(
  destino: Destino, babosa: string, idioma: Idioma,
): PaginaDeEtiqueta | null {
  return paginasDeEtiquetaDe(destino).find((p) => p.babosas[idioma] === babosa) ?? null;
}

/**
 * La misma página en los idiomas en los que existe Y el destino tiene encendidos.
 *
 * Esta NO vuelve a mirar el interruptor: solo se llama con una página que ya
 * salió de las dos de arriba, y con la función apagada no sale ninguna.
 */
export function rutasDePaginaDeEtiqueta(destino: Destino, pagina: PaginaDeEtiqueta): Alterna[] {
  return destino.idiomas
    .map((idioma) => ({ idioma, babosa: pagina.babosas[idioma] }))
    .filter((r): r is { idioma: Idioma; babosa: string } => Boolean(r.babosa))
    .map((r) => ({ idioma: r.idioma, ruta: `/${r.idioma}/${r.babosa}` }));
}

/** Las páginas de esta sección, para pintarlas como atajos en su listado. */
export function paginasDeLaSeccion(destino: Destino, seccion: string): PaginaDeEtiqueta[] {
  return paginasDeEtiquetaDe(destino).filter((p) => p.seccion === seccion);
}
