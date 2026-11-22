import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { alternativas, mismasRutas } from '@/lib/seo';
import { destinoActual, categoriasDe, tourPorBabosa } from '@/lib/destino';
import { fichasDelDirectorio, alAzarDelDirectorio } from '@/lib/directorio';
import { TarjetaNegocio } from '@/componentes/TarjetaNegocio';
import { FotosArriba, GaleriaAbajo, VisoresFotos } from '@/componentes/GaleriaNegocio';
import { tourReservable } from '@/lib/reservas';
import { ReservarProducto } from '@/componentes/ReservarProducto';
import { BloqueResenas } from '@/componentes/BloqueResenas';
import { DatosClaveDelTour, filasClaveDeTour } from '@/componentes/DatosClaveDelTour';
import { ItinerarioDelTour } from '@/componentes/ItinerarioDelTour';
import { resenasDeTour } from '@/lib/resenas';
import { paradasDeTour, opcionesDeTour, operadorDeTour, textosDelSitio } from '@/lib/destino';
import { OpcionesDeTour } from '@/componentes/OpcionesDeTour';
import { VideoNegocio } from '@/componentes/VideoNegocio';
import { textoRicoAHtml } from '@/lib/texto-rico';
import { t, type Idioma } from '@/lib/idiomas';
import { Barra } from '@/componentes/Barra';
import { Pie } from '@/componentes/Pie';

/*
 * La página de una tour.
 *
 * Hasta hoy las tours existían solo para el agente de IA y el planificador: no
 * tenían dirección propia, así que no se podían enlazar, ni compartir, ni
 * encontrar en Google. Una tour que no se puede enlazar no se vende.
 *
 * El segmento es `tour` literal y no cae en `[categoria]`: en el App Router un
 * tramo fijo le gana a uno dinámico, así que /es/tour/x nunca se confunde con
 * la ficha de un negocio.
 *
 * Si la tour tiene CONTRATO ACTIVO se reserva acá mismo, con el mismo widget
 * de las fichas. Si no lo tiene, la tour sigue existiendo como catálogo y el
 * botón manda a la ficha del operador: un botón que promete lo que no hace
 * cuesta más que no tenerlo.
 *
 * Quién decide eso es la base (`tour_reservable`), no esta página. Acá no hay
 * ninguna regla de negocio que se pueda desincronizar.
 */

export const dynamic = 'force-dynamic';

type Parametros = Promise<{ idioma: Idioma; babosa: string }>;

export async function generateMetadata({ params }: { params: Parametros }): Promise<Metadata> {
  const { idioma, babosa } = await params;
  try {
    const destino = await destinoActual();
    /* El idioma también acá, y no solo en la página: el título y la
       descripción de esta función son lo que se lee en Google y lo que sale
       al compartir el enlace. Una ficha traducida con el título en español en
       el buscador se pierde justo donde se decide el clic. */
    const tour = await tourPorBabosa(destino, babosa, idioma);
    if (!tour) return {};
    return {
      title: tour.nombre,
      description: tour.resumen ?? undefined,
      /* La babosa de una tour es UNA sola para los tres idiomas —`dst_ruta`
         no tiene ni una fila de tour— asi que las tres direcciones son la
         misma cola con otro prefijo. Comprobado: /es, /en y /pt responden
         200 con la misma babosa. */
      alternates: alternativas(idioma, mismasRutas(destino, `/tour/${tour.babosa}`)),
    };
  } catch {
    return {};
  }
}

/* Las listas de "incluye" y "no incluye" se escriben una por línea. */
const enLineas = (texto: string | null) =>
  (texto ?? '').split('\n').map((x) => x.trim()).filter(Boolean);

export default async function PaginaTour({ params }: { params: Parametros }) {
  const { idioma, babosa } = await params;
  const destino = await destinoActual();
  const tour = await tourPorBabosa(destino, babosa, idioma);

  /* Las reseñas de ESTA tour. Se piden solo si la tour existe —si no, la
     página va al 404 unas líneas más abajo y la consulta se habría tirado. */
  const [resenasPropias, paradas, opciones, operador] = tour
    ? await Promise.all([
        resenasDeTour(tour.id), paradasDeTour(tour.id, idioma), opcionesDeTour(tour.id, idioma),
        operadorDeTour(tour.id, idioma),
      ])
    : [[], [], [], null];
  const negocioIdDeLaTour = tour?.negocio_id ?? '';

  /* El precio de ENTRADA, que es el que ven el «desde» de la caja y la barra
     fija de abajo. Con opciones es la más barata; sin opciones es el de
     adulto, como siempre. Calcularlo acá —y no en los dos lugares que lo
     pintan— es lo que evita que la caja diga «desde $109» y la barra $119. */
  const precioDeEntrada = opciones.length
    ? Math.min(...opciones.map((o) => Number(o.precio_rack_usd)))
    : Number(tour?.precio_adulto_usd ?? 0);

  /* Las fotos del tour se mapean al tipo de las fichas para poder reusar la
     MISMA galería: tres grandes arriba, la tira con el «+N» más abajo y el
     visor a pantalla completa, todo sin una línea de JavaScript en el cliente.
     Escribir una galería aparte para tours sería mantener dos. */
  const fotos = (tour?.fotos ?? []).map((f) => ({
    url: f.url,
    texto_alternativo: (idioma === 'es' ? f.texto_alternativo_es : f.texto_alternativo_en)
      ?? f.texto_alternativo_es,
    credito: f.credito,
    licencia: f.licencia,
    fuente_url: f.fuente_url,
    /* Un tour no tiene fotos genéricas de categoría: las suyas son suyas. */
    es_generica: false,
    es_portada: f.es_portada,
  }));
  /* La portada: la primera de la galería, y si no hay galería la foto vieja.
     Ese respaldo importa mientras quede algún tour cargado antes de que
     existiera la galería. */
  const portada = fotos[0]?.url ?? tour?.imagen_url ?? null;
  if (!tour) notFound();

  const categorias = await categoriasDe(destino, idioma);
  const vendibleCrudo = await tourReservable(destino, babosa, idioma);
  /* ⚠️ El nombre del operador NO VIAJA AL NAVEGADOR. No alcanzaba con no
     pintarlo: `ReservarProducto` corre en el cliente, así que todo lo que se
     le pasa termina serializado en el HTML. El nombre se leía con ver-código
     aunque en pantalla no estuviera. Lo que no se debe revelar no se manda. */
  const vendible = vendibleCrudo
    ? { ...vendibleCrudo, negocio_nombre: '' }
    : null;
  /* Lo que se ofrece abajo. Sale del directorio UNIFICADO, así que mezcla
     tours y negocios: quien mira una clase de cocina puede querer otro tour,
     pero también el restaurante de al lado.

     Primero los de la misma categoría —quien mira cuadraciclos quiere ver
     cuadraciclos— y el resto detrás, para no dejar la sección vacía cuando la
     categoría tiene una sola cosa. */
  /* AL AZAR, y mezclando negocios con tours — lo pidió Tony así: «debe ser
     random de negocios y tours». Es para descubrir, no para recomendar algo
     parecido: quien ya está mirando este tour no necesita ver cuatro casi
     iguales.
     La página es `force-dynamic`, así que cambia en cada visita. */
  /* Los textos que el equipo configuró en Ajustes. Si no configuró nada, `tx`
     devuelve el texto de lib/idiomas.ts: la página se ve igual que siempre. */
  const tx = await textosDelSitio(destino, idioma);

  /* Cuántas recomendadas salen: lo decide Ajustes. Antes era un 4 en duro.
     En 0 la sección no se pinta, que es una opción legítima — con pocas
     fichas publicadas, recomendar al azar recomienda lo mismo siempre. */
  const relacionadas = destino.cuantas_recomendadas > 0
    ? alAzarDelDirectorio(
        (await fichasDelDirectorio(destino, idioma, categorias))
          .filter((f) => !(f.tipo === 'tour' && f.id === tour.id)),
        destino.cuantas_recomendadas,
      )
    : [];
  const incluye = enLineas(tour.incluye);
  const noIncluye = enLineas(tour.no_incluye);
  const cuerpo = textoRicoAHtml(tour.descripcion);

  /* Las filas de datos clave. Dejaron de ser celditas de «CUPO MÁXIMO / 20»
     y pasaron a ser titular + explicación — ver componentes/DatosClaveDelTour.
     La recogida dice DÓNDE: «Desde tu hotel en La Fortuna». */
  const filasClave = tour ? filasClaveDeTour(tour, idioma, destino.nombre) : [];

  return (
    <>
      {/* La babosa de una tour es UNA sola para todos los idiomas, así que
          acá el prefijo alcanza. Lo que estaba mal era mandar `""`: cambiar
          de idioma te sacaba de la tour y te dejaba en la portada. */}
      <Barra destino={destino} idioma={idioma} categorias={categorias}
             rutaActual={`/tour/${tour.babosa}`} />

      <main>
        {/* Con foto, la cabecera va a sangre y el texto en blanco encima.
            SIN foto NO se puede reusar `.ficha-hero-texto`: esa clase pinta de
            blanco porque da por hecho que hay una foto oscura debajo, y sin
            ella el título queda blanco sobre blanco — invisible, no feo. */}
        <section className={portada ? 'ficha-hero' : 'tour-cabecera'}>
          {portada && (
            <>
              <img className="ficha-hero-foto" src={portada} alt="" />
              <div className="ficha-hero-velo" />
            </>
          )}
          <div className={`caja ${portada ? 'ficha-hero-texto' : 'tour-cabecera-texto'}`}>
            <div className="migas">
              <Link href={`/${idioma}`}>{t('inicio', idioma)}</Link>
              <span>/</span>
              {/* ⚠️ Un OPERADOR no se nombra acá tampoco. Antes salía como
                  texto suelto —no tiene ficha, así que enlazarlo daría 404— y
                  el comentario viejo decía que mostrarlo «importa». Importa lo
                  contrario: quien lee el nombre lo busca y reserva directo.
                  Un NEGOCIO con ficha sí va, y enlazado: ahí el negocio es lo
                  que la persona está buscando, y ya está listado entero con su
                  teléfono. */}
              {tour.negocio && !tour.negocio.es_operador ? (
                <>
                  <Link href={`/${idioma}/${tour.negocio.categoria_babosa ?? 'tours'}/${tour.negocio.babosa}`}>
                    {tour.negocio.nombre}
                  </Link>
                  <span>/</span>
                </>
              ) : null}
              <span style={{ color: 'var(--blanco)' }}>{tour.nombre}</span>
            </div>
            <h1>{tour.nombre}</h1>
            {tour.resumen && <p className="ficha-sub">{tour.resumen}</p>}
          </div>
        </section>

        <div className="caja">
          {/* `ficha-con-hero` es lo que sube la columna derecha -132px sobre
              la foto a sangre, igual que en la ficha de un negocio. Sin esta
              clase la caja del precio arrancaba EXACTAMENTE donde terminaba
              la imagen —medido: hero hasta 572px, caja desde 572px— y se veía
              pegada. Solo con foto: sin hero no hay sobre qué montarse. */}
          <div className={`ficha-cuerpo${portada ? ' ficha-con-hero' : ''}`}>
            <div className="ficha-principal">

              {/* Las tres grandes. La misma galería de las fichas de negocio:
                  no hay una segunda escrita para tours. */}
              <FotosArriba fotos={fotos} idioma={idioma} />

              <DatosClaveDelTour filas={filasClave} />

              {cuerpo && (
                /* El HTML lo generó `textoRicoAHtml` a partir de marcas: no se
                   parsea HTML de nadie, se escribe acá. Ver lib/texto-rico.ts. */
                <div className="blog-prosa" style={{ marginTop: 28 }}
                     dangerouslySetInnerHTML={{ __html: cuerpo }} />
              )}

              {/* El video, DESPUES de la descripcion y no antes: primero se
                  lee de que se trata el tour, despues se mira. Mismo orden que
                  en la ficha de negocio, por la misma razon.
                  Se reusa VideoNegocio: ya resuelve YouTube, Vimeo y archivo
                  del bucket, asi que el tour no necesita su propio reproductor. */}
              {tour.video_url && (
                <VideoNegocio
                  url={tour.video_url}
                  portada={tour.video_portada_url}
                  nombre={tour.nombre}
                  idioma={idioma}
                />
              )}

              {/* El itinerario va DESPUÉS de la descripción y ANTES de «qué
                  incluye»: primero se entiende de qué va la tour, después se
                  ve el plan del día, y recién al final la letra de lo que
                  entra y lo que no. Leído al revés, «qué incluye» no se sabe
                  incluido en QUÉ. */}
              <ItinerarioDelTour paradas={paradas} idioma={idioma} />

              {(incluye.length > 0 || noIncluye.length > 0) && (
                <div className="tour-listas">
                  {incluye.length > 0 && (
                    <div className="bloque">
                      <div className="titulo">{t('tour_incluye', idioma)}</div>
                      <ul className="tour-marcas">
                        {incluye.map((x) => (
                          <li key={x}>
                            <svg width="15" height="15" viewBox="0 0 20 20" aria-hidden="true">
                              <circle cx="10" cy="10" r="8.6" fill="var(--verde)" />
                              <path d="M6 10.3l2.6 2.5L14 7.6" fill="none" stroke="#fff"
                                    strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            {x}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {noIncluye.length > 0 && (
                    <div className="bloque">
                      <div className="titulo">{t('tour_no_incluye', idioma)}</div>
                      <ul className="tour-marcas apagada">
                        {noIncluye.map((x) => (
                          <li key={x}>
                            <svg width="15" height="15" viewBox="0 0 20 20" aria-hidden="true">
                              <circle cx="10" cy="10" r="8.6" fill="none" stroke="var(--humo)" strokeWidth="1.7" />
                              <path d="M7 7l6 6M13 7l-6 6" stroke="var(--humo)" strokeWidth="1.9" strokeLinecap="round" />
                            </svg>
                            {x}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {tour.que_llevar && (
                <div className="bloque" style={{ marginTop: 16 }}>
                  <div className="titulo">{t('tour_llevar', idioma)}</div>
                  <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6 }}>{tour.que_llevar}</p>
                </div>
              )}

              {/* La tira con el «+N». Arriba van las tres que venden; esta
                  dice «hay más, mirá». Se calla sola si no sobran fotos. */}
              <GaleriaAbajo fotos={fotos} idioma={idioma} />

              {/* Las reseñas DE ESTA TOUR, no las del operador.
                  Es la diferencia que importa y la que hace GetYourGuide: la
                  nota de un operador con diez tours no dice nada de la que uno
                  está mirando. El bloque es el MISMO componente que usa la
                  ficha de un negocio — ver componentes/BloqueResenas.tsx.
                  Y va debajo de las fotos a propósito: quien llegó hasta acá
                  ya sabe qué es la tour y lo que le falta es que alguien más
                  se la recomiende. */}
              {tour.negocio && (
                <BloqueResenas
                  idioma={idioma}
                  total={tour.total_resenas}
                  promedio={tour.promedio_calificacion}
                  resenas={resenasPropias}
                  negocioId={negocioIdDeLaTour}
                  negocioNombre={tour.nombre}
                  tourId={tour.id}
                  titulo={tx('resenas_titulo')}
                  estilo={{ marginTop: 34 }}
                />
              )}
            </div>

            <aside className="ficha-lado">
              {/* ---- QUIÉN LO OPERA, SIN DECIR CUÁL ----
                  El nombre del operador no va en la ficha de una tour: quien
                  lo lee reserva directo con él (regla del 6 nov 2026). Pero
                  entonces la única respuesta a «¿con quién voy, es serio?» era
                  «te decimos cuál al confirmar», que es honesto y no vende
                  nada. Esto sí contesta: los años y las credenciales, sin
                  identificarlo.

                  ⚠️ VA FUERA de la caja de reservar y no adentro, a propósito:
                  esa caja es `ReservarProducto`, un componente de CLIENTE, y
                  todo lo que se le pasa queda serializado en el HTML. Las
                  credenciales llegan en el mismo objeto que el NOMBRE del
                  operador. Acá se pintan en el servidor y nunca se cruza esa
                  frontera — así se filtró el nombre el 6 de noviembre y la
                  tarifa neta el 9. */}
              {operador && (
                <div className="opera-quien">
                  <h2>{t('opera_quien', idioma)}</h2>
                  {operador.opera_desde && (
                    <p className="opera-anios">
                      {t('opera_local', idioma)} {destino.nombre}{' · '}
                      <strong>{new Date().getFullYear() - operador.opera_desde} {t('opera_anios', idioma)}</strong>
                    </p>
                  )}
                  {operador.credenciales && (
                    <ul className="opera-lista">
                      {operador.credenciales.split('\n')
                        .map((l: string) => l.trim()).filter(Boolean)
                        .map((linea: string) => <li key={linea}>{linea}</li>)}
                    </ul>
                  )}
                  <p className="opera-cual">{tx('tour_quien_confirma')}</p>
                  {/* El número de referencia. Opaco a propósito: con las
                      iniciales del operador delataría lo que la regla esconde.
                      Sirve para que quien escriba «quiero el VLF-1006» sea
                      entendido a la primera. */}
                  {tour.codigo && (
                    <p className="opera-codigo">
                      {t('tour_referencia', idioma)}{' '}
                      <code>{destino.marca_sigla ?? 'REF'}-{tour.codigo}</code>
                    </p>
                  )}
                </div>
              )}

              <div className="ficha-reservar" id="reservar">
                {vendible ? (
                  <ReservarProducto producto={vendible} descuentoHasta={destino.descuento_lanzamiento_hasta}
                                    leyenda={destino.leyenda_precio} idioma={idioma} esTour
                                    textos={{ reserva_sin_cobro: tx('reserva_sin_cobro'),
                                              tour_quien_confirma: tx('tour_quien_confirma') }} />
                ) : (
                <div className="reservar">
                  <div className="reservar-cabeza">
                    <div>
                      <h2>{t('tour_precio', idioma)}</h2>
                      {/* ⚠️ NO VA EL NOMBRE DEL OPERADOR. Decía el nombre, y
                          eso es regalarle el cliente: quien lo lee lo busca en
                          Google y reserva directo con él. Se dice QUÉ es y no
                          CUÁL. La ficha de un NEGOCIO sí lleva nombre — ahí el
                          negocio ES lo que la persona está buscando. */}
                      {/* Solo si NO hay bloque de credenciales arriba: con los
                          dos, la misma columna dice dos veces lo mismo y quien
                          lo lee se pregunta si son cosas distintas. */}
                      {!operador && <p className="reservar-que">{tx('tour_quien_opera')}</p>}
                    </div>
                    <div className="reservar-precio">
                      {/* Con opciones cargadas manda el selector: el catálogo
                          de Outback cobra por persona, por vehículo y por la
                          reserva entera, y eso no cabe en «adulto / niño».
                          Sin opciones, la tour se ve exactamente como siempre
                          —las dos de Jacamar no tienen y no cambiaron. */}
                      {opciones.length > 0 ? (
                        <OpcionesDeTour opciones={opciones} idioma={idioma}
                                        ivaPct={Number(destino.iva_pct)}
                                        incluyeIva={tour.precio_incluye_iva} />
                      ) : (
                      <ul className="reservar-tarifas">
                        <li>
                          <span>{t('reserva_adulto_uno', idioma)}</span>
                          <strong>
                            ${Number(tour.precio_adulto_usd).toFixed(0)}
                            {/* Sin opciones pero con precio pelado, el «+ IVA»
                                va PEGADO a la cifra. Un precio que no es el
                                precio es peor que no mostrar precio. */}
                            {!tour.precio_incluye_iva && (
                              <small className="precio-mas-iva"> {t('precio_mas_iva', idioma)}</small>
                            )}
                          </strong>
                        </li>
                        {tour.precio_nino_usd != null && (
                          <li>
                            <span>{t('reserva_nino_uno', idioma)}</span>
                            <strong>${Number(tour.precio_nino_usd).toFixed(0)}</strong>
                          </li>
                        )}
                      </ul>
                      )}
                      {/* La letra chica. Sin esto la ficha muestra «$101» y
                          el viajero paga $114 (+13% de IVA), o cree que es
                          por persona cuando el cuadraciclo se cobra por
                          vehículo. Un precio que no es el precio es peor que
                          no mostrar precio. */}
                      {tour.precio_nota && (
                        <p className="reservar-nota">{tour.precio_nota}</p>
                      )}
                    </div>
                  </div>

                  {/* Sin contrato no se reserva acá. Si el operador tiene ficha,
                      se manda ahí; si no la tiene, no hay a dónde mandar y el
                      botón no sale — un botón que no lleva a ninguna parte es
                      peor que ninguno. */}
                  {tour.negocio && !tour.negocio.es_operador && (
                    <Link className="boton"
                          href={`/${idioma}/${tour.negocio.categoria_babosa ?? 'tours'}/${tour.negocio.babosa}#reservar`}
                          style={{ display: 'block', textAlign: 'center', marginTop: 16 }}>
                      {t('tour_consultar', idioma)}
                    </Link>
                  )}

                  <small className="reservar-letra" style={{ marginTop: 12, display: 'block' }}>
                    {t('tour_cancelacion', idioma)} {tour.cancelacion_libre_horas} h.
                  </small>
                  {/* Mismo motivo: qué, no cuál. Y se promete decir cuál al
                      confirmar, que es lo que vuelve honesta la reserva en vez
                      de solo opaca. */}
                  {!operador && (
                    <small className="reservar-presta">
                      {tx('tour_quien_confirma')}
                    </small>
                  )}
                </div>
                )}
              </div>

            </aside>
          </div>

          {/* RECOMENDADAS, abajo y a lo ancho — como el «combinalo con» de la
              ficha de un negocio. Empezó en la columna de al lado, y Tony
              pidió abajo: ahí caben las tarjetas de verdad, las mismas del
              directorio, en vez de filas chicas.

              Mezcla tours Y negocios a propósito. Quien está mirando una
              clase de cocina puede querer otro tour, pero también el
              restaurante de al lado: el directorio es uno solo.

              ⚠️ NO dice de quién es cada tour. El operador no se nombra en la
              ficha pública — ver la nota de la caja de precio. */}
          {relacionadas.length > 0 && (
            <section className="combina" style={{ marginTop: 8 }}>
              <h2>{tx('tour_otras')}</h2>
              <div className="rejilla" style={{ marginTop: 18 }}>
                {relacionadas.map((r) => (
                  <TarjetaNegocio key={`${r.tipo}-${r.id}`} negocio={r} idioma={idioma} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* La barra de precio fija abajo, de 1000px para abajo — que es donde la
          ficha deja de tener dos columnas y la caja de reservar se va al final,
          debajo de las reseñas. Sin esto, en teléfono el precio y el botón
          quedan a dos pantallas de scroll de donde se decide.

          Es el MISMO `.barra-reservar` que ya usaba la ficha de un negocio: un
          <a> y nada más, ni una línea de JavaScript. La tour no lo tenía, y es
          justo lo que Tony pidió el 7 de noviembre de 2026 señalando la ficha
          de GetYourGuide en su teléfono.

          ⚠️ Dice la tarifa de ADULTO con su nombre, no «desde». Con adulto a
          $101 y niño a $70, un «desde $70» es cierto y engañoso a la vez.

          ⚠️ CON OPCIONES SÍ DICE «DESDE», y no se contradice con lo de arriba:
          un adulto no puede comprar la tarifa de niño, pero cualquiera puede
          comprar la opción más barata. Ahí «desde» es la verdad y poner la más
          cara sería mentir al revés. La cifra sale de `precioDeEntrada`, la
          MISMA que usa la caja: calcularla dos veces es como terminan la barra
          y la caja diciendo precios distintos. */}
      {precioDeEntrada > 0 && (
        <a className="barra-reservar" href="#reservar">
          <span className="cuanto">
            <strong>${precioDeEntrada.toFixed(0)}</strong>
            <span>
              {opciones.length > 0
                ? t('opcion_desde', idioma).toLowerCase()
                : t('reserva_adulto_uno', idioma)}
              {!tour.precio_incluye_iva && ` · ${t('precio_mas_iva', idioma)}`}
            </span>
          </span>
          <span className="boton">
            {vendible ? t('reserva_pedir', idioma) : t('tour_consultar', idioma)}
          </span>
        </a>
      )}

      {/* El visor va FUERA de las dos columnas y al final del documento: se
          abre con `:target`, y dentro de un contenedor con `overflow` o
          `transform` el pantalla-completa queda recortado por el padre. */}
      <VisoresFotos fotos={fotos} idioma={idioma} />

      <Pie destino={destino} />
    </>
  );
}
