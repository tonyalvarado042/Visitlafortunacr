import Link from 'next/link';
import { esManual } from '@/lib/itinerario-modo';
import { notFound } from 'next/navigation';
import { destinoActual, categoriasDe, negociosDe, destacadosDe, lemaDe, type Negocio, type Categoria } from '@/lib/destino';
import { fichasDelDirectorio } from '@/lib/directorio';
import { rutaDeSeccion } from '@/lib/secciones';
import { alternativas, mismasRutas } from '@/lib/seo';
import type { Metadata } from 'next';
import { t, lugares, esIdioma, type Idioma } from '@/lib/idiomas';
import { Barra } from '@/componentes/Barra';
import { Pie } from '@/componentes/Pie';
import { Hero } from '@/componentes/Hero';
import { Resultados } from '@/componentes/Resultados';
import { CampoBusqueda } from '@/componentes/CampoBusqueda';
import { buscarNegocios } from '@/lib/buscar';
import { TarjetaNegocio } from '@/componentes/TarjetaNegocio';
import { FilaDestacados } from '@/componentes/FilaDestacados';
import { BandaSorteo } from '@/componentes/BandaSorteo';
import { sorteoDe } from '@/lib/sorteo';
import { Planificador } from '@/componentes/Planificador';

export const dynamic = 'force-dynamic';

/* El ambiente de cada categoría del mosaico. Desde que las fichas tienen foto
   (punto 9 del MVP) esto ya no es el fondo, sino el TINTE que va encima: le da
   a la tarjeta el color de su categoría sin tapar la imagen. Sigue haciendo de
   fondo entero cuando la categoría no tiene ni un negocio con foto. */
const AMBIENTE: Record<string, string> = {
  'volcan':            'linear-gradient(160deg,#1A0E04 0%,#0B0B0B 62%), radial-gradient(circle at 72% 22%, rgba(255,106,0,.40) 0%, transparent 55%)',
  'parques-nacionales':'linear-gradient(160deg,#1A0E04 0%,#0B0B0B 62%), radial-gradient(circle at 72% 22%, rgba(255,106,0,.40) 0%, transparent 55%)',
  'puentes-colgantes': 'linear-gradient(160deg,#04140F 0%,#0B0B0B 62%), radial-gradient(circle at 28% 30%, rgba(102,187,46,.30) 0%, transparent 58%)',
  'cataratas':         'linear-gradient(160deg,#0A1218 0%,#0B0B0B 68%)',
  'aguas-termales':    'linear-gradient(160deg,#180D06 0%,#0B0B0B 68%)',
  'canopy':            'linear-gradient(160deg,#0D1408 0%,#0B0B0B 68%)',
  'vida-silvestre':    'linear-gradient(160deg,#08140D 0%,#0B0B0B 68%)',
  'rafting':           'linear-gradient(160deg,#061218 0%,#0B0B0B 68%)',
  'canyoning':         'linear-gradient(160deg,#120E18 0%,#0B0B0B 68%)',
};
const AMBIENTE_NEUTRO = 'linear-gradient(160deg,#141414 0%,#0B0B0B 68%)';

/* El mosaico: dos piezas grandes arriba y tres abajo, como en el diseño. */
const FORMA = ['g-6 alta', 'g-6 alta', 'g-4', 'g-4', 'g-4'];

/* La canonica de la portada vivia en el layout, donde se la ponia a TODO el
   sitio. Vive aca, que es la unica pagina a la que le corresponde. El titulo
   y la descripcion siguen saliendo del layout: Next junta campo por campo. */
export async function generateMetadata({ params }: {
  params: Promise<{ idioma: Idioma }>;
}): Promise<Metadata> {
  const { idioma } = await params;
  if (!esIdioma(idioma)) return {};
  try {
    const destino = await destinoActual();
    return { alternates: alternativas(idioma, mismasRutas(destino, '')) };
  } catch {
    return {};
  }
}

export default async function Portada({ params, searchParams }: {
  params: Promise<{ idioma: Idioma }>;
  searchParams: Promise<{ q?: string; cat?: string; ver?: string }>;
}) {
  const { idioma } = await params;
  /* El layout tambien lo valida, pero en App Router la pagina y el layout se
     pintan EN PARALELO: sin esto, `/apple-touch-icon.png` entraba hasta aca
     con idioma = "apple-touch-icon.png" y reventaba antes de que el
     notFound() del layout llegara. Un idioma que no existe es un 404, no un
     500. */
  if (!esIdioma(idioma)) notFound();

  const { q, cat, ver } = await searchParams;
  const destino = await destinoActual();
  const [categorias, destacados, sorteo] = await Promise.all([
    categoriasDe(destino, idioma),
    destacadosDe(destino, idioma, 10),
    sorteoDe(destino, false, idioma),
  ]);
  /* Negocios Y TOURS. Va después y no dentro del Promise.all porque necesita
     las categorías ya resueltas al idioma: de ahí saca el nombre y la babosa
     de la categoría de cada tour, en vez de pedirlas otra vez.
     Antes el buscador solo miraba negocios, así que buscar un tour por su
     nombre no devolvía nada — y es justo lo que probó Tony. */
  const negocios = await fichasDelDirectorio(destino, idioma, categorias);

  /* El buscador vive en el hero y los resultados salen aquí mismo: cuando hay
     búsqueda, en vez de la portada se muestran las coincidencias. Sin ?q= ni
     ?ver=todo, esto es exactamente la portada de siempre. */
  const consulta = (q ?? '').trim();
  if (consulta || ver === 'todo') {
    return (
      <>
        <Barra destino={destino} idioma={idioma} categorias={categorias} rutaActual="" />
        {/* Nada de hero aquí: son 230vh de volcán y dejarían los resultados dos
            pantallas más abajo. Quien busca quiere ver lo que buscó. */}
        <section className="zona banda-busqueda">
          <div className="caja">
            <CampoBusqueda idioma={idioma} consulta={consulta} />
          </div>
        </section>
        <Resultados
          negocios={buscarNegocios(negocios, consulta)}
          categorias={categorias}
          idioma={idioma}
          consulta={consulta}
          categoriaActiva={cat ?? ''}
        />
        <Pie destino={destino} categorias={categorias} idioma={idioma} />
      </>
    );
  }

  const conContenido = categorias.filter((c) => c.total > 0);

  /* El «Ver todo» de cada franja. Antes era `conContenido.find(...)?.babosa
     ?? ''` — la primera categoría de la sección, y si no había ninguna, la
     cadena vacía: un enlace a `/es/` que se ve igual de bien y no lleva a
     ningún lado. Ahora lleva a la sección entera, o no se pinta. */
  const aDormir = rutaDeSeccion('donde_dormir', idioma, categorias);
  const aComer = rutaDeSeccion('comer_beber', idioma, categorias);
  /* La tira «Que hacer» mandaba a `?ver=todo` —el DIRECTORIO ENTERO, con
     hoteles y restaurantes adentro— bajo un rotulo que dice «Que hacer», y
     encima prometiendo el numero de todo el directorio. Sus dos hermanas de
     abajo ya mandaban a su seccion. Ahora las tres hacen lo mismo. */
  const aQueHacer = rutaDeSeccion('que_hacer', idioma, categorias);

  /* Para cada categoría del mosaico, un negocio suyo le presta el resumen Y la
     foto: así la portada dice algo concreto y enseña un lugar real, en vez de
     un texto de relleno sobre un degradado.

     Primero pesa TENER foto propia y después la calificación, en ese orden y no
     al revés: una categoría cuyo mejor valorado no tiene imagen se vería peor
     que sus vecinas por premiar una nota que hoy casi nadie tiene. Que el texto
     y la foto salgan del mismo negocio es a propósito — la tarjeta se lee como
     un lugar, no como un collage. */
  const puntos = (n: Negocio): number =>
    (n.foto_portada_url && !n.foto_portada_generica ? 200 : n.foto_portada_url ? 100 : 0)
    + (n.promedio_calificacion ?? 0);

  const mejorDe = (c: Categoria): Negocio | undefined =>
    negocios
      /* Por TODAS sus categorías: una tour agregada a esta categoría puede
         ser la mejor foto que tiene, aunque su principal sea otra. */
      .filter((n) => n.categorias.includes(c.categoria_id))
      .sort((a, b) => puntos(b) - puntos(a))[0];

  const mosaico = conContenido
    .filter((c) => ['que_hacer', 'tours'].includes(c.seccion))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  const dormir = negocios
    .filter((n) => n.seccion === 'donde_dormir')
    .sort((a, b) => Number(b.es_destacado) - Number(a.es_destacado) || (b.promedio_calificacion ?? 0) - (a.promedio_calificacion ?? 0))
    .slice(0, 3);

  const comer = negocios
    .filter((n) => n.seccion === 'comer_beber')
    .sort((a, b) => Number(b.es_destacado) - Number(a.es_destacado) || (b.promedio_calificacion ?? 0) - (a.promedio_calificacion ?? 0))
    .slice(0, 3);

  return (
    <>
      <Barra destino={destino} idioma={idioma} categorias={categorias} rutaActual="" sobreHero />

      <Hero
        idioma={idioma}
        nombre={destino.nombre}
        region={destino.region}
        pais={destino.pais_nombre}
        lema={await lemaDe(destino, idioma)}
        colorAcento={destino.color_acento}
        colorVerde={destino.color_naturaleza}
        videoUrl={destino.video_portada_url}
        imagenUrl={destino.imagen_portada_url}
      />

      {/* ---- Qué hacer ---- */}
      {/* Los destacados, arriba del todo: es el primer lugar de la portada
          despues del hero y es lo que se vende con el plan premium. */}
      <FilaDestacados destacados={destacados} idioma={idioma} />

      {/* La rifa va DESPUES de los destacados a proposito: los destacados son
          lo que se le cobra a los negocios, y si la rifa les pasa por encima,
          el plan que se vende en $500 queda de segundo en su propia portada.
          Una pantalla mas abajo la rifa junta casi lo mismo; el que paga no. */}
      {sorteo && <BandaSorteo sorteo={sorteo} idioma={idioma} />}

      <section className="zona">
        <div className="caja">
          <div className="cabecera-seccion revela">
            <div>
              <span className="rotulo">{t('que_hacer', idioma)}</span>
              <h2>{t('nadie_se_salta', idioma)}</h2>
            </div>
            {aQueHacer && (
              <Link className="enlace-mas" href={aQueHacer}>
                {t('ver_todo', idioma)} →
              </Link>
            )}
          </div>

          <div className="rejilla-hacer">
            {mosaico.map((c, i) => {
              const mejor = mejorDe(c);
              return (
                <Link key={c.categoria_id} href={`/${idioma}/${c.babosa}`}
                      className={`ficha-grande revela ${FORMA[i] ?? 'g-4'}`}>
                  {mejor?.foto_portada_url && (
                    <img className="foto" src={mejor.foto_portada_url} alt=""
                         loading="lazy" decoding="async" />
                  )}
                  {/* Con foto el ambiente es un tinte suave encima; sin foto es
                      el fondo entero, como era antes de que hubiera imágenes. */}
                  <div className={`fondo${mejor?.foto_portada_url ? ' tinte' : ''}`}
                       style={{ background: AMBIENTE[c.babosa] ?? AMBIENTE_NEUTRO }} />
                  {/* La sombra no es decoración: es lo que deja legibles el
                      título y el conteo sobre una foto que no controlamos. */}
                  {mejor?.foto_portada_url && <div className="sombra" />}
                  <span className="marca">{c.total} {lugares(c.total, idioma)}</span>
                  <div className="contenido">
                    <h3>{c.nombre}</h3>
                    {mejor?.resumen && <p>{mejor.resumen}</p>}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---- Planificador ---- */}
      <section className="zona" id="plan" style={{ paddingTop: 0 }}>
        <div className="caja">
          <div className="planificador revela">
            <div className="plan-cuerpo">
              <div>
                <span className="rotulo">{t('armar_viaje', idioma)}</span>
                <h2>
                  {t('tu_viaje_a', idioma)}<br />
                  {destino.nombre},<br />
                  {t(esManual(destino.itinerario_modo) ? 'armado_a_mano' : 'en_60', idioma)}
                </h2>
                <p style={{ fontSize: 16.5, color: 'var(--txt-1)', maxWidth: '44ch', marginTop: 18 }}>
                  {t('plan_explica', idioma)}
                </p>
                <div className="pasos">
                  <div className="paso"><i>1</i>{t('paso_1', idioma)}</div>
                  <div className="paso"><i>2</i>{t('paso_2', idioma)}</div>
                  <div className="paso"><i>3</i>{t('paso_3', idioma)}</div>
                </div>
                <a className="boton" href="#empecemos" style={{ marginTop: 32, padding: '15px 32px', fontSize: 14 }}>
                  {t('armar_itinerario', idioma)}
                </a>
              </div>
              <div id="empecemos"><Planificador idioma={idioma} /></div>
            </div>
          </div>
        </div>
      </section>

      {/* ---- Dónde dormir ---- */}
      {dormir.length > 0 && (
        <section className="zona" style={{ paddingTop: 0 }}>
          <div className="caja">
            <div className="cabecera-seccion revela">
              <div>
                <span className="rotulo">{t('donde_dormir', idioma)}</span>
                <h2>{t('de_hostal_a_villa', idioma)}</h2>
              </div>
              {aDormir && (
                <Link className="enlace-mas" href={aDormir}>
                  {t('ver_todo', idioma)} →
                </Link>
              )}
            </div>
            <div className="rejilla">
              {dormir.map((n) => <div key={n.id} className="revela"><TarjetaNegocio negocio={n} idioma={idioma} /></div>)}
            </div>
          </div>
        </section>
      )}

      {/* ---- Comer y beber ---- */}
      {comer.length > 0 && (
        <section className="zona" style={{ paddingTop: 0 }}>
          <div className="caja">
            <div className="cabecera-seccion revela">
              <div>
                <span className="rotulo">{t('comer_beber', idioma)}</span>
                <h2>{t('del_casado_al_sushi', idioma)}</h2>
              </div>
              {aComer && (
                <Link className="enlace-mas" href={aComer}>
                  {t('ver_todo', idioma)} →
                </Link>
              )}
            </div>
            <div className="rejilla">
              {comer.map((n) => <div key={n.id} className="revela"><TarjetaNegocio negocio={n} idioma={idioma} /></div>)}
            </div>
          </div>
        </section>
      )}

      {/* ---- Cifras ---- */}
      <section className="zona" style={{ paddingTop: 0 }}>
        <div className="caja">
          <div className="cifras revela">
            <div className="cifra"><div className="num">{negocios.length}</div><div className="que">{t('negocios_dir', idioma)}</div></div>
            <div className="cifra"><div className="num">{conContenido.length}</div><div className="que">{t('categorias_expl', idioma)}</div></div>
            <div className="cifra"><div className="num">{destino.idiomas.length}</div><div className="que">{t('idiomas_cuenta', idioma)}</div></div>
            <div className="cifra"><div className="num">100%</div><div className="que">{t('gratis_negocios', idioma)}</div></div>
          </div>
        </div>
      </section>

      {/* ---- Pilares ---- */}
      <section className="zona" style={{ paddingTop: 0 }}>
        <div className="caja">
          <div className="pilares">
            <div className="pilar revela">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 19l6-11 4 7 3-5 5 9z" /></svg>
              <h4>{t('naturaleza', idioma)}</h4><p>{t('naturaleza_lema', idioma)}</p>
            </div>
            <div className="pilar revela">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="6" cy="17" r="3.4" /><circle cx="18" cy="17" r="3.4" /><path d="M6 17l4-8h5l3 8" /><path d="M10 9l-1-3H7" /></svg>
              <h4>{t('aventura', idioma)}</h4><p>{t('aventura_lema', idioma)}</p>
            </div>
            <div className="pilar revela">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 4C10 4 5 9 5 16v4" /><path d="M5 16c9 1 14-3 15-12" /></svg>
              <h4>{t('sostenibilidad', idioma)}</h4><p>{t('sostenibilidad_lema', idioma)}</p>
            </div>
            <div className="pilar revela">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2" /><path d="M3 20a6 6 0 0112 0" /><path d="M16 6.5a3.2 3.2 0 010 6" /><path d="M18 20a6 6 0 00-3-5.2" /></svg>
              <h4>{t('comunidad', idioma)}</h4><p>{t('comunidad_lema', idioma)}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---- Cierre ---- */}
      <section className="cierre">
        <span className="rotulo">{t('para_negocios', idioma)}</span>
        <h2 style={{ maxWidth: '14ch', margin: '0 auto' }}>{t('tu_negocio', idioma)}</h2>
        <p>{t('negocio_explica', idioma)}</p>
        {/* Iba a /#plan, que es el planificador de viaje DEL TURISTA: un dueño
            de hotel le daba clic y caía en "armá tu itinerario". */}
        <Link className="boton" href={`/${idioma}/sumar-negocio`} style={{ padding: '16px 34px', fontSize: 14 }}>
          {t('sumar_negocio', idioma)}
        </Link>
      </section>

      <Pie destino={destino} categorias={categorias} idioma={idioma} />
    </>
  );
}
