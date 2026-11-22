import { Fragment } from 'react';
import Link from 'next/link';
import { contextoPanel } from '@/lib/admin/contexto';
import { Aviso, Cabecera, Etiqueta, Vacio } from '@/componentes/admin/ui';
import { BotonAccion } from '@/componentes/admin/BotonAccion';
import { editarDestino, eliminarCanal, guardarCanal, crearCupon, prenderCupon, cuponDeSalida, guardarGanchoCupon, guardarTextosDelSitio } from './acciones';
import { LanzarDestino } from './LanzarDestino';
import { NOMBRE_PROPIO, t, type Idioma } from '@/lib/idiomas';
import { TEXTOS_DEL_SITIO, CLAVES_CONFIGURABLES, campoDeTexto } from '@/lib/textos-del-sitio';
/* La lista CRUDA, sin pasar por la compuerta: esta pantalla tiene que poder
   mostrar qué se prendería justamente cuando está apagado. */
import { PAGINAS_DE_ETIQUETA } from '@/lib/paginas-de-etiqueta';

export const dynamic = 'force-dynamic';

const VARIABLES: { nombre: string; para: string }[] = [
  { nombre: 'ANTHROPIC_API_KEY', para: 'Toda la IA (Claude).' },
  { nombre: 'SUPABASE_SECRET_KEY', para: 'La IA, los webhooks y el cron escriben en la base (también vale SUPABASE_SERVICE_ROLE_KEY).' },
  { nombre: 'CRON_SECRET', para: 'Protege /api/cron/automatizaciones y /api/ia/planificar.' },
  { nombre: 'WHATSAPP_TOKEN', para: 'Enviar por WhatsApp Cloud API (o la variable que diga el canal).' },
  { nombre: 'WHATSAPP_PHONE_NUMBER_ID', para: 'Número de WhatsApp si no está en el canal.' },
  { nombre: 'WHATSAPP_VERIFY_TOKEN', para: 'Verificación del webhook de Meta.' },
  { nombre: 'WHATSAPP_APP_SECRET', para: 'Firma de los webhooks de Meta (recomendado).' },
  { nombre: 'RESEND_API_KEY', para: 'Correo por la API de Resend (exige un dominio verificado).' },
  { nombre: 'SMTP_HOST', para: 'Correo por SMTP: Brevo, Mailjet, SendGrid, SES, Gmail, el del hosting.' },
  { nombre: 'SMTP_PUERTO', para: 'Puerto SMTP: 587 con TLS, 465 cifrado desde el inicio.' },
  { nombre: 'SMTP_USUARIO', para: 'Usuario SMTP.' },
  { nombre: 'SMTP_CLAVE', para: 'Contraseña SMTP.' },
  { nombre: 'EMAIL_REMITENTE', para: 'Remitente de correo si no está en el canal.' },
];

export default async function PaginaAjustes() {
  const { destino, db, usuario } = await contextoPanel('ajustes');
  const esAdmin = usuario.rol === 'admin';
  /* Las candidatas al destacado del menu. Se ofrecen en una lista y no en un
     campo de texto: una babosa mal escrita no da error, simplemente deja el
     menu sin tarjeta — y eso se descubre semanas despues. */
  const [{ data: d }, { data: canales }, { data: experiencias }, { data: destacables }, { data: cupones }, { data: textosPuestos }, { data: avance }] = await Promise.all([
    db.from('dst_destino').select('*').eq('id', destino.id).single(),
    db.from('dst_canal').select('*').eq('destino_id', destino.id).order('tipo'),
    db.from('dst_itinerario').select('babosa, titulo')
      .eq('destino_id', destino.id).eq('generado_por', 'equipo').eq('es_publico', true)
      .order('orden'),
    db.from('dst_negocio').select('babosa, nombre, es_destacado')
      .eq('destino_id', destino.id).eq('estado_publicacion', 'publicado')
      .order('es_destacado', { ascending: false }).order('nombre'),
    db.from('dst_cupon').select('*').eq('destino_id', destino.id).order('creado_en', { ascending: false }),
    /* Los textos configurables que ya tiene puestos, en TODOS los idiomas:
       esta pantalla los edita todos a la vez. */
    db.from('dst_traduccion').select('campo, idioma, texto')
      .eq('entidad', 'destino').eq('entidad_id', destino.id)
      .in('campo', CLAVES_CONFIGURABLES as string[]),
    /* Cuanto hay traducido en cada idioma. Devuelve los CINCO, encendidos o
       no: la gracia del bloque de idiomas es poder mirar lo que hay en uno
       apagado ANTES de prenderlo. */
    db.rpc('avance_de_traduccion', { p_destino_id: destino.id }),
  ]);
  if (!d) return <Vacio texto="Sin destino." />;
  /* Un tipo de cambio de hace tres días sigue sirviendo; uno de hace tres
     semanas ya desfasa la comisión. No se apaga solo —un número viejo es mejor
     que ninguno— pero se dice, que es la diferencia entre un dato y una
     sorpresa. */
  const viejoElCambio = d.tipo_cambio_en
    ? Date.now() - new Date(d.tipo_cambio_en).getTime() > 7 * 86_400_000
    : false;

  const presente = (n: string) => !!process.env[n]?.trim() || (n === 'SUPABASE_SECRET_KEY' && !!process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());

  return (
    <>
      <Cabecera titulo="Ajustes" sub={`${d.nombre} · ${d.dominio} · ${d.esta_activo ? 'encendido' : 'apagado'}`} />
      {!esAdmin && <Aviso tipo="info">Solo un administrador puede cambiar los ajustes.</Aviso>}

      <form action={editarDestino}>
        <input type="hidden" name="grupo" value="destino" />
        <div className="lado">
          <div>
            <div className="tarjeta">
              <h2>Destino</h2>
              <div className="campos">
                <div className="campo"><label>Nombre</label><input name="nombre" defaultValue={d.nombre} disabled={!esAdmin} /></div>
                <div className="campo"><label>Nombre largo</label><input name="nombre_largo" defaultValue={d.nombre_largo ?? ''} disabled={!esAdmin} /></div>
                <div className="campo"><label>Región</label><input name="region" defaultValue={d.region ?? ''} disabled={!esAdmin} /></div>
                <div className="campo"><label>Marca</label><input name="marca_nombre" defaultValue={d.marca_nombre} disabled={!esAdmin} /></div>
                <div className="campo"><label>Sigla</label><input name="marca_sigla" defaultValue={d.marca_sigla ?? ''} disabled={!esAdmin} /></div>
                <div className="campo ancho"><label>Lema ({d.idioma_principal})</label><input name="lema" defaultValue={d.lema ?? ''} disabled={!esAdmin} /></div>
                <div className="campo"><label>WhatsApp del destino</label><input name="whatsapp" defaultValue={d.whatsapp ?? ''} placeholder="+506…" disabled={!esAdmin} /></div>
                <div className="campo ancho"><label>Correo de contacto <strong>(público)</strong></label>
                  <input type="email" name="email_contacto" defaultValue={d.email_contacto ?? ''} disabled={!esAdmin} />
                  <small>
                    ⚠️ <strong>Este se lo da el chat del sitio a los viajeros</strong> cuando preguntan cómo
                    contactarlos. O sea es público: no pongás acá un correo personal. Para los avisos
                    internos está el campo de abajo.
                  </small>
                </div>
                <div className="campo ancho"><label>Correo de avisos <strong>(interno)</strong></label>
                  <input type="email" name="email_avisos" defaultValue={d.email_avisos ?? ''} placeholder="a dónde te llegan los avisos" disabled={!esAdmin} />
                  <small>
                    Adónde te caen los avisos del sitio. <strong>No se le muestra a nadie de afuera.</strong>
                    {' '}Vacío = caen en el de contacto, que es como funcionaba antes.
                    {' '}Hoy el único aviso que sale es el de <strong>solicitud de reserva</strong>; los leads y los
                    negocios nuevos todavía no le avisan a nadie.
                  </small>
                </div>
                <div className="campo ancho"><label>Correo desde el que se envía (remitente)</label>
                  <input type="email" name="email_noreply" defaultValue={d.email_noreply ?? ''} placeholder="noreply@visitlafortunacr.com" disabled={!esAdmin} />
                  <small>
                    Es el <strong>De:</strong> de todos los correos. Vacío = sale del canal de correo de abajo.
                    {' '}<strong>No es adonde se responde.</strong> Quien le dé «Responder» a un correo nuestro
                    cae en el buzón del canal, y en los correos donde responder es el punto —cuando alguien
                    pide los datos de un negocio, o pide una reserva— cae directo en el viajero. Eso no se
                    toca: ahí se juegan los leads.
                  </small>
                </div>
                <div className="campo"><label>Comisión por defecto %</label><input type="number" step="0.5" name="comision_por_defecto" defaultValue={d.comision_por_defecto ?? ''} disabled={!esAdmin} /></div>
                <div className="campo"><label><input type="checkbox" name="esta_activo" value="1" defaultChecked={d.esta_activo} disabled={!esAdmin} /> Sitio encendido (se sirve al público)</label></div>
                <div className="campo"><label><input type="checkbox" name="contacto_bloqueado" value="1" defaultChecked={d.contacto_bloqueado} disabled={!esAdmin} /> Tapar el teléfono hasta que dejen sus datos</label>
                  <small>Como encuentra24: la ficha se ve, el contacto no. Apagado, el directorio deja de generar leads.</small>
                </div>
                <div className="campo ancho"><label>Itinerarios</label>
                  <select name="itinerario_modo" defaultValue={d.itinerario_modo ?? 'automatico'} disabled={!esAdmin}>
                    <option value="automatico">Automático — la IA lo arma sola cuando cae el lead</option>
                    <option value="manual">Manual — cae el lead y lo arma el equipo</option>
                  </select>
                  <small>
                    En <strong>manual</strong> no se genera nada solo: queda una tarea en
                    /admin/tareas y el equipo le manda uno pre-armado de /admin/experiencias o
                    se lo escribe a mano desde el lead. El botón «generar plan» de la pantalla
                    del lead sigue funcionando en los dos modos — lo aprieta una persona.
                    Y el titular de la portada deja de prometer «en 60 segundos».
                  </small>
                </div>
                <div className="campo"><label><input type="checkbox" name="chat_activo" value="1" defaultChecked={d.chat_activo} disabled={!esAdmin} /> Burbuja de chat en el sitio</label>
                  <small>Apagada, la burbuja no se pinta y el chat deja de atender. Lo que ya estaba conversado no se borra.</small>
                </div>
                <div className="campo ancho"><label>Pixel de Meta (Facebook e Instagram)</label>
                  <input name="pixel_meta" defaultValue={d.pixel_meta ?? ''} inputMode="numeric" placeholder="solo el numero, ej. 1891686211995591" disabled={!esAdmin} />
                  <small>
                    {d.pixel_meta
                      ? `Encendido: el pixel ${d.pixel_meta} cuenta las vistas de todas las paginas publicas.`
                      : 'Vacio: no se carga ningun pixel y Meta no mide nada de este sitio.'}
                    {' '}Pegue solo el numero (lo saca de Meta Business en Administrador de eventos). Si pega el
                    &lt;script&gt; completo tambien sirve: se le saca el numero. Lo que no se reconozca se guarda
                    vacio — al recargar ve lo que quedo de verdad.
                    {' '}<strong>No mide el panel ni el portal de los negocios</strong>, a proposito: esas visitas
                    ensuciarian las audiencias de las campanas.
                  </small>
                </div>
                <div className="campo"><label><input type="checkbox" name="combina_automatico" value="1" defaultChecked={d.combina_automatico} disabled={!esAdmin} /> Rellenar &quot;Combinalo con&quot; solo</label>
                  <small>
                    En la ficha que no tiene combinaciones a mano, se rellena con tres de <strong>otras</strong>
                    categorías — nunca del mismo rubro, que sería recomendar al competidor. Donde alguien cargó
                    combinaciones a mano, estas no aparecen. Apagado, la ficha sin combinaciones termina sin ese bloque.
                  </small>
                </div>
              </div>
            </div>
            <div className="tarjeta">
              <h2>Marca <small>el sitio lee los colores de aquí; no del código</small></h2>
              <div className="campos">
                {(['color_tinta', 'color_acento', 'color_naturaleza', 'color_gris'] as const).map((c) => (
                  <div className="campo" key={c}><label>{c.replace('color_', '')}</label><div className="acciones-fila"><input type="color" name={c} defaultValue={d[c]} disabled={!esAdmin} style={{ width: 46, height: 36, padding: 2 }} /><span className="gris">{d[c]}</span></div></div>
                ))}
                <div className="campo"><label>Tipografía</label><input value={d.tipografia} disabled /></div>
                {/* El tema pinta todo el sitio publico. Para mirarlo antes de
                    cambiarlo: ?tema=claro o ?tema=oscuro en cualquier pagina
                    — eso no guarda nada y solo lo ve quien pone el parametro. */}
                <div className="campo"><label>Tema del sitio</label>
                  <select name="tema" defaultValue={d.tema ?? 'claro'} disabled={!esAdmin}>
                    <option value="claro">Claro (fondo blanco)</option>
                    <option value="oscuro">Oscuro (fondo negro)</option>
                  </select>
                  <small>
                    Para verlo antes de cambiarlo, agregá <code>?tema=claro</code> o{' '}
                    <code>?tema=oscuro</code> a cualquier dirección del sitio. Eso no
                    guarda nada y nadie más lo ve.
                  </small>
                </div>
                <div className="campo"><label><input type="checkbox" name="barra_oscura" value="1" defaultChecked={d.barra_oscura !== false} disabled={!esAdmin} /> Barra de arriba siempre oscura</label>
                  <small>Con el tema claro, la barra se queda negra con letras blancas. El emblema es blanco: sobre fondo hueso se pierde el contorno del volcán.</small>
                </div>
                <div className="campo"><label>Logo (URL)</label><input name="logo_url" defaultValue={d.logo_url ?? ''} disabled={!esAdmin} /></div>
                <div className="campo"><label>Video de portada (URL)</label><input name="video_portada_url" defaultValue={d.video_portada_url ?? ''} disabled={!esAdmin} /></div>
                <div className="campo"><label>Imagen de portada (URL)</label><input name="imagen_portada_url" defaultValue={d.imagen_portada_url ?? ''} disabled={!esAdmin} /></div>
                <div className="campo"><label>Pie: crédito</label><input name="pie_credito_texto" defaultValue={d.pie_credito_texto ?? ''} placeholder="Desarrollado por LIDERAX10.COM" disabled={!esAdmin} /><span className="gris" style={{ fontSize: 11.5 }}>Vacío: no se muestra nada en el pie.</span></div>
                <div className="campo"><label>Pie: enlace del crédito</label><input type="url" name="pie_credito_url" defaultValue={d.pie_credito_url ?? ''} placeholder="https://liderax10.com" disabled={!esAdmin} /><span className="gris" style={{ fontSize: 11.5 }}>Solo http o https. Vacío: el crédito se ve sin enlace.</span></div>
              </div>
              {esAdmin && <div className="pie-formulario"><BotonAccion>Guardar destino</BotonAccion></div>}
            </div>
          </div>
          <div>
            <div className="tarjeta">
              <h2>Variables de entorno <small>solo se muestra si están puestas</small></h2>
              <table className="tabla"><tbody>{VARIABLES.map((v) => (
                <tr key={v.nombre}><td><code style={{ fontSize: 12 }}>{v.nombre}</code><div className="gris">{v.para}</div></td><td>{presente(v.nombre) ? <Etiqueta color="#66BB2E">puesta</Etiqueta> : <Etiqueta color="#B42318">falta</Etiqueta>}</td></tr>
              ))}</tbody></table>
              <p className="gris" style={{ color: '#8B8B87', fontSize: 12.5 }}>
                Solo <code style={{ fontSize: 11.5 }}>SUPABASE_SECRET_KEY</code> tiene que vivir en Vercel:
                es la que abre la base, así que no puede guardarse dentro de lo que ella misma abre.
                Las demás van en Llaves, acá al lado.
              </p>
            </div>

            <div className="tarjeta">
              <h2>Llaves <small>se ingresan, no se consultan</small></h2>
              <p className="gris" style={{ fontSize: 13, lineHeight: 1.6 }}>
                Resend, Anthropic, Google Places y la clave del cron. Quedan cifradas
                en la bóveda y el panel <strong>no las puede leer</strong> — ni vos.
                Cambiarlas no obliga a redesplegar.
              </p>
              <Link className="boton" href="/admin/ajustes/llaves" style={{ marginTop: 12 }}>
                Administrar llaves
              </Link>
            </div>
          </div>
        </div>
      </form>

      <form action={editarDestino}>
        <input type="hidden" name="grupo" value="idiomas" />
        <div className="tarjeta">
          <h2>Idiomas del sitio <small>apagar uno no borra nada</small></h2>
          <p className="gris" style={{ fontSize: 13, lineHeight: 1.6, marginTop: 0 }}>
            Un idioma encendido se sirve en <code>/{'{idioma}'}/…</code>, entra al mapa del
            sitio y se le declara a Google como versión hermana de las demás. Apagado,
            esas direcciones mandan al idioma principal y el idioma desaparece del
            hreflang. <strong>Las traducciones no se borran:</strong> prenderlo de nuevo
            lo devuelve tal cual estaba.
          </p>
          <Aviso tipo="info">
            Encender un idioma <strong>sin traducir</strong> es peor que no tenerlo: el
            visitante ve el texto en el idioma principal con otra dirección, y para Google
            eso es contenido duplicado. Mirá los números antes de prender.
          </Aviso>
          <div className="idiomas-rejilla">
            {(['es', 'en', 'pt', 'fr', 'de'] as const).map((cod) => {
              const a = (avance ?? []).find((x: { idioma: string }) => x.idioma.trim() === cod);
              const encendido = (d.idiomas ?? []).includes(cod);
              const principal = cod === d.idioma_principal;
              const fichas = Number(a?.fichas_traducidas ?? 0);
              const totales = Number(a?.fichas_totales ?? 0);
              const pct = totales ? Math.round((fichas / totales) * 100) : 0;
              return (
                <label key={cod} className={encendido ? 'idioma-fila prendido' : 'idioma-fila'}>
                  <input
                    type="checkbox"
                    name="idiomas"
                    value={cod}
                    defaultChecked={encendido}
                    disabled={!esAdmin || principal}
                  />
                  <span className="idioma-nombre">
                    {NOMBRE_PROPIO[cod]} <code>/{cod}</code>
                    {principal && <Etiqueta suave>principal</Etiqueta>}
                  </span>
                  <span className="idioma-avance">
                    {principal ? (
                      /* El principal no vive en la tabla de traducciones: ES el
                         original. Mostrar "0 de 65" ahí sería una mentira que
                         asusta. */
                      <>Es el original — todo el contenido nace en este idioma.</>
                    ) : fichas === 0 ? (
                      <strong className="idioma-cero">Sin traducir: 0 de {totales} fichas.</strong>
                    ) : (
                      <>
                        <strong>{fichas} de {totales} fichas</strong> ({pct}%) ·{' '}
                        {Number(a?.categorias_traducidas ?? 0)} de {Number(a?.categorias_totales ?? 0)} categorías
                        {Number(a?.guias ?? 0) > 0 && <> · {Number(a?.guias)} guías</>}
                      </>
                    )}
                  </span>
                </label>
              );
            })}
          </div>
          <p className="gris" style={{ fontSize: 12, lineHeight: 1.6 }}>
            El principal no se puede apagar: es el idioma al que van a dar las direcciones
            de los apagados, y el que usa Google cuando no sabe qué versión mostrar.
            Para cambiar cuál es el principal hay que traducir todo primero — pedilo y se
            hace, no es un botón.
          </p>
          <div className="acciones-fila" style={{ marginTop: 14 }}>
            <button type="submit" className="boton" disabled={!esAdmin}>Guardar idiomas</button>
          </div>
        </div>
      </form>

      <div className="tarjeta">
        {/* ───────────────── Textos del sitio ─────────────────
            Pegado al bloque de idiomas a propósito: lo primero que se pregunta
            al cambiar un texto es «¿y en los otros idiomas?», y la respuesta
            está acá mismo.

            Se guardan en `dst_traduccion` con `entidad='destino'` — la misma
            tabla del lema — así que agregar un texto configurable nuevo cuesta
            una línea en `lib/textos-del-sitio.ts` y NO una migración. */}
        <div className="tarjeta">
          <h2>Textos del sitio <small>vacío = el texto de siempre</small></h2>
          <p className="gris" style={{ fontSize: 13, lineHeight: 1.6, marginTop: 0 }}>
            Frases que salen en las fichas y que a veces hay que ajustar sin
            esperar un despliegue. <strong>Lo que dejés vacío usa el texto que
            el sitio ya trae</strong>, así que borrar un campo lo devuelve al
            original — no lo deja en blanco.
          </p>
          <form action={guardarTextosDelSitio} className="forma">
            <div className="campo ancho">
              <label htmlFor="cuantas-rec">Cuántas recomendadas salen al pie de una tour</label>
              <input id="cuantas-rec" name="cuantas_recomendadas" type="number" min={0} max={12}
                     defaultValue={d.cuantas_recomendadas ?? 4} disabled={!esAdmin} />
              <small>
                En <strong>0</strong> la sección no sale. Con pocas fichas publicadas,
                recomendar al azar termina recomendando lo mismo siempre.
              </small>
            </div>

            {TEXTOS_DEL_SITIO.map((txt) => (
              <div className="campo ancho" key={txt.clave}>
                <label>{txt.etiqueta}</label>
                <small style={{ marginBottom: 8, display: 'block' }}>{txt.donde}</small>
                {(d.idiomas ?? []).map((idi: string) => (
                  <div key={idi} className="texto-sitio-fila">
                    <span className="texto-sitio-idioma">{NOMBRE_PROPIO[idi as Idioma] ?? idi}</span>
                    <textarea
                      name={campoDeTexto(idi, txt.clave)}
                      rows={txt.filas}
                      disabled={!esAdmin}
                      defaultValue={(textosPuestos ?? []).find(
                        (x: { campo: string; idioma: string }) =>
                          x.campo === txt.clave && x.idioma === idi)?.texto ?? ''}
                      placeholder={t(txt.clave as 'tour_otras', idi as Idioma)}
                    />
                  </div>
                ))}
              </div>
            ))}

            {/* El botón NO se pinta si no sos admin, en vez de pintarse gris:
                es el patrón del resto de esta pantalla, y un botón apagado
                invita a apretarlo igual para ver qué pasa. */}
            {esAdmin && <div className="campo ancho"><BotonAccion>Guardar los textos</BotonAccion></div>}
          </form>
        </div>

        {/* LAS PÁGINAS DE ETIQUETA. Formulario aparte con su propio `grupo`,
            por lo mismo que las reservas: una casilla sin marcar NO viaja en el
            FormData, así que compartir formulario con otra cosa significa que
            guardar esa otra cosa apaga esto por ausencia. */}
        <h2>Páginas de etiqueta{' '}
          <small>{d.paginas_etiqueta_activas
            ? `${PAGINAS_DE_ETIQUETA.length} páginas encendidas`
            : 'apagadas, esas direcciones dan 404'}</small></h2>
        <p className="gris" style={{ fontSize: 13, lineHeight: 1.6, marginTop: 0 }}>
          Juntan los lugares de una sección que comparten una etiqueta:
          «Hoteles con vista al volcán» son los de <strong>Dónde dormir</strong> que
          tienen la etiqueta <strong>Vista al volcán</strong>. Existen para calzar
          con lo que alguien escribe en Google, que una categoría no hace.
        </p>
        <p className="gris" style={{ fontSize: 13, lineHeight: 1.6 }}>
          Apagadas, el sitio queda <strong>igual que hoy</strong>: estas direcciones
          dan 404, no sale ningún atajo en el directorio y no entran al mapa del
          sitio. Encendidas aparecen las tres en cada idioma, con su atajo en la
          página de la sección — sin un enlace que lleve a ellas, nadie las
          encuentra navegando y Google casi no les da valor.
        </p>
        <form action={editarDestino} className="campos">
          <input type="hidden" name="grupo" value="etiquetas" />
          <div className="campo ancho"><label>
            <input type="checkbox" name="paginas_etiqueta_activas" value="1"
                   defaultChecked={d.paginas_etiqueta_activas} disabled={!esAdmin} />
            {' '}<strong>Páginas de etiqueta encendidas</strong></label>
            <small>
              Cuáles son vive en el código (<code>lib/paginas-de-etiqueta.ts</code>) y
              no en esta pantalla, a propósito: cada una pide un nombre escrito a mano
              en cada idioma, y una etiqueta con tres lugares hace una página flaca que
              compite con las otras por la misma búsqueda. Hay 18 etiquetas que
              calificarían; estas son las que achican la lista de verdad.
            </small>
          </div>

          <div className="campo ancho">
            <table className="tabla">
              <thead><tr><th>Página</th><th>Sección</th><th>Etiqueta</th><th>Direcciones</th></tr></thead>
              <tbody>
                {PAGINAS_DE_ETIQUETA.map((pag) => (
                  <tr key={pag.etiqueta}>
                    <td className="fuerte">{pag.titulo.es}</td>
                    <td>{t(pag.seccion, 'es')}</td>
                    <td className="gris">{pag.etiqueta}</td>
                    <td style={{ fontSize: 12.5, lineHeight: 1.8 }}>
                      {((d.idiomas ?? []) as Idioma[]).filter((i) => pag.babosas[i]).map((i) => (
                        <div key={i}>
                          {/* Enlace SOLO si están encendidas. Un botón que se sabe
                              de antemano que va a dar 404 no se ofrece: se
                              muestra la dirección y se dice por qué no abre. */}
                          {d.paginas_etiqueta_activas
                            ? <a href={`https://${d.dominio}/${i}/${pag.babosas[i]}`}
                                 target="_blank" rel="noopener noreferrer">/{i}/{pag.babosas[i]}</a>
                            : <span className="gris">/{i}/{pag.babosas[i]}</span>}
                        </div>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!d.paginas_etiqueta_activas && (
              <small>Las direcciones no son enlaces porque todavía no existen.</small>
            )}
          </div>

          {/* El botón dice QUÉ guarda, como los otros nueve de esta pantalla:
              un «Guardar» pelado entre diez formularios no dice cuál. */}
          {esAdmin && <div className="campo ancho"><BotonAccion>Guardar las páginas de etiqueta</BotonAccion></div>}
        </form>

        <h2>Motor de reservas <small>apagado, el sitio es un directorio</small></h2>
        <p className="gris" style={{ fontSize: 13, lineHeight: 1.6, marginTop: 0 }}>
          Este es el <strong>interruptor maestro</strong>. Apagado, nadie ve nada:
          ni el widget en las fichas ni las rutas. Encendido, cada negocio decide
          aparte si vende por aquí, y cada contrato decide quién cobra.
        </p>
        <form action={editarDestino} className="campos">
          <input type="hidden" name="grupo" value="reservas" />
          <div className="campo ancho"><label>
            <input type="checkbox" name="reservas_activas" value="1"
                   defaultChecked={d.reservas_activas} disabled={!esAdmin} />
            {' '}<strong>Motor de reservas encendido</strong></label>
            <small>Los negocios que no tengan «vende por aquí» siguen siendo fichas normales.</small>
          <div className="campos" style={{ marginTop: 14 }}>
            <div className="campo"><label>Descuento de lanzamiento %</label>
              <input type="number" step="0.5" min="0" max="50" name="descuento_lanzamiento_pct"
                     defaultValue={d.descuento_lanzamiento_pct ?? ''} disabled={!esAdmin} placeholder="vacío = apagado" />
            </div>
            <div className="campo"><label>Hasta</label>
              <input type="date" name="descuento_lanzamiento_hasta"
                     defaultValue={d.descuento_lanzamiento_hasta ?? ''} disabled={!esAdmin} />
              <small>
                Vacío = sin fecha de corte, y entonces <strong>no sale cuenta
                regresiva</strong> en la tarjeta. Con fecha dice «Quedan 14 días», y en
                las últimas 48 horas pasa a horas. No se inventa una urgencia que no
                esté acá: eso se descubre volviendo al día siguiente.
              </small>
            </div>
            <div className="campo ancho">
              <small>
                Automático, sin código: el precio sale tachado en la ficha y el total ya viene con el
                descuento. <strong>Sale de tu comisión, no del neto del operador</strong> — él cobra lo
                que firmó, y por eso se puede encender sin hablar con nadie.
              </small>
            </div>
          </div></div>

          {/* ---- El tipo de cambio ----
              Lo necesitan las tarifas de NACIONALES Y RESIDENTES, que los
              operadores cobran en colones. Sin esto cargado, esas tarifas no
              se muestran: un precio adivinado en una página pública es una
              promesa que después no se puede cumplir. */}
          <div className="campo ancho">
            <h3 style={{ fontSize: 15, marginTop: 24, marginBottom: 2 }}>
              Tipo de cambio <small className="gris">para las tarifas de nacionales y residentes</small>
            </h3>
          </div>
          <div className="campos" style={{ marginTop: 4 }}>
            <div className="campo"><label htmlFor="tc-crc">Colones por dólar</label>
              <input id="tc-crc" type="number" step="0.01" min="1" name="tipo_cambio_crc"
                     defaultValue={d.tipo_cambio_crc ?? ''} disabled={!esAdmin}
                     placeholder="vacío = no se venden tarifas nacionales" />
              <small>
                Cuántos colones vale un dólar. El tipo de <strong>compra</strong> del
                BCCR, que es el que pide el tarifario — por ejemplo <code>512.35</code>.
                Se busca en <a href="https://sdd.bccr.fi.cr/es/IndicadoresEconomicos/Inicio/Contenedor/6"
                   target="_blank" rel="noreferrer">sdd.bccr.fi.cr ↗</a>.
              </small>
              <small className={viejoElCambio ? 'aviso-malo' : undefined}>
                {d.tipo_cambio_en
                  ? <>Última actualización: <strong>{new Date(d.tipo_cambio_en).toLocaleString('es-CR')}</strong>
                      {viejoElCambio && ' — está viejo. Mientras tanto se sigue usando ese número.'}</>
                  : <><strong>Vacío.</strong> Mientras esté así, las tarifas de nacionales y
                      residentes NO se muestran en el sitio y nadie puede reservarlas.</>}
              </small>
            </div>
            <div className="campo"><label htmlFor="tc-piso">Piso del contrato</label>
              <input id="tc-piso" type="number" step="0.01" min="1" name="tipo_cambio_piso"
                     defaultValue={d.tipo_cambio_piso ?? 550} disabled={!esAdmin} />
              <small>
                El mínimo que pide el contrato: si el colón se fortalece y el BCCR baja
                de este número, se convierte igual a este tipo. Sale del tarifario del
                operador — el de Paradise 2026 lo fija en <strong>550</strong>. Si un
                contrato no dice nada de esto, se deja en 550 y no estorba.
              </small>
            </div>
            <div className="campo ancho">
              <small>
                Lo trae el cron de <code>/api/cron/tipo-cambio</code> con el indicador
                317 del BCCR. Necesita <strong>BCCR_CORREO</strong> y{' '}
                <strong>BCCR_TOKEN</strong> en{' '}
                <Link href="/admin/ajustes/llaves">Llaves</Link> — la suscripción es
                gratis y se pide en bccr.fi.cr. Si el BCCR no contesta, se deja el
                último bueno: un tipo de cambio de ayer es correcto, uno inventado no.
              </small>
            </div>
            {/* ---- La leyenda del descuento ----
                Lo que se escribe acá es una AFIRMACIÓN que lee quien está por
                pagar. Las sugerencias son las que se pueden probar; la que la
                gente escribe sola suele ser «mejor precio garantizado», que es
                una promesa vinculante y no una frase de marketing. */}
            <div className="campo ancho">
              <label htmlFor="ley">Leyenda junto al descuento <small className="gris">opcional</small></label>
              <input id="ley" name="leyenda_precio" maxLength={70}
                     defaultValue={d.leyenda_precio ?? ''} disabled={!esAdmin}
                     list="leyendas-sugeridas"
                     placeholder="vacío = no se muestra nada" />
              <datalist id="leyendas-sugeridas">
                <option value="Sin cargos por reservar" />
                <option value="Precio oficial del operador" />
                <option value="Reservás sin pagar nada hoy" />
              </datalist>
              <small>
                Sale debajo del descuento, en la tarjeta de reserva. <strong>Es una
                afirmación que lee alguien que está por pagar</strong>, así que solo va lo
                que se pueda probar. Las tres sugeridas se sostienen:
                <em>sin cargos por reservar</em> (no se le cobra comisión al viajero),
                <em>precio oficial del operador</em> (sale de su tarifario), y
                <em>reservás sin pagar nada hoy</em> (cierto mientras la pasarela esté
                apagada — <strong>acordate de quitarla el día que se encienda el cobro</strong>).
              </small>
              <small className="aviso-malo">
                Cuidado con «mejor precio garantizado»: no es marketing, es una promesa
                que obliga a igualar el precio de quien sea. Para sostenerla hay que poder
                saber que sos el más barato y tener cómo atender el reclamo.
              </small>
            </div>

            <div className="campo ancho">
              <small>
                <strong>Nacional quiere decir nacional o residente en Costa Rica</strong>, no «tico»:
                un extranjero con DIMEX paga tarifa nacional y un tico que vive afuera no. Se le pide
                la cédula al reservar y el negocio la verifica en la entrada.
              </small>
            </div>
          </div>

          <div className="campo ancho"><label>
            <input type="checkbox" name="pasarela_lista" value="1"
                   defaultChecked={d.pasarela_lista} disabled={!esAdmin} />
            {' '}Pasarela de pago probada</label>
            <small>
              <strong>Mientras esto esté apagado no se le cobra a nadie</strong>, diga lo
              que diga el contrato: el botón pide la reserva en vez de cobrarla.
              Encenderlo solo cuando haya cuenta de pasarela configurada y probada
              de punta a punta.
            </small></div>
          {esAdmin && <BotonAccion>Guardar las reservas</BotonAccion>}
        </form>
      </div>

      {/* ---- Cupones ----
          Lo que el descuento de lanzamiento NO es: un código. Esto sí.
          Sirve para campañas, influencers y para recuperar a quien se fue sin
          reservar. Se suma al de lanzamiento, nunca lo reemplaza.

          Va en TARJETA APARTE y no dentro del formulario de reservas: cada
          cupón lleva su propio <form>, y un <form> dentro de otro es HTML
          inválido — el navegador se come el de adentro y el botón termina
          guardando el formulario de afuera.

          Apagar en vez de borrar: `dst_reserva.cupon_id` apunta acá, y borrar
          un cupón usado dejaría reservas sin saber con qué código se vendieron. */}
      <div className="tarjeta">
        <h2>Cupones <small>con codigo, se suman al de lanzamiento</small></h2>

        {!cupones?.length ? (
          <Vacio texto="Sin cupones. El de lanzamiento no necesita ninguno: es automático." />
        ) : (
          <table className="tabla">
            <thead><tr><th>Código</th><th>Descuento</th><th>Vigencia</th><th className="num">Usos</th><th>Estado</th><th>Al salir</th></tr></thead>
            <tbody>
              {/* Dos filas por cupón —la fila y, si es el de salida, su frase—
                  así que el map devuelve un Fragment con la llave. */}
              {cupones.map((c) => (
                <Fragment key={c.id}>
                <tr>
                  <td className="fuerte">{c.codigo}{c.descripcion && <div className="gris" style={{ fontSize: 12 }}>{c.descripcion}</div>}</td>
                  <td>{c.tipo_descuento === 'porcentaje' ? `${c.valor}%` : `$${c.valor}`}{c.minimo_usd ? <span className="gris"> · desde ${c.minimo_usd}</span> : null}</td>
                  <td className="gris">{c.vale_desde ?? '—'} a {c.vale_hasta ?? 'sin corte'}</td>
                  <td className="num">{c.usos_hechos}{c.usos_maximos ? ` / ${c.usos_maximos}` : ''}</td>
                  <td>
                    <form action={prenderCupon}>
                      <input type="hidden" name="cupon_id" value={c.id} />
                      <input type="hidden" name="prender" value={c.esta_activo ? '0' : '1'} />
                      <Etiqueta color={c.esta_activo ? '#66BB2E' : '#9CA3AF'}>{c.esta_activo ? 'activo' : 'apagado'}</Etiqueta>
                      {esAdmin && <BotonAccion clase={c.esta_activo ? 'boton peligro chico' : 'boton chico'}>{c.esta_activo ? 'Apagar' : 'Prender'}</BotonAccion>}
                    </form>
                  </td>
                  {/* ---- El que se ofrece al salir ----
                      Uno solo por destino: la base lo exige y dos ventanas
                      peleando por la misma salida hace que cierren las dos.
                      Marcar otro apaga el anterior solo. */}
                  <td>
                    <form action={cuponDeSalida}>
                      <input type="hidden" name="cupon_id" value={c.id} />
                      <input type="hidden" name="prender" value={c.mostrar_al_salir ? '0' : '1'} />
                      {c.mostrar_al_salir
                        ? <Etiqueta color="#FF6A00">se ofrece</Etiqueta>
                        : <span className="gris" style={{ fontSize: 12 }}>no</span>}
                      {esAdmin && c.esta_activo && (
                        <BotonAccion clase="boton tenue chico">
                          {c.mostrar_al_salir ? 'Quitar' : 'Usar este'}
                        </BotonAccion>
                      )}
                    </form>
                  </td>
                </tr>
                {c.mostrar_al_salir && esAdmin && (
                  <tr>
                    <td colSpan={6} style={{ background: 'var(--sup-1)' }}>
                      <form action={guardarGanchoCupon} className="campos">
                        <input type="hidden" name="cupon_id" value={c.id} />
                        <div className="campo ancho">
                          <label htmlFor={`g-${c.id}`}>La frase de la ventana</label>
                          <input id={`g-${c.id}`} name="gancho" maxLength={90}
                                 defaultValue={c.gancho ?? ''}
                                 placeholder="Esperá — te dejamos un 8% extra" />
                          <small>
                            Lo que se lee en grande cuando alguien está por irse sin reservar.
                            Si lo dejás vacío se usa una frase genérica. <strong>No prometas
                            escasez que no tenga número</strong>: la ventana ya dice «quedan N»
                            sola, pero solo si el cupón tiene tope de usos.
                          </small>
                        </div>
                        <div className="campo"><BotonAccion clase="boton chico">Guardar la frase</BotonAccion></div>
                      </form>
                    </td>
                  </tr>
                )}
                </Fragment>
              ))}
            </tbody>
          </table>
        )}

        {esAdmin && (
          <form action={crearCupon} className="campos" style={{ marginTop: 14 }}>
            <div className="campo"><label htmlFor="cp-cod">Código</label>
              <input id="cp-cod" name="codigo" required maxLength={40} placeholder="LAFORTUNA10" style={{ textTransform: 'uppercase' }} /></div>
            <div className="campo"><label htmlFor="cp-tipo">Tipo</label>
              <select id="cp-tipo" name="tipo_descuento" defaultValue="porcentaje">
                <option value="porcentaje">Porcentaje</option>
                <option value="monto">Monto en USD</option>
              </select></div>
            <div className="campo"><label htmlFor="cp-val">Valor</label>
              <input id="cp-val" name="valor" type="number" step="0.5" min="0" required /></div>
            <div className="campo"><label htmlFor="cp-min">Mínimo de compra USD</label>
              <input id="cp-min" name="minimo_usd" type="number" step="1" min="0" /></div>
            <div className="campo"><label htmlFor="cp-d">Vale desde</label>
              <input id="cp-d" name="vale_desde" type="date" /></div>
            <div className="campo"><label htmlFor="cp-h">Vale hasta</label>
              <input id="cp-h" name="vale_hasta" type="date" /></div>
            <div className="campo"><label htmlFor="cp-u">Usos máximos</label>
              <input id="cp-u" name="usos_maximos" type="number" step="1" min="1" placeholder="sin límite" />
              <small>
                Cuántas veces se puede usar en total. <strong>Ponelo si el cupón va a salir
                en la ventana de «al salir»</strong>: solo con tope la ventana puede decir
                «quedan 50», que es lo único que hace creíble la escasez. Vacío = sin límite
                y la ventana no menciona cantidad.
              </small></div>
            <div className="campo ancho"><label htmlFor="cp-desc">Para qué es</label>
              <input id="cp-desc" name="descripcion" maxLength={120} placeholder="Campaña de Instagram de noviembre" /></div>
            <div className="campo"><BotonAccion clase="boton chico">Crear cupón</BotonAccion></div>
          </form>
        )}
      </div>

      <div className="tarjeta">
        <h2>Menú del sitio <small>qué va en la columna destacada</small></h2>
        <p className="gris" style={{ fontSize: 13, lineHeight: 1.6, marginTop: 0 }}>
          El menú de <strong>Qué hacer</strong> abre un panel con todas las
          categorías y, a la derecha, una tarjeta con foto. Ese espacio se ve en{' '}
          <strong>todas las páginas</strong> del sitio: es el lugar más visto que
          hay para empujar algo. Si lo que elegís se despublica, la columna
          desaparece sola — nunca queda un enlace roto en el menú.
        </p>

        <form action={editarDestino} className="campos">
          <input type="hidden" name="grupo" value="menu" />
          <div className="campo ancho">
            <label htmlFor="md">Qué destacar</label>
            <select id="md" name="menu_destacado" disabled={!esAdmin}
                    defaultValue={d.menu_destacado_tipo === 'ninguno' || !d.menu_destacado_babosa
                      ? 'ninguno'
                      : `${d.menu_destacado_tipo}:${d.menu_destacado_babosa}`}>
              <option value="ninguno">Nada — el panel va sin tarjeta</option>
              {!!experiencias?.length && (
                <optgroup label="Experiencias">
                  {experiencias.map((e) => (
                    <option key={e.babosa} value={`experiencia:${e.babosa}`}>{e.titulo}</option>
                  ))}
                </optgroup>
              )}
              {!!destacables?.length && (
                <optgroup label="Negocios">
                  {destacables.map((n) => (
                    <option key={n.babosa} value={`negocio:${n.babosa}`}>
                      {n.nombre}{n.es_destacado ? ' · destacado' : ''}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
            <small>
              Solo salen las experiencias publicadas y los negocios publicados.
              {d.menu_destacado_tipo !== 'ninguno' && d.menu_destacado_babosa
                ? ` Hoy sale: ${d.menu_destacado_tipo} «${d.menu_destacado_babosa}».`
                : ' Hoy el panel va sin tarjeta.'}
            </small>
          </div>
          {esAdmin && <BotonAccion>Guardar el menú</BotonAccion>}
        </form>
      </div>

      <div className="tarjeta">
        <h2>Oferta premium <small>video + historias + mes destacado</small></h2>
        <p className="gris" style={{ fontSize: 13, lineHeight: 1.6, marginTop: 0 }}>
          Se muestra en <code style={{ fontSize: 11.5 }}>/premium</code>, al pie de
          Sumá tu negocio y en el correo de bienvenida. Los cupos que quedan se
          <strong> cuentan</strong> (negocios que ya no son gratis): una escasez
          inventada se nota y cuesta más confianza de la que gana.
        </p>

        <form action={editarDestino} className="campos">
          <input type="hidden" name="grupo" value="premium" />
          <div className="campo"><label><input type="checkbox" name="premium_activo" value="1" defaultChecked={d.premium_activo} disabled={!esAdmin} /> Mostrar la oferta</label></div>
          <div className="campo"><label htmlFor="pt">Título</label><input id="pt" name="premium_titulo" defaultValue={d.premium_titulo ?? ''} disabled={!esAdmin} /></div>
          <div className="campo" style={{ gridColumn: '1 / -1' }}><label htmlFor="pg">Gancho</label><textarea id="pg" name="premium_gancho" rows={2} defaultValue={d.premium_gancho ?? ''} disabled={!esAdmin} /></div>
          <div className="campo"><label htmlFor="pp">Precio hoy (USD)</label><input id="pp" name="premium_precio_usd" type="number" min={0} step="1" defaultValue={d.premium_precio_usd ?? ''} disabled={!esAdmin} /></div>
          <div className="campo"><label htmlFor="pa">Precio normal (tachado)</label><input id="pa" name="premium_precio_antes" type="number" min={0} step="1" defaultValue={d.premium_precio_antes ?? ''} disabled={!esAdmin} /><small>Si es mayor que el de hoy, sale tachado al lado.</small></div>
          <div className="campo"><label htmlFor="pc">Cupos a ese precio</label><input id="pc" name="premium_cupos" type="number" min={0} max={999} defaultValue={d.premium_cupos ?? ''} disabled={!esAdmin} /><small>Al llenarse, el sitio deja de hablar de lanzamiento y muestra el precio normal.</small></div>
          <div className="campo"><label htmlFor="pe">Ficha de ejemplo</label><input id="pe" name="premium_ejemplo_babosa" defaultValue={d.premium_ejemplo_babosa ?? ''} placeholder="outback" disabled={!esAdmin} /><small>La babosa del negocio que ya tiene video. Se muestra en /premium.</small></div>
          <div className="campo" style={{ gridColumn: '1 / -1' }}><label htmlFor="pi">Qué incluye <small>uno por línea</small></label><textarea id="pi" name="premium_incluye" rows={5} defaultValue={(d.premium_incluye ?? []).join('\n')} disabled={!esAdmin} /></div>
          {esAdmin && <BotonAccion>Guardar la oferta</BotonAccion>}
        </form>
      </div>

      <div className="tarjeta desliza">
        <h2>Canales <small>por dónde habla este destino</small></h2>
        {!canales?.length ? <Vacio texto="Sin canales." /> : (
          <table className="tabla">
            <thead><tr><th>Tipo</th><th>Proveedor</th><th>Identificador</th><th>Nombre visible</th><th>Variable del secreto</th><th>Activo</th>{esAdmin && <th></th>}</tr></thead>
            <tbody>{canales.map((c) => (
              <tr key={c.id}>
                <td colSpan={esAdmin ? 7 : 6} style={{ padding: 0 }}>
                  <form action={guardarCanal} style={{ display: 'grid', gridTemplateColumns: '.7fr .7fr 1.3fr 1fr 1.2fr .6fr auto auto', gap: 8, alignItems: 'center', padding: 10 }}>
                    <input type="hidden" name="id" value={c.id} />
                    <input type="hidden" name="tipo" value={c.tipo} /><input type="hidden" name="proveedor" value={c.proveedor} />
                    <strong>{c.tipo}</strong><span>{c.proveedor}</span>
                    <input name="identificador" defaultValue={c.identificador ?? ''} placeholder={c.tipo === 'whatsapp' ? 'phone_number_id de Meta' : c.tipo === 'email' ? 'hola@dominio.com' : '—'} disabled={!esAdmin} style={{ border: '1px solid #E6E6E2', borderRadius: 6, padding: '6px 8px', fontFamily: 'inherit' }} />
                    <input name="nombre_visible" defaultValue={c.nombre_visible ?? ''} disabled={!esAdmin} style={{ border: '1px solid #E6E6E2', borderRadius: 6, padding: '6px 8px', fontFamily: 'inherit' }} />
                    <input name="variable_secreto" defaultValue={c.variable_secreto ?? ''} placeholder={c.tipo === 'whatsapp' ? 'WHATSAPP_TOKEN' : c.tipo === 'email' ? 'RESEND_API_KEY' : ''} disabled={!esAdmin} style={{ border: '1px solid #E6E6E2', borderRadius: 6, padding: '6px 8px', fontFamily: 'ui-monospace, monospace', fontSize: 12 }} />
                    <label><input type="checkbox" name="esta_activo" value="1" defaultChecked={c.esta_activo} disabled={!esAdmin} /> sí</label>
                    {esAdmin ? <BotonAccion clase="boton secundario chico">Guardar</BotonAccion> : <span />}
                    {esAdmin && c.tipo !== 'web' ? <button type="submit" formAction={eliminarCanal} className="boton peligro chico">×</button> : <span />}
                  </form>
                </td>
              </tr>
            ))}</tbody>
          </table>
        )}
        {esAdmin && (
          <details style={{ marginTop: 12 }}>
            <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>Agregar canal</summary>
            <form action={guardarCanal} className="campos" style={{ marginTop: 10 }}>
              <div className="campo"><label>Tipo</label><select name="tipo" defaultValue="whatsapp"><option value="whatsapp">WhatsApp</option><option value="email">Correo</option></select></div>
              <div className="campo"><label>Proveedor</label><select name="proveedor" defaultValue="meta"><option value="meta">Meta (WhatsApp Cloud API)</option><option value="resend">Resend (correo por API)</option><option value="smtp">SMTP (Brevo, Mailjet, SendGrid, SES, Gmail…)</option><option value="manual">Manual (el equipo manda a mano)</option></select></div>
              <div className="campo"><label>Identificador</label><input name="identificador" placeholder="phone_number_id o remitente" /></div>
              <div className="campo"><label>Nombre visible</label><input name="nombre_visible" defaultValue={d.marca_nombre} /></div>
              <div className="campo"><label>Variable del secreto</label><input name="variable_secreto" placeholder="WHATSAPP_TOKEN" /></div>
              <div className="campo"><label><input type="checkbox" name="esta_activo" value="1" defaultChecked /> Activo</label></div>
              <div className="campo ancho"><BotonAccion clase="boton chico">Agregar</BotonAccion></div>
            </form>
          </details>
        )}
        <p className="gris" style={{ color: '#8B8B87', fontSize: 12.5, marginTop: 10 }}>
          Webhook de WhatsApp para Meta: <code>https://{d.dominio}/api/webhooks/whatsapp</code> con el token de WHATSAPP_VERIFY_TOKEN.
        </p>
        <p className="gris" style={{ color: '#8B8B87', fontSize: 12.5 }}>
          Para el correo hay dos caminos. <strong>Resend</strong> es una sola clave, pero no deja escribirle a nadie
          hasta verificar un dominio propio. <strong>SMTP</strong> sirve con cualquier proveedor y con el correo que ya
          tengas: poné el servidor en SMTP_HOST, SMTP_PUERTO, SMTP_USUARIO y SMTP_CLAVE, y en el canal el remitente.
          Cambiar de proveedor después es cambiar esas variables, no el código.
        </p>
      </div>

      {esAdmin && (
        <div className="tarjeta">
          <h2>Lanzar otro destino <small>una fila, no un despliegue</small></h2>
          <p style={{ margin: '0 0 12px' }}>Crea el destino con sus categorías del catálogo global, sus cinco agentes, sus plantillas y sus automatizaciones. Después apuntás el dominio a Vercel y cargás contenido.</p>
          <LanzarDestino />
        </div>
      )}
    </>
  );
}
