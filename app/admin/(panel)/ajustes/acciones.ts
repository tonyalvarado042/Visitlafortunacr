'use server';

import { revalidatePath } from 'next/cache';
import { anotarFallo } from '@/lib/admin/aviso';
import { modoItinerario } from '@/lib/itinerario-modo';
import { contextoPanel } from '@/lib/admin/contexto';
import { TEXTOS_DEL_SITIO, campoDeTexto } from '@/lib/textos-del-sitio';

export type Estado = { ok?: string | null; error?: string | null };

const esUuid = (v: unknown) => /^[0-9a-f-]{36}$/i.test(String(v ?? ''));
const texto = (d: FormData, k: string) => String(d.get(k) ?? '').trim();
const numero = (d: FormData, k: string) => { const v = texto(d, k); return v === '' ? null : Number(v); };
const color = (d: FormData, k: string) => (/^#[0-9a-f]{6}$/i.test(texto(d, k)) ? texto(d, k).toUpperCase() : undefined);

/**
 * El ID de un pixel: solo digitos.
 *
 * Acepta el numero pelado —lo normal— y tambien el <script> entero pegado de
 * Meta, de donde saca el numero del `fbq('init', '…')`. Lo que no se reconozca
 * se guarda vacio en vez de pasar tal cual: ese valor se inyecta en el
 * `fbq('init')` de TODAS las paginas publicas, y basta una comilla para
 * romperle el javascript al sitio completo. La base tiene el mismo check, asi
 * que aqui es cinturon y tirantes.
 *
 * Que entro de verdad se ve en el campo al recargar: ahi esta lo guardado, no
 * lo escrito.
 */
const pixel = (d: FormData, k: string) => {
  const bruto = texto(d, k);
  if (!bruto) return null;
  if (/^[0-9]{10,20}$/.test(bruto)) return bruto;
  const init = bruto.match(/init['"\s,]+([0-9]{10,20})/);
  return init ? init[1] : null;
};

/**
 * Guarda una parte de la fila del destino.
 *
 * Ajustes tiene TRES formularios que llaman a esta misma accion, y una casilla
 * sin marcar NO viaja en el FormData: es indistinguible de un campo que ese
 * formulario no tiene. Sin el grupo, guardar la oferta premium APAGABA el sitio
 * — esta_activo pasaba a false por ausencia — y guardar el destino borraba el
 * precio del premium. Cada formulario declara lo que le toca, y solo eso se
 * escribe: el que no manda un campo no lo pisa.
 */
export async function editarDestino(datos: FormData) {
  const { db, destino, usuario } = await contextoPanel('ajustes');
  if (usuario.rol !== 'admin') return;

  const grupo = texto(datos, 'grupo');
  let campos: Record<string, unknown>;

  if (grupo === 'premium') {
    /* La oferta premium. El precio cambia seguido y es suyo: se edita aca y
       no en el codigo, para no desplegar por bajar $100. */
    campos = {
      premium_activo: texto(datos, 'premium_activo') === '1',
      premium_titulo: texto(datos, 'premium_titulo') || null,
      premium_gancho: texto(datos, 'premium_gancho') || null,
      premium_precio_usd: numero(datos, 'premium_precio_usd'),
      premium_precio_antes: numero(datos, 'premium_precio_antes'),
      premium_cupos: numero(datos, 'premium_cupos'),
      premium_ejemplo_babosa: texto(datos, 'premium_ejemplo_babosa') || null,
      premium_incluye: texto(datos, 'premium_incluye')
        .split('\n').map((l) => l.trim()).filter(Boolean),
    };
  } else if (grupo === 'menu') {
    /* El destacado del mega menu viaja como "tipo:babosa" en UN solo campo.
       Dos selectores separados se pueden desincronizar — tipo 'negocio' con la
       babosa de una experiencia — y eso no da error: deja el menu sin tarjeta
       y nadie entiende por que. Asi no hay combinacion imposible que guardar. */
    const [tipo, ...resto] = texto(datos, 'menu_destacado').split(':');
    const babosa = resto.join(':').toLowerCase().replace(/[^a-z0-9-]/g, '');
    const vale = ['experiencia', 'negocio'].includes(tipo) && babosa !== '';
    campos = {
      menu_destacado_tipo: vale ? tipo : 'ninguno',
      menu_destacado_babosa: vale ? babosa : null,
    };
  } else if (grupo === 'etiquetas') {
    /* El interruptor de las páginas de etiqueta, SOLO. Su propio grupo por lo
       mismo que las reservas: una casilla sin marcar no viaja en el FormData,
       así que si viajara con otro formulario, guardar ese otro formulario la
       apagaría por ausencia. Ver lib/paginas-de-etiqueta.ts. */
    campos = {
      paginas_etiqueta_activas: texto(datos, 'paginas_etiqueta_activas') === '1',
    };
  } else if (grupo === 'reservas') {
    /* El interruptor maestro del motor de reservas, y el candado de la
       pasarela. Van en su propio grupo porque encender uno no puede
       encender el otro por accidente: el primero muestra el modulo, el
       segundo habilita cobrarle a una persona. */
    campos = {
      reservas_activas: texto(datos, 'reservas_activas') === '1',
      descuento_lanzamiento_pct: numero(datos, 'descuento_lanzamiento_pct'),
      descuento_lanzamiento_hasta: texto(datos, 'descuento_lanzamiento_hasta') || null,
      pasarela_lista: texto(datos, 'pasarela_lista') === '1',
      /* El tipo de cambio de las tarifas en colones. Si se deja vacío, las
         tarifas nacionales NO se muestran: sin tipo de cambio no se inventa un
         precio. Se guarda la fecha para saber qué tan viejo está. */
      tipo_cambio_crc: numero(datos, 'tipo_cambio_crc'),
      tipo_cambio_piso: numero(datos, 'tipo_cambio_piso') ?? 550,
      tipo_cambio_en: numero(datos, 'tipo_cambio_crc') != null ? new Date().toISOString() : null,
      /* La frase que acompaña al descuento. Se guarda tal cual la escriben:
         qué se puede afirmar depende del convenio de cada negocio, y eso el
         código no lo sabe. Lo que sí hace el panel es advertir. */
      leyenda_precio: texto(datos, 'leyenda_precio') || null,
    };
  } else if (grupo === 'destino') {
    const whatsapp = texto(datos, 'whatsapp').replace(/[\s\-().]/g, '');
    campos = {
      nombre: texto(datos, 'nombre') || undefined,
      nombre_largo: texto(datos, 'nombre_largo') || null,
      region: texto(datos, 'region') || null,
      lema: texto(datos, 'lema') || null,
      marca_nombre: texto(datos, 'marca_nombre') || undefined,
      marca_sigla: texto(datos, 'marca_sigla') || null,
      whatsapp: whatsapp ? (whatsapp.startsWith('+') ? whatsapp : `+${whatsapp}`) : null,
      email_contacto: texto(datos, 'email_contacto').toLowerCase() || null,
      /* El From. La base tiene un check de formato: lo que no parezca correo
         se guarda vacio y los correos vuelven a salir del canal, que es el
         comportamiento de siempre. Fallar hacia lo que ya funcionaba. */
      email_noreply: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(texto(datos, 'email_noreply').toLowerCase())
        ? texto(datos, 'email_noreply').toLowerCase()
        : null,
      /* El buzon interno. Mismo trato: lo que no parezca correo se guarda
         vacio y los avisos vuelven a caer en `email_contacto`. */
      email_avisos: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(texto(datos, 'email_avisos').toLowerCase())
        ? texto(datos, 'email_avisos').toLowerCase()
        : null,
      comision_por_defecto: numero(datos, 'comision_por_defecto'),
      color_tinta: color(datos, 'color_tinta'),
      color_acento: color(datos, 'color_acento'),
      color_naturaleza: color(datos, 'color_naturaleza'),
      color_gris: color(datos, 'color_gris'),
      logo_url: texto(datos, 'logo_url') || null,
      video_portada_url: texto(datos, 'video_portada_url') || null,
      imagen_portada_url: texto(datos, 'imagen_portada_url') || null,
      pie_credito_texto: texto(datos, 'pie_credito_texto') || null,
      /* Solo http y https. Este enlace lo ve TODO el publico en cada pagina, asi
         que un javascript: aqui seria un agujero abierto de par en par. Lo que no
         pase el filtro se guarda vacio y el pie muestra el texto sin enlace. */
      pie_credito_url: /^https?:\/\/\S+$/i.test(texto(datos, 'pie_credito_url'))
        ? texto(datos, 'pie_credito_url')
        : null,
      chat_activo: texto(datos, 'chat_activo') === '1',
      /* El modo del itinerario. Pasa por `modoItinerario()` y no se guarda
         crudo: la base tiene un CHECK con exactamente dos valores, y lo que no
         calce rebota sin explicación. Ante la duda cae en `automatico`, que es
         como venía funcionando el sitio. Ver lib/itinerario-modo.ts. */
      itinerario_modo: modoItinerario(texto(datos, 'itinerario_modo')),
      pixel_meta: pixel(datos, 'pixel_meta'),
      /* El tema pinta TODO el sitio publico. Lo que no sea uno de los dos se
         cae a claro en vez de guardarse: la base tiene un check y rebotaria
         sin explicacion. */
      tema: texto(datos, 'tema') === 'oscuro' ? 'oscuro' : 'claro',
      barra_oscura: texto(datos, 'barra_oscura') === '1',
      contacto_bloqueado: texto(datos, 'contacto_bloqueado') === '1',
      combina_automatico: texto(datos, 'combina_automatico') === '1',
      esta_activo: texto(datos, 'esta_activo') === '1',
    };
  } else if (grupo === 'idiomas') {
    /* Que idiomas sirve el sitio.
     *
     * APAGAR UN IDIOMA NO BORRA NADA. Las traducciones, las rutas de
     * `dst_ruta` y las guias quedan donde estan; lo unico que cambia es que
     * `/<idioma>/…` deja de servirse y el idioma sale del hreflang y del mapa
     * del sitio. Prenderlo de nuevo lo devuelve tal cual estaba. Por eso es un
     * ajuste y no una operacion peligrosa.
     *
     * ⚠️ El PRINCIPAL se agrega siempre, aunque no venga marcado. La base
     * tiene un CHECK (`idioma_principal = ANY(idiomas)`) y sin esto el guardado
     * reventaria con un error de Postgres que el panel no sabe explicar. En la
     * pantalla la casilla del principal va desactivada, asi que normalmente ni
     * llega — pero un formulario se puede mandar a mano.
     *
     * El orden importa: el selector de idiomas del sitio los pinta en el orden
     * del arreglo. Se guarda en un orden fijo y no en el que vengan las
     * casillas, que depende del navegador. */
    const ORDEN = ['es', 'en', 'pt', 'fr', 'de'];
    const pedidos = datos.getAll('idiomas').map(String).filter((i) => ORDEN.includes(i));
    const idiomas = ORDEN.filter(
      (i) => i === destino.idioma_principal || pedidos.includes(i),
    );
    campos = { idiomas };
  } else {
    /* Un formulario sin grupo no se guarda a medias: se cae a la vista. */
    console.error('editarDestino: formulario sin grupo');
    return;
  }

  const { error } = await db.from('dst_destino').update(campos).eq('id', destino.id);
  if (error) await anotarFallo('editarDestino', error.message);
  revalidatePath('/admin', 'layout');
  /* El sitio publico tambien: los colores, el tema y sobre todo los IDIOMAS
     cambian lo que se sirve al visitante. Sin esto, apagar un idioma se
     guardaba bien y el sitio seguia sirviendolo hasta que caducara el cache,
     que es exactamente el tipo de cosa que hace dudar de si el boton funciono. */
  revalidatePath('/[idioma]', 'layout');
}

export async function guardarCanal(datos: FormData) {
  const { db, destino, usuario } = await contextoPanel('ajustes');
  if (usuario.rol !== 'admin') return;
  const id = texto(datos, 'id');
  const tipo = texto(datos, 'tipo');
  const proveedor = texto(datos, 'proveedor');
  if (!['whatsapp', 'email', 'web'].includes(tipo) || !['meta', 'resend', 'smtp', 'web', 'manual'].includes(proveedor)) return;
  const fila = {
    destino_id: destino.id, tipo, proveedor,
    identificador: texto(datos, 'identificador') || null,
    nombre_visible: texto(datos, 'nombre_visible') || null,
    variable_secreto: texto(datos, 'variable_secreto').replace(/[^A-Z0-9_]/g, '') || null,
    esta_activo: texto(datos, 'esta_activo') === '1',
  };
  const { error } = esUuid(id)
    ? await db.from('dst_canal').update(fila).eq('id', id).eq('destino_id', destino.id)
    : await db.from('dst_canal').upsert(fila, { onConflict: 'destino_id,tipo,proveedor' });
  if (error) await anotarFallo('guardarCanal', error.message);
  revalidatePath('/admin/ajustes');
}

export async function eliminarCanal(datos: FormData) {
  const { db, destino, usuario } = await contextoPanel('ajustes');
  if (usuario.rol !== 'admin') return;
  const id = texto(datos, 'id');
  if (!esUuid(id)) return;
  await db.from('dst_canal').delete().eq('id', id).eq('destino_id', destino.id);
  revalidatePath('/admin/ajustes');
}

/** El "un clic": crea un destino nuevo con sus categorías, agentes, plantillas y automatizaciones. */
export async function lanzarDestino(_previo: Estado, datos: FormData): Promise<Estado> {
  const { db, usuario } = await contextoPanel('ajustes');
  if (usuario.rol !== 'admin') return { error: 'Solo un administrador puede lanzar destinos.' };
  const babosa = texto(datos, 'babosa').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const nombre = texto(datos, 'nombre');
  const dominio = texto(datos, 'dominio').toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  if (!babosa || !nombre || !dominio.includes('.')) return { error: 'Babosa, nombre y dominio son obligatorios.' };
  const idiomas = datos.getAll('idiomas').map(String).filter((i) => ['es', 'en', 'pt', 'fr', 'de'].includes(i));
  const { data, error } = await db.rpc('lanzar_destino', {
    p_babosa: babosa,
    p_nombre: nombre,
    p_dominio: dominio,
    p_pais_iso: (texto(datos, 'pais_iso') || 'CR').toUpperCase().slice(0, 2),
    p_pais_nombre: texto(datos, 'pais_nombre') || 'Costa Rica',
    p_zona_horaria: texto(datos, 'zona_horaria') || 'America/Costa_Rica',
    p_marca_nombre: texto(datos, 'marca_nombre') || `Visit ${nombre}`,
    p_marca_sigla: texto(datos, 'marca_sigla') || null,
    p_moneda_iso: (texto(datos, 'moneda_iso') || 'CRC').toUpperCase().slice(0, 3),
    p_nombre_largo: texto(datos, 'nombre_largo') || null,
    p_region: texto(datos, 'region') || null,
    p_lema_es: texto(datos, 'lema_es') || null,
    p_lema_en: texto(datos, 'lema_en') || null,
    p_idiomas: idiomas.length ? idiomas : ['es', 'en'],
  });
  if (error) return { error: error.message };
  revalidatePath('/admin', 'layout');
  return { ok: `Destino creado (${String(data).slice(0, 8)}…). Nace apagado: cargá contenido, elegilo arriba a la izquierda y encendelo desde Ajustes.` };
}

/* ---------------------------------------------------------------------------
 * Cupones.
 *
 * El código se guarda en MAYÚSCULAS y se compara en mayúsculas: quien lo
 * escribe en el teléfono lo va a escribir como le salga, y un cupón que no
 * funciona por una minúscula es una venta perdida y un correo de reclamo.
 * ------------------------------------------------------------------------ */

export async function crearCupon(datos: FormData) {
  const { db, destino, usuario } = await contextoPanel('ajustes');
  if (usuario.rol !== 'admin') return;

  const codigo = texto(datos, 'codigo').toUpperCase().replace(/\s+/g, '');
  const valor = numero(datos, 'valor');
  const tipo = texto(datos, 'tipo_descuento') === 'monto' ? 'monto' : 'porcentaje';
  if (codigo.length < 3 || valor === null || valor <= 0) return;
  if (tipo === 'porcentaje' && valor > 100) return;

  const { error } = await db.from('dst_cupon').insert({
    destino_id: destino.id,
    codigo,
    descripcion: texto(datos, 'descripcion') || null,
    tipo_descuento: tipo,
    valor,
    minimo_usd: numero(datos, 'minimo_usd'),
    vale_desde: texto(datos, 'vale_desde') || null,
    vale_hasta: texto(datos, 'vale_hasta') || null,
    usos_maximos: numero(datos, 'usos_maximos'),
  });
  // 23505 es la unique del código: ya existe, y eso no es un error que contar.
  if (error && error.code !== '23505') console.error('crearCupon:', error.message);
  revalidatePath('/admin/ajustes');
}

/*
 * Prender o apagar. NO se borra: un cupón usado está enganchado a reservas por
 * `dst_reserva.cupon_id`, y borrarlo dejaría esas reservas sin saber por qué
 * cobraron de menos.
 */
export async function prenderCupon(datos: FormData) {
  const { db, destino, usuario } = await contextoPanel('ajustes');
  if (usuario.rol !== 'admin') return;
  const id = texto(datos, 'cupon_id');
  const prender = texto(datos, 'prender') === '1';
  if (!esUuid(id)) return;

  const { error } = await db.from('dst_cupon')
    .update({ esta_activo: prender }).eq('id', id).eq('destino_id', destino.id);
  if (error) await anotarFallo('prenderCupon', error.message);
  revalidatePath('/admin/ajustes');
}

/*
 * Elegir cuál cupón se le ofrece a quien está por irse sin reservar.
 *
 * Solo UNO por destino, y la base lo exige con un índice único. Por eso acá se
 * apagan todos antes de prender el elegido: sin eso, marcar un segundo cupón
 * reventaría con un error de llave duplicada que no le dice nada a nadie.
 *
 * Dos ventanas peleando por la misma salida es, además, la forma más rápida de
 * que la gente cierre las dos.
 */
export async function cuponDeSalida(datos: FormData) {
  const { db, destino, usuario } = await contextoPanel('ajustes');
  if (usuario.rol !== 'admin') return;

  const id = String(datos.get('cupon_id') ?? '');
  const prender = String(datos.get('prender') ?? '') === '1';
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;

  /* Siempre se apagan todos primero: así «prender» y «cambiar de cupón» son la
     misma operación y no hay estado intermedio con dos marcados. */
  const { error: eApagar } = await db.from('dst_cupon')
    .update({ mostrar_al_salir: false })
    .eq('destino_id', destino.id)
    .eq('mostrar_al_salir', true);
  if (eApagar) { console.error('cuponDeSalida, al apagar:', eApagar.message); return; }

  if (prender) {
    const { error } = await db.from('dst_cupon')
      .update({ mostrar_al_salir: true })
      .eq('id', id).eq('destino_id', destino.id);
    if (error) await anotarFallo('cuponDeSalida', error.message);
  }
  revalidatePath('/admin/ajustes');
}

/** El gancho: la frase que encabeza la ventana. */
export async function guardarGanchoCupon(datos: FormData) {
  const { db, destino, usuario } = await contextoPanel('ajustes');
  if (usuario.rol !== 'admin') return;
  const id = String(datos.get('cupon_id') ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;

  const { error } = await db.from('dst_cupon')
    .update({ gancho: String(datos.get('gancho') ?? '').trim() || null })
    .eq('id', id).eq('destino_id', destino.id);
  if (error) await anotarFallo('guardarGanchoCupon', error.message);
  revalidatePath('/admin/ajustes');
}

/**
 * Los textos del sitio que el equipo puede cambiar sin desplegar.
 *
 * ⚠️ VACIAR UN CAMPO BORRA LA FILA, y entonces el sitio vuelve al texto base
 * de `lib/idiomas.ts`. Es lo que alguien espera que pase al borrar — guardar
 * una cadena vacía dejaría el título de la sección en blanco, y nadie pide
 * eso queriendo.
 *
 * Se guardan en `dst_traduccion` con `entidad = 'destino'`: la misma tabla
 * donde ya vive el lema traducido y la misma que lee el sitio público. No hay
 * tabla nueva. Ver `lib/textos-del-sitio.ts`.
 */
export async function guardarTextosDelSitio(datos: FormData) {
  const { db, destino, usuario } = await contextoPanel('ajustes');
  if (usuario.rol !== 'admin') return;

  /* La CANTIDAD va en el mismo formulario porque se decide junto con el
     título de la sección, pero es una columna de dst_destino y no un texto:
     se guarda aparte. El `between` lo vuelve a comprobar la base. */
  const cuantas = numero(datos, 'cuantas_recomendadas');
  if (cuantas !== null && cuantas >= 0 && cuantas <= 12) {
    const { error } = await db.from('dst_destino')
      .update({ cuantas_recomendadas: Math.round(cuantas) }).eq('id', destino.id);
    if (error) await anotarFallo('guardarTextosDelSitio, la cantidad', error.message);
  }

  const aBorrar: string[] = [];
  const aPoner: {
    entidad: string; entidad_id: string; campo: string; idioma: string;
    texto: string; origen: string; esta_revisada: boolean;
  }[] = [];

  /* Solo los idiomas que el sitio SIRVE. Guardar uno apagado deja filas que
     nadie lee y que reaparecen el día que se prenda, con un texto que quizá
     ya no corresponde. */
  for (const idioma of destino.idiomas ?? []) {
    for (const { clave } of TEXTOS_DEL_SITIO) {
      const valor = texto(datos, campoDeTexto(idioma, clave));
      if (valor) {
        aPoner.push({
          entidad: 'destino', entidad_id: destino.id, campo: clave, idioma,
          texto: valor, origen: 'humano', esta_revisada: true,
        });
      } else {
        aBorrar.push(`${idioma}|${clave}`);
      }
    }
  }

  if (aPoner.length) {
    const { error } = await db.from('dst_traduccion')
      .upsert(aPoner, { onConflict: 'entidad,entidad_id,campo,idioma' });
    if (error) await anotarFallo('guardarTextosDelSitio, al poner', error.message);
  }

  /* El borrado va de a uno por par (idioma, clave): PostgREST no sabe armar
     un `delete` con una condición compuesta en una sola llamada, y hacerlo
     con `.in()` sobre cada columna por separado borraría combinaciones que
     nadie pidió quitar. */
  for (const par of aBorrar) {
    const [idioma, clave] = par.split('|');
    const { error } = await db.from('dst_traduccion').delete()
      .eq('entidad', 'destino').eq('entidad_id', destino.id)
      .eq('campo', clave).eq('idioma', idioma);
    if (error) console.error('guardarTextosDelSitio, al borrar:', clave, idioma, error.message);
  }

  revalidatePath('/admin/ajustes');
  /* Y el SITIO PÚBLICO, que es donde se ven. Sin esto el texto se guardaba
     bien y la ficha seguía mostrando el viejo hasta que caducara el caché —
     que es justo lo que hace dudar de si el botón funcionó. Misma razón por
     la que `editarDestino` revalida `/[idioma]`. */
  revalidatePath('/[idioma]', 'layout');
}
