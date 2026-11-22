import { notFound, redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { destinoActual, lemaDe } from '@/lib/destino';
import { esIdioma, type Idioma } from '@/lib/idiomas';
import type { Metadata } from 'next';
import { Concierge } from '@/componentes/Concierge';
import { presentacionDelConcierge } from '@/lib/concierge';
import { AvisoSorteo } from '@/componentes/AvisoSorteo';
import { sorteoDe } from '@/lib/sorteo';
import { PixelMeta } from '@/componentes/PixelMeta';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: { params: Promise<{ idioma: string }> }): Promise<Metadata> {
  const { idioma } = await params;
  try {
    const destino = await destinoActual();
    /* En el idioma de quien mira. Esta es la descripcion de TODAS las paginas
       del sitio —el renglon que sale debajo del titulo en Google— y salia en
       castellano aunque la pagina fuera la inglesa. */
    const lema = await lemaDe(destino, idioma as Idioma);
    return {
      title: { default: destino.marca_nombre, template: `%s · ${destino.marca_nombre}` },
      description: lema ?? undefined,
      /* metadataBase convierte las rutas relativas de abajo en direcciones
         completas. Sin el, hreflang sale con "/en" y Google lo ignora. */
      metadataBase: new URL(`https://${destino.dominio}`),
      /* ⚠️ ACA NO VA `alternates`, Y ES A PROPOSITO.
       *
       * Estuvo aca y le ponia a TODAS las paginas del sitio la canonica de
       * la PORTADA. O sea que /es/tour/hanging-bridges-mistico-park le
       * declaraba a Google «soy un duplicado de /es, indexa esa». Y Google
       * le hace caso: la tour no es que apareciera mal, es que estaba
       * PIDIENDO que la sacaran, y de paso le regalaba su fuerza a la
       * portada. Lo mismo las experiencias, sumar-negocio y los planes.
       *
       * No era que faltara: estaba puesta y estaba mal, que es peor —una
       * canonica ausente Google la resuelve sola apuntando a la propia
       * pagina, que es justo lo que uno quiere—.
       *
       * La portada declara la suya en page.tsx. Las demas, la suya. Si
       * alguna se olvida, se queda SIN canonica, que no rompe nada; antes
       * se quedaba con una equivocada y nadie se enteraba. */
      /* El ícono de la pestaña sale del destino, igual que el logo de la
         barra. Si no tiene uno propio manda el app/icon.png del repo, que
         además cubre lo que vive fuera de /[idioma] —el panel, los errores—
         y así ninguna pestaña se queda con el globito genérico. */
      ...(destino.favicon_url ? { icons: { icon: destino.favicon_url } } : {}),
      openGraph: {
        siteName: destino.marca_nombre,
        locale: idioma,
        type: 'website',
      },
    };
  } catch {
    return { title: 'Visit' };
  }
}

export default async function LayoutIdioma({
  children, params,
}: {
  children: React.ReactNode;
  params: Promise<{ idioma: string }>;
}) {
  const { idioma } = await params;
  if (!esIdioma(idioma)) notFound();

  const destino = await destinoActual();
  const cabeceras = await headers();

  /* Un idioma que se apago en Ajustes.
   *
   * ANTES ERA UN 404, y estaba mal: apagar el aleman convertia en «no existe»
   * un monton de direcciones que el dia anterior respondian 200 —las que
   * tiene guardadas Google, las que alguien marco como favorita, y la propia
   * portada, porque el middleware manda al aleman a /de segun su navegador
   * SIN mirar si ese idioma esta encendido. Un aleman entraba a la raiz y
   * caia en un 404.
   *
   * Ahora va al idioma principal conservando la pagina. La ruta viene en la
   * cabecera `x-ruta` que pone el middleware, porque un layout no recibe el
   * pathname.
   *
   * ⚠️ Y es 307 (`redirect`), NO 308 (`permanentRedirect`). Esto se apaga y se
   * prende desde Ajustes: un permanente lo cachean el navegador y Google de
   * una forma que despues no hay como deshacer, y el dia que Tony prenda el
   * aleman traducido la gente seguiria yendo al espanol. Temporal es lo
   * correcto justamente porque es reversible.
   *
   * Lo que NO se toca: `esIdioma` ya rechazo arriba cualquier cosa que no sea
   * uno de los cinco codigos, asi que /zz/ sigue dando 404 como siempre. */
  if (!destino.idiomas.includes(idioma)) {
    const ruta = cabeceras.get('x-ruta') ?? `/${idioma}`;
    const resto = ruta.startsWith(`/${idioma}`) ? ruta.slice(idioma.length + 1) : '';
    redirect(`/${destino.idioma_principal}${resto}`);
  }

  /* El aviso de la rifa vive aca y no en la portada: el que entra por una
     ficha o por el blog cuenta igual, y son la mayoria. Si no hay sorteo
     encendido, `sorteoDe` vuelve null y no se monta nada. */
  const vistaPrevia = cabeceras.get('x-vista') === '1';
  const sorteo = await sorteoDe(destino, vistaPrevia, idioma);

  /* La marca del destino entra como variables CSS. Es lo que permite que otro
     destino tenga otra paleta sin tocar una línea de estilos.

     ⚠️ `color_tinta` y `color_gris` solo entran con el tema OSCURO. Un estilo
     en línea le gana a `:root[data-tema="claro"]`, así que inyectarlos aquí
     deshacía el tema claro de este div para abajo: el `body` quedaba blanco
     —está fuera— pero cada `section.zona` volvía a pintarse de negro. Se veía
     como "la portada sigue negra" y no había forma de deducirlo leyendo el
     CSS, porque el CSS estaba bien.

     Los acentos sí entran siempre: el naranja y el verde son los mismos en los
     dos temas. */
  const oscuro = (cabeceras.get('x-tema') ?? destino.tema ?? 'claro') === 'oscuro';
  const paleta = {
    ...(oscuro ? { '--negro': destino.color_tinta, '--gris': destino.color_gris } : {}),
    '--naranja': destino.color_acento,
    '--verde': destino.color_naturaleza,
    '--fuente': `'${destino.tipografia}', -apple-system, 'Helvetica Neue', Arial, sans-serif`,
  } as React.CSSProperties;

  return (
    <div style={paleta}>
      {children}
      {/* El aviso decide solo cuando salir y cuando callarse: ver el
          componente. Aca solo se le pasa la configuracion del panel. */}
      {sorteo && sorteo.aviso_activo && <AvisoSorteo sorteo={sorteo} idioma={idioma} />}
      {/* El pixel de Meta va SOLO aquí, en el layout del sitio público.
          Ponerlo en app/layout.tsx lo encendería también dentro de /admin y de
          /negocio: estaría midiendo a Tony y a los dueños trabajando en su
          propio panel, y esas visitas entrarían a las audiencias de las
          campañas. Tampoco cubre /baja, que es donde la gente se da de baja:
          rastrear a alguien en el acto de salirse es justo lo que no se hace.
          Sin ID en Ajustes no se monta nada. */}
      {destino.pixel_meta && <PixelMeta id={destino.pixel_meta} />}
      {/* Se apaga desde Ajustes. Ni se monta: apagado no deja ni el botón.
          `quien` es la cara, el nombre y el cargo de quien contesta. Se pide
          SOLO cuando el chat está encendido: una consulta más en cada página
          del sitio por algo que la mayoría no ve es un precio tonto. Y si
          falla, devuelve el respaldo en vez de tumbar la página. */}
      {destino.chat_activo && (
        <Concierge
          idioma={idioma} marca={destino.marca_nombre} dominio={destino.dominio}
          quien={await presentacionDelConcierge(destino.id)}
        />
      )}
    </div>
  );
}
