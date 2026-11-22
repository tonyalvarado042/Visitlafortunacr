export const IDIOMAS = ['es', 'en', 'pt', 'fr', 'de'] as const;
export type Idioma = (typeof IDIOMAS)[number];

export const NOMBRE_PROPIO: Record<Idioma, string> = {
  es: 'Español',
  en: 'English',
  pt: 'Português',
  fr: 'Français',
  de: 'Deutsch',
};

export function esIdioma(valor: string): valor is Idioma {
  return (IDIOMAS as readonly string[]).includes(valor);
}

/** Elige el mejor idioma soportado a partir de la cabecera Accept-Language. */
export function idiomaPreferido(cabecera: string | null, respaldo: Idioma = 'es'): Idioma {
  if (!cabecera) return respaldo;
  const pedidos = cabecera
    .split(',')
    .map((parte) => {
      const [etiqueta, q] = parte.trim().split(';q=');
      return { codigo: etiqueta.slice(0, 2).toLowerCase(), peso: q ? parseFloat(q) : 1 };
    })
    .sort((a, b) => b.peso - a.peso);

  for (const { codigo } of pedidos) {
    if (esIdioma(codigo)) return codigo;
  }
  return respaldo;
}

type Diccionario = Record<Idioma, string>;

/**
 * Textos de la interfaz. El contenido (negocios, guías) se traduce en la base;
 * esto es solo el andamiaje: botones, etiquetas y encabezados.
 */
export const T: Record<string, Diccionario> = {
  buscar:            { es: 'Buscar', en: 'Search', pt: 'Buscar', fr: 'Rechercher', de: 'Suchen' },
  que_buscas:        { es: '¿Qué te gustaría vivir?', en: 'What would you like to experience?', pt: 'O que gostaria de viver?', fr: 'Que souhaitez-vous vivre ?', de: 'Was möchten Sie erleben?' },
  armar_viaje:       { es: 'Armar mi viaje', en: 'Plan my trip', pt: 'Planear a viagem', fr: 'Créer mon voyage', de: 'Reise planen' },
  /* El mismo boton, dos largos: en portatil angosto 'Armar mi viaje' empuja
     la barra, pero esconderlo seria esconder la unica llamada a la accion. */
  armar_viaje_corto: { es: 'Armar viaje', en: 'Plan trip', pt: 'Planear', fr: 'Mon voyage', de: 'Planen' },
  ver_mas:           { es: 'Ver', en: 'See it', pt: 'Ver', fr: 'Voir', de: 'Ansehen' },
  menu:              { es: 'Menú', en: 'Menu', pt: 'Menu', fr: 'Menu', de: 'Menü' },
  lugar:             { es: 'lugar', en: 'place', pt: 'lugar', fr: 'lieu', de: 'Ort' },
  resultados:        { es: 'Resultados', en: 'Results', pt: 'Resultados', fr: 'Résultats', de: 'Ergebnisse' },
  todo_el_directorio:{ es: 'Todo el directorio', en: 'The whole directory', pt: 'Todo o diretório', fr: 'Tout le répertoire', de: 'Das ganze Verzeichnis' },
  todas:             { es: 'Todas', en: 'All', pt: 'Todas', fr: 'Toutes', de: 'Alle' },
  limpiar:           { es: 'Limpiar', en: 'Clear', pt: 'Limpar', fr: 'Effacer', de: 'Zurücksetzen' },
  sin_resultados:    { es: 'Nada con esas palabras', en: 'Nothing matches those words', pt: 'Nada com essas palavras', fr: 'Rien avec ces mots', de: 'Nichts mit diesen Wörtern' },
  sin_resultados_pista: { es: 'Probá con menos palabras, o mirá todo el directorio.', en: 'Try fewer words, or browse the whole directory.', pt: 'Tente menos palavras, ou veja todo o diretório.', fr: 'Essayez avec moins de mots, ou parcourez tout le répertoire.', de: 'Versuchen Sie weniger Wörter, oder sehen Sie das ganze Verzeichnis.' },
  que_hacer:         { es: 'Qué hacer', en: 'Things to do', pt: 'O que fazer', fr: 'À faire', de: 'Aktivitäten' },
  tours:             { es: 'Tours', en: 'Tours', pt: 'Passeios', fr: 'Excursions', de: 'Touren' },
  donde_dormir:      { es: 'Dónde dormir', en: 'Where to stay', pt: 'Onde ficar', fr: 'Où dormir', de: 'Unterkünfte' },
  /* ⚠️ «Restaurantes» y no «Comer y beber», que era lo que decía.
     Esta clave pinta el H1, el <title> y la descripción de la página de
     la sección, más las migas y el rótulo de su tira en la portada. Desde
     que la sección vive en `/es/restaurantes`, dejarla en «Comer y beber»
     era que la dirección dijera una cosa y el título otra —y en Google el
     título pesa tanto como la dirección—. Ahora el resultado se lee
     «Restaurantes · La Fortuna», que es la búsqueda entera.
     Adentro hay bares y cafeterías además de restaurantes; en una guía de
     viaje eso cabe bajo «Restaurantes» y nadie se siente engañado.
     La barra y el pie NO cambian: usan la clave `comer` —«Comer», «Eat»—,
     que es más corta y ahí el espacio manda. */
  comer_beber:       { es: 'Restaurantes', en: 'Restaurants', pt: 'Restaurantes', fr: 'Restaurants', de: 'Restaurants' },
  explorar:          { es: 'Explorar', en: 'Explore', pt: 'Explorar', fr: 'Explorer', de: 'Entdecken' },
  transporte:        { es: 'Transporte', en: 'Transport', pt: 'Transporte', fr: 'Transport', de: 'Transport' },
  ver_todo:          { es: 'Ver todo', en: 'See all', pt: 'Ver tudo', fr: 'Tout voir', de: 'Alle ansehen' },
  /* La pastilla que quita el filtro en un listado: «Todos 12». */
  todos:             { es: 'Todos', en: 'All', pt: 'Todos', fr: 'Tous', de: 'Alle' },
  verificado:        { es: 'Verificado', en: 'Verified', pt: 'Verificado', fr: 'Vérifié', de: 'Verifiziert' },
  destacado:         { es: 'Destacado pagado', en: 'Paid listing', pt: 'Destaque pago', fr: 'Annonce sponsorisée', de: 'Bezahlte Anzeige' },
  llamar:            { es: 'Llamar', en: 'Call', pt: 'Ligar', fr: 'Appeler', de: 'Anrufen' },
  sitio_web:         { es: 'Sitio web', en: 'Website', pt: 'Site', fr: 'Site web', de: 'Webseite' },
  como_llegar:       { es: 'Cómo llegar', en: 'Directions', pt: 'Como chegar', fr: 'Itinéraire', de: 'Anfahrt' },
  contacto:          { es: 'Contacto', en: 'Contact', pt: 'Contato', fr: 'Contact', de: 'Kontakt' },
  precio:            { es: 'Rango de precio', en: 'Price range', pt: 'Faixa de preço', fr: 'Gamme de prix', de: 'Preisklasse' },
  sobre:             { es: 'Sobre', en: 'About', pt: 'Sobre', fr: 'À propos de', de: 'Über' },
  combina_titulo:    { es: 'Combinalo con', en: 'Pair it with', pt: 'Combine com', fr: 'À combiner avec', de: 'Kombiniere es mit' },
  razones_rotulo:    { es: 'Por qué esta y no otra', en: 'Why this one', pt: 'Por que esta e não outra', fr: 'Pourquoi celui-ci', de: 'Warum dieser' },
  razones_titulo:    { es: 'Razones para elegir', en: 'Reasons to choose', pt: 'Razões para escolher', fr: 'Raisons de choisir', de: 'Gründe für' },
  ver_todas:         { es: 'Ver todas', en: 'See all', pt: 'Ver todas', fr: 'Voir toutes', de: 'Alle ansehen' },
  donde_queda:       { es: 'Dónde queda', en: 'Where it is', pt: 'Onde fica', fr: 'Où ça se trouve', de: 'Wo es liegt' },
  prueba_social_titulo: { es: 'Lo que dice la gente que fue', en: 'What people who went say', pt: 'O que diz quem foi', fr: 'Ce que disent ceux qui y sont allés', de: 'Was Besucher sagen' },
  de_cinco_en:       { es: 'de 5 en', en: 'out of 5 on', pt: 'de 5 em', fr: 'sur 5 sur', de: 'von 5 auf' },
  ver_todas_en:      { es: 'Ver todas en', en: 'See them all on', pt: 'Ver todas em', fr: 'Voir toutes sur', de: 'Alle ansehen auf' },
  todos_los_dias:    { es: 'Todos los días', en: 'Every day', pt: 'Todos os dias', fr: 'Tous les jours', de: 'Täglich' },
  si:                { es: 'Sí', en: 'Yes', pt: 'Sim', fr: 'Oui', de: 'Ja' },
  tour_duracion:     { es: 'Duración', en: 'Duration', pt: 'Duração', fr: 'Durée', de: 'Dauer' },
  tour_salida:       { es: 'Sale a las', en: 'Departs at', pt: 'Sai às', fr: 'Départ à', de: 'Abfahrt um' },
  tour_dificultad:   { es: 'Dificultad', en: 'Difficulty', pt: 'Dificuldade', fr: 'Difficulté', de: 'Schwierigkeit' },
  tour_edad:         { es: 'Edad mínima', en: 'Minimum age', pt: 'Idade mínima', fr: 'Âge minimum', de: 'Mindestalter' },
  tour_cupo:         { es: 'Cupo máximo', en: 'Group size', pt: 'Vagas', fr: 'Places', de: 'Plätze' },
  tour_idiomas:      { es: 'Guía en', en: 'Guide in', pt: 'Guia em', fr: 'Guide en', de: 'Guide auf' },
  tour_recoge:       { es: 'Recoge en el hotel', en: 'Hotel pickup', pt: 'Busca no hotel', fr: 'Prise en charge à l’hôtel', de: 'Abholung im Hotel' },
  tour_incluye:      { es: 'Qué incluye', en: "What's included", pt: 'O que inclui', fr: 'Ce qui est inclus', de: 'Was enthalten ist' },
  tour_no_incluye:   { es: 'Qué no incluye', en: "What's not included", pt: 'O que não inclui', fr: 'Ce qui n’est pas inclus', de: 'Was nicht enthalten ist' },
  tour_llevar:       { es: 'Qué llevar', en: 'What to bring', pt: 'O que levar', fr: 'À apporter', de: 'Was mitbringen' },
  tour_precio:       { es: 'Precio', en: 'Price', pt: 'Preço', fr: 'Prix', de: 'Preis' },
  tour_consultar:    { es: 'Consultar disponibilidad', en: 'Check availability', pt: 'Consultar disponibilidade', fr: 'Vérifier la disponibilité', de: 'Verfügbarkeit anfragen' },
  /* Las OPCIONES de precio. Una tour puede cobrarse de tres maneras —por
     persona, por vehículo, por la reserva entera— y el catálogo de Outback usa
     las tres. «por el vehículo» es lo que evita que alguien crea que el jet
     ski doble cuesta $139 CADA UNO. */
  opcion_elegi:      { es: 'Elegí tu opción', en: 'Choose your option', pt: 'Escolha a sua opção', fr: 'Choisissez votre option', de: 'Wähle deine Option' },
  opcion_desde:      { es: 'Desde', en: 'From', pt: 'A partir de', fr: 'À partir de', de: 'Ab' },
  opcion_por_persona:{ es: 'por persona', en: 'per person', pt: 'por pessoa', fr: 'par personne', de: 'pro Person' },
  opcion_por_vehiculo:{ es: 'por el vehículo', en: 'for the vehicle', pt: 'pelo veículo', fr: 'pour le véhicule', de: 'für das Fahrzeug' },
  opcion_por_reserva:{ es: 'por la reserva', en: 'for the booking', pt: 'pela reserva', fr: 'pour la réservation', de: 'für die Buchung' },
  /* El desglose del impuesto. Sale solo cuando el precio cargado NO lo trae. */
  precio_subtotal:   { es: 'Subtotal', en: 'Subtotal', pt: 'Subtotal', fr: 'Sous-total', de: 'Zwischensumme' },
  precio_iva:        { es: 'IVA', en: 'VAT', pt: 'IVA', fr: 'TVA', de: 'MwSt.' },
  precio_total:      { es: 'Total', en: 'Total', pt: 'Total', fr: 'Total', de: 'Gesamt' },
  precio_mas_iva:    { es: '+ IVA', en: '+ VAT', pt: '+ IVA', fr: '+ TVA', de: '+ MwSt.' },
  /* Quién lo opera, SIN decir cuál. El nombre del operador no va en la ficha
     de una tour —quien lo lee reserva directo con él— pero «te decimos cuál al
     confirmar» no contesta la pregunta de verdad, que es si es serio. Esto sí:
     los años y las credenciales, sin identificarlo. */
  opera_quien:       { es: 'Quién lo opera', en: 'Who runs it', pt: 'Quem opera', fr: 'Qui l’organise', de: 'Wer es durchführt' },
  opera_local:       { es: 'Operador local de', en: 'Local operator in', pt: 'Operador local de', fr: 'Opérateur local de', de: 'Lokaler Anbieter in' },
  opera_anios:       { es: 'años operando', en: 'years operating', pt: 'anos operando', fr: 'ans d’activité', de: 'Jahre im Betrieb' },
  tour_referencia:   { es: 'Referencia', en: 'Reference', pt: 'Referência', fr: 'Référence', de: 'Referenz' },
  /* ⚠️ EL OPERADOR NO SE NOMBRA en la ficha de una tour. Decía «Servicio
     ofrecido por: <nombre>» y eso es regalarle el cliente: quien lee el
     nombre lo busca en Google y reserva directo con él. Se dice QUÉ es
     —una empresa local— y no CUÁL, y se promete decirlo al confirmar, que
     es lo que vuelve honesta la reserva. La ficha de un NEGOCIO sí lleva
     nombre: ahí el negocio ES lo que se busca. */
  tour_quien_opera:  { es: 'Lo opera una empresa local de La Fortuna', en: 'Run by a local La Fortuna company', pt: 'Operado por uma empresa local de La Fortuna', fr: 'Opéré par une entreprise locale de La Fortuna', de: 'Durchgeführt von einem lokalen Anbieter aus La Fortuna' },
  tour_quien_confirma: { es: 'Te decimos cuál al confirmar tu reserva.', en: 'We tell you which one when we confirm your booking.', pt: 'Dizemos qual ao confirmar a sua reserva.', fr: 'Nous vous dirons laquelle à la confirmation.', de: 'Welcher genau, sagen wir dir bei der Bestätigung.' },
  /* La sección de abajo es AL AZAR y mezcla tours con negocios, así que el
     título tiene que admitir las dos cosas. «Otros tours» a secas con un
     hotel debajo es un título que miente, y uno que miente hace que el
     siguiente también se lea con desconfianza. */
  tour_otras:        { es: 'Más para tu viaje', en: 'More for your trip', pt: 'Mais para a sua viagem', fr: 'Plus pour votre voyage', de: 'Mehr für deine Reise' },
  tour_desde:        { es: 'desde', en: 'from', pt: 'desde', fr: 'à partir de', de: 'ab' },
  /* ── Las filas de datos clave de una tour ──────────────────────────────
     Cada una es un TITULAR y una linea que lo explica, no una etiqueta y un
     valor. Antes eran celditas de «CUPO MAXIMO / 20», que obligan a quien lee
     a traducir el dato a lo que significa para el. «Grupo pequeno / Hasta 20
     personas» ya viene traducido. Ver componentes/DatosClaveDelTour.tsx. */
  /* ── El itinerario de una tour, parada por parada ────────────────────── */
  itinerario_titulo: { es: 'Qué vas a hacer', en: 'What you will do', pt: 'O que você vai fazer', fr: 'Ce que vous allez faire', de: 'Was dich erwartet' },
  parada_salida:     { es: 'Punto de salida', en: 'Starting point', pt: 'Ponto de partida', fr: 'Point de départ', de: 'Startpunkt' },
  parada_paso:       { es: 'Pasás por', en: 'You pass by', pt: 'Você passa por', fr: 'Vous passez par', de: 'Vorbeifahrt an' },
  parada_regreso:    { es: 'Punto de regreso', en: 'Return point', pt: 'Ponto de retorno', fr: 'Point de retour', de: 'Rückkehrpunkt' },
  parada_entrada_si: { es: 'Entrada incluida', en: 'Admission included', pt: 'Entrada incluída', fr: 'Entrée incluse', de: 'Eintritt inklusive' },
  parada_entrada_no: { es: 'Entrada aparte', en: 'Admission not included', pt: 'Entrada à parte', fr: 'Entrée non incluse', de: 'Eintritt nicht inklusive' },
  parada_ver_ficha:  { es: 'Ver el lugar', en: 'See the place', pt: 'Ver o lugar', fr: 'Voir le lieu', de: 'Ort ansehen' },
  minutos_corto:     { es: 'min', en: 'min', pt: 'min', fr: 'min', de: 'Min.' },
  hora_corto:        { es: 'h', en: 'h', pt: 'h', fr: 'h', de: 'Std.' },
  clave_cancela_si:  { es: 'Cancelación gratuita', en: 'Free cancellation', pt: 'Cancelamento grátis', fr: 'Annulation gratuite', de: 'Kostenlose Stornierung' },
  clave_cancela_det: { es: 'Cancelá sin costo hasta', en: 'Cancel at no cost up to', pt: 'Cancele sem custo até', fr: 'Annulez sans frais jusqu’à', de: 'Kostenlos stornieren bis' },
  clave_horas_antes: { es: 'horas antes', en: 'hours before', pt: 'horas antes', fr: 'heures avant', de: 'Stunden vorher' },
  clave_cancela_no:  { es: 'Sin cancelación gratuita', en: 'No free cancellation', pt: 'Sem cancelamento grátis', fr: 'Pas d’annulation gratuite', de: 'Keine kostenlose Stornierung' },
  clave_cancela_no_det: { es: 'Escribinos antes de reservar si necesitás flexibilidad.', en: 'Write to us before booking if you need flexibility.', pt: 'Escreva antes de reservar se precisar de flexibilidade.', fr: 'Écrivez-nous avant de réserver si vous avez besoin de flexibilité.', de: 'Schreib uns vor der Buchung, wenn du Flexibilität brauchst.' },
  clave_horas:       { es: 'horas', en: 'hours', pt: 'horas', fr: 'heures', de: 'Stunden' },
  clave_consulta_salida: { es: 'Consultá las horas de salida al reservar.', en: 'Check departure times when you book.', pt: 'Consulte os horários de saída ao reservar.', fr: 'Vérifiez les horaires de départ à la réservation.', de: 'Abfahrtszeiten bei der Buchung erfragen.' },
  clave_guia_vivo:   { es: 'Guía en vivo', en: 'Live tour guide', pt: 'Guia ao vivo', fr: 'Guide en direct', de: 'Live-Guide' },
  clave_recoge:      { es: 'Te pasan buscando', en: 'Pickup included', pt: 'Buscam você', fr: 'Prise en charge incluse', de: 'Abholung inklusive' },
  clave_recoge_det:  { es: 'Desde tu hotel en', en: 'From your hotel in', pt: 'Do seu hotel em', fr: 'Depuis votre hôtel à', de: 'Von deinem Hotel in' },
  clave_encuentro:   { es: 'Punto de encuentro', en: 'Meeting point', pt: 'Ponto de encontro', fr: 'Point de rendez-vous', de: 'Treffpunkt' },
  clave_grupo:       { es: 'Grupo pequeño', en: 'Small group', pt: 'Grupo pequeno', fr: 'Petit groupe', de: 'Kleine Gruppe' },
  clave_grupo_grande:{ es: 'Grupo', en: 'Group', pt: 'Grupo', fr: 'Groupe', de: 'Gruppe' },
  clave_hasta:       { es: 'Hasta', en: 'Up to', pt: 'Até', fr: 'Jusqu’à', de: 'Bis zu' },
  clave_personas:    { es: 'personas', en: 'people', pt: 'pessoas', fr: 'personnes', de: 'Personen' },
  clave_anos:        { es: 'años en adelante', en: 'years and older', pt: 'anos ou mais', fr: 'ans et plus', de: 'Jahre und älter' },
  dificultad_facil:    { es: 'Fácil', en: 'Easy', pt: 'Fácil', fr: 'Facile', de: 'Leicht' },
  dificultad_moderada: { es: 'Moderada', en: 'Moderate', pt: 'Moderada', fr: 'Modérée', de: 'Mittel' },
  dificultad_dificil:  { es: 'Difícil', en: 'Hard', pt: 'Difícil', fr: 'Difficile', de: 'Schwer' },
  dificultad_facil_det:    { es: 'Casi todo el mundo la puede hacer.', en: 'Almost anyone can do it.', pt: 'Quase todo mundo consegue.', fr: 'Presque tout le monde peut la faire.', de: 'Fast jeder schafft das.' },
  dificultad_moderada_det: { es: 'Pide estar en forma razonable.', en: 'Asks for reasonable fitness.', pt: 'Pede estar em forma razoável.', fr: 'Demande une forme physique correcte.', de: 'Erfordert normale Fitness.' },
  dificultad_dificil_det:  { es: 'Exigente: mirá bien qué incluye antes de reservar.', en: 'Demanding: read what it involves before booking.', pt: 'Exigente: veja bem o que inclui antes de reservar.', fr: 'Exigeante : lisez bien avant de réserver.', de: 'Anspruchsvoll: lies vorher genau, was dich erwartet.' },
  tour_cancelacion:  { es: 'Cancelación libre hasta', en: 'Free cancellation up to', pt: 'Cancelamento livre até', fr: 'Annulation gratuite jusqu’à', de: 'Kostenlose Stornierung bis' },
  reserva_lanzamiento:{ es: 'de lanzamiento', en: 'launch discount', pt: 'de lançamento', fr: 'de lancement', de: 'Einführungsrabatt' },
  reserva_total:     { es: 'Total', en: 'Total', pt: 'Total', fr: 'Total', de: 'Gesamt' },
  reserva_cupon:     { es: 'Tengo un código de descuento', en: 'I have a discount code', pt: 'Tenho um código de desconto', fr: "J'ai un code de réduction", de: 'Ich habe einen Rabattcode' },
  reserva_cupon_nota:{ es: 'Se aplica al confirmar. Si no vale, te lo decimos antes de pedir la reserva.', en: 'Applied on submit. If it is not valid we will tell you before the request goes through.', pt: 'Aplica-se ao confirmar. Se não for válido, avisamos antes de enviar o pedido.', fr: 'Appliqué à la validation. S’il n’est pas valable, nous vous le dirons avant l’envoi.', de: 'Wird beim Absenden angewendet. Ist er ungültig, sagen wir es vorher.' },
  reserva_ahorro:    { es: 'de descuento', en: 'saved', pt: 'de desconto', fr: 'de remise', de: 'gespart' },
  reserva_ahorras:   { es: 'Te ahorrás', en: 'You save', pt: 'Você economiza', fr: 'Vous économisez', de: 'Du sparst' },
  cupon_titulo:      { es: 'Un descuento extra, antes de que te vayás', en: 'An extra discount, before you go', pt: 'Um desconto extra, antes de você ir', fr: 'Une remise en plus, avant de partir', de: 'Ein Extra-Rabatt, bevor Sie gehen' },
  cupon_como_se_usa: { es: 'Poné este código al reservar, en «Tengo un código de descuento». Se suma al descuento de lanzamiento.', en: 'Enter this code when you book, under “I have a discount code”. It stacks with the launch discount.', pt: 'Use este código ao reservar, em «Tenho um código de desconto». Soma-se ao desconto de lançamento.', fr: 'Saisissez ce code lors de la réservation, sous « J’ai un code de réduction ». Il s’ajoute à la remise de lancement.', de: 'Geben Sie diesen Code bei der Buchung unter „Ich habe einen Rabattcode“ ein. Er kommt zum Einführungsrabatt dazu.' },
  cupon_copiar:      { es: 'Copiar', en: 'Copy', pt: 'Copiar', fr: 'Copier', de: 'Kopieren' },
  cupon_copiado:     { es: '¡Copiado!', en: 'Copied!', pt: 'Copiado!', fr: 'Copié !', de: 'Kopiert!' },
  cupon_quedan:      { es: 'Quedan', en: 'Left:', pt: 'Restam', fr: 'Il en reste', de: 'Übrig:' },
  cupon_hasta:       { es: 'hasta el', en: 'until', pt: 'até', fr: "jusqu'au", de: 'bis zum' },
  cupon_ir:          { es: 'Ir a reservar', en: 'Go to booking', pt: 'Ir reservar', fr: 'Aller réserver', de: 'Zur Buchung' },
  reserva_lanzamiento_que_es:{ es: 'Descuento por el lanzamiento del sitio', en: 'Launch discount for our new site', pt: 'Desconto pelo lançamento do site', fr: 'Remise de lancement du site', de: 'Rabatt zum Start unserer Seite' },
  reserva_quedan:    { es: 'Quedan', en: 'Ends in', pt: 'Faltam', fr: 'Plus que', de: 'Noch' },
  reserva_ultimas_horas:{ es: 'Últimas horas', en: 'Final hours', pt: 'Últimas horas', fr: 'Dernières heures', de: 'Letzte Stunden' },
  horas:             { es: 'horas', en: 'hours', pt: 'horas', fr: 'heures', de: 'Stunden' },
  dia:               { es: 'día', en: 'day', pt: 'dia', fr: 'jour', de: 'Tag' },
  dias:              { es: 'días', en: 'days', pt: 'dias', fr: 'jours', de: 'Tage' },
  reserva_cada_uno:  { es: 'c/u', en: 'each', pt: 'cada', fr: 'ch.', de: 'pro Person' },
  reserva_solo_adultos:{ es: 'Solo para adultos', en: 'Adults only', pt: 'Apenas para adultos', fr: 'Adultes uniquement', de: 'Nur für Erwachsene' },
  reserva_con_antelacion:{ es: 'Hay que pedirlo con', en: 'Must be requested', pt: 'Deve ser pedido com', fr: 'À demander', de: 'Muss angefragt werden' },
  reserva_extranjero:{ es: 'Extranjero', en: 'Foreign visitor', pt: 'Estrangeiro', fr: 'Visiteur étranger', de: 'Ausländischer Gast' },
  reserva_nacional:  { es: 'Nacional o residente', en: 'Costa Rican or resident', pt: 'Nacional ou residente', fr: 'Costaricien ou résident', de: 'Costa-Ricaner oder Ansässige' },
  reserva_cedula:    { es: 'Número de cédula o DIMEX', en: 'Costa Rican ID or DIMEX number', pt: 'Número de cédula ou DIMEX', fr: 'Numéro de cédula ou DIMEX', de: 'Cédula- oder DIMEX-Nummer' },
  reserva_cedula_nota:{ es: 'La tarifa nacional es para quien vive en Costa Rica. Te van a pedir el documento en la entrada; sin él se cobra la tarifa de extranjero.', en: 'The local rate is for people living in Costa Rica. You will be asked for the document on arrival; without it the foreign rate applies.', pt: 'A tarifa nacional é para quem mora na Costa Rica. Vão pedir o documento na entrada; sem ele cobra-se a tarifa de estrangeiro.', fr: 'Le tarif local est réservé aux personnes résidant au Costa Rica. Le document sera demandé à l’entrée ; sans lui, le tarif étranger s’applique.', de: 'Der lokale Tarif gilt für Personen mit Wohnsitz in Costa Rica. Das Dokument wird am Eingang verlangt; ohne es gilt der Ausländertarif.' },
  reserva_adulto_uno:{ es: 'adulto', en: 'adult', pt: 'adulto', fr: 'adulte', de: 'Erwachsener' },
  reserva_senior_uno:{ es: 'adulto mayor', en: 'senior', pt: 'idoso', fr: 'senior', de: 'Senior' },
  reserva_general_uno:{ es: 'entrada general', en: 'general admission', pt: 'entrada geral', fr: 'entrée générale', de: 'Normalpreis' },
  reserva_nino_uno:  { es: 'niño', en: 'child', pt: 'criança', fr: 'enfant', de: 'Kind' },
  sus_tours:         { es: 'Lo que lleva este operador', en: 'What this operator runs', pt: 'O que este operador leva', fr: 'Ce que propose cet opérateur', de: 'Was dieser Anbieter anbietet' },
  desde:             { es: 'desde', en: 'from', pt: 'a partir de', fr: 'à partir de', de: 'ab' },
  por_adulto:        { es: 'por adulto', en: 'per adult', pt: 'por adulto', fr: 'par adulte', de: 'pro Erwachsenem' },
  otras_plataformas: { es: 'Lo que dicen en otras plataformas', en: 'What other platforms say', pt: 'O que dizem outras plataformas', fr: "Ce que disent les autres plateformes", de: 'Was andere Plattformen sagen' },
  escribi_primera:   { es: 'Escribí la primera', en: 'Write the first one', pt: 'Escreva a primeira', fr: 'Écrivez le premier', de: 'Schreiben Sie die erste' },

  /* ---- Ficha: secciones plegables, horario y servicios ---- */
  sec_incluye:       { es: 'Qué incluye', en: 'What is included', pt: 'O que inclui', fr: 'Ce qui est inclus', de: 'Inbegriffen' },
  sec_no_incluye:    { es: 'Qué no incluye', en: 'What is not included', pt: 'O que não inclui', fr: 'Ce qui n’est pas inclus', de: 'Nicht inbegriffen' },
  sec_que_esperar:   { es: 'Qué esperar', en: 'What to expect', pt: 'O que esperar', fr: 'À quoi s’attendre', de: 'Was dich erwartet' },
  sec_encuentro:     { es: 'Encuentro y recogida', en: 'Meeting and pickup', pt: 'Encontro e transporte', fr: 'Point de rencontre et navette', de: 'Treffpunkt und Abholung' },
  sec_accesibilidad: { es: 'Accesibilidad', en: 'Accessibility', pt: 'Acessibilidade', fr: 'Accessibilité', de: 'Barrierefreiheit' },
  sec_adicional:     { es: 'Información adicional', en: 'Additional information', pt: 'Informações adicionais', fr: 'Informations complémentaires', de: 'Weitere Informationen' },
  horario:           { es: 'Horario', en: 'Opening hours', pt: 'Horário', fr: 'Horaires', de: 'Öffnungszeiten' },
  cerrado:           { es: 'Cerrado', en: 'Closed', pt: 'Fechado', fr: 'Fermé', de: 'Geschlossen' },
  servicios:         { es: 'Servicios y ambiente', en: 'Amenities and atmosphere', pt: 'Serviços e ambiente', fr: 'Services et ambiance', de: 'Ausstattung und Ambiente' },
  consultar:         { es: 'Consultar disponibilidad', en: 'Ask about availability', pt: 'Consultar disponibilidade', fr: 'Demander les disponibilités', de: 'Verfügbarkeit anfragen' },

  /* ---- Reseñas propias ---- */
  /* ⚠️ LOS DOS CORREOS VAN VACÍOS A PROPÓSITO, y no es que falte llenarlos.
     Son argumentos de venta y una urgencia: eso lo escribe Tony, que conoce su
     negocio, no yo. Un texto base aquí saldría en todos los correos sin que
     nadie lo haya aprobado, y una urgencia inventada se nota y quema la
     siguiente. Vacíos, el correo sale como salía. Se llenan en
     Ajustes → Textos del sitio, por idioma. */
  correo_razones:    { es: '', en: '', pt: '', fr: '', de: '' },
  correo_urgencia:   { es: '', en: '', pt: '', fr: '', de: '' },
  resenas_titulo:    { es: 'Lo que dice quien ya fue', en: 'What people who went say', pt: 'O que diz quem já foi', fr: 'Ce qu’en disent ceux qui y sont allés', de: 'Was Besucher sagen' },
  resena_una:        { es: 'reseña', en: 'review', pt: 'avaliação', fr: 'avis', de: 'Bewertung' },
  resena_varias:     { es: 'reseñas', en: 'reviews', pt: 'avaliações', fr: 'avis', de: 'Bewertungen' },
  se_el_primero:     { es: 'Calificá vos', en: 'Rate it yourself', pt: 'Avalie você', fr: 'Donnez votre avis', de: 'Jetzt bewerten' },
  tu_calificacion:   { es: '¿Cuántos volcanes le das?', en: 'How many volcanoes would you give it?', pt: 'Quantos vulcões você dá?', fr: 'Combien de volcans lui donnez-vous ?', de: 'Wie viele Vulkane gibst du?' },
  calificar_con:     { es: 'Calificar con', en: 'Rate it', pt: 'Avaliar com', fr: 'Noter', de: 'Bewerten mit' },
  de_cinco:          { es: 'de 5', en: 'out of 5', pt: 'de 5', fr: 'sur 5', de: 'von 5' },
  escribi_resena:    { es: 'Contanos cómo te fue', en: 'Tell us how it went', pt: 'Conte como foi', fr: 'Racontez-nous', de: 'Erzähl uns davon' },
  contanos:          { es: 'Tu reseña', en: 'Your review', pt: 'Sua avaliação', fr: 'Votre avis', de: 'Deine Bewertung' },
  contanos_pista:    { es: 'Qué hiciste, qué te sorprendió y qué le dirías a alguien que va por primera vez.', en: 'What you did, what surprised you, and what you would tell someone going for the first time.', pt: 'O que fez, o que surpreendeu e o que diria a quem vai pela primeira vez.', fr: 'Ce que vous avez fait, ce qui vous a surpris, et ce que vous diriez à quelqu’un qui y va pour la première fois.', de: 'Was du gemacht hast, was dich überrascht hat und was du jemandem beim ersten Mal sagen würdest.' },
  titulo_opcional:   { es: 'Un título (opcional)', en: 'A title (optional)', pt: 'Um título (opcional)', fr: 'Un titre (facultatif)', de: 'Ein Titel (optional)' },
  tu_nombre:         { es: 'Tu nombre', en: 'Your name', pt: 'Seu nome', fr: 'Votre nom', de: 'Dein Name' },
  tu_email:          { es: 'Tu correo', en: 'Your email', pt: 'Seu e-mail', fr: 'Votre e-mail', de: 'Deine E-Mail' },
  email_privado:     { es: 'No se publica. Sirve para verificar la reseña y para escribirte si el negocio responde.', en: 'Not published. We use it to verify the review and to reach you if the business replies.', pt: 'Não é publicado. Serve para verificar a avaliação e avisar se o negócio responder.', fr: 'Non publié. Il sert à vérifier l’avis et à vous prévenir si l’établissement répond.', de: 'Wird nicht veröffentlicht. Nur zur Prüfung der Bewertung und für eine Antwort des Betriebs.' },
  cuando_fuiste:     { es: '¿Cuándo fuiste?', en: 'When did you go?', pt: 'Quando você foi?', fr: 'Quand y êtes-vous allé ?', de: 'Wann warst du dort?' },
  faltan:            { es: 'Faltan', en: 'Still need', pt: 'Faltam', fr: 'Encore', de: 'Es fehlen' },
  asi_esta_bien:     { es: 'Así está bien', en: 'That works', pt: 'Assim está bom', fr: 'C’est bon', de: 'So passt es' },
  publicar_resena:   { es: 'Publicar mi reseña', en: 'Publish my review', pt: 'Publicar minha avaliação', fr: 'Publier mon avis', de: 'Bewertung veröffentlichen' },
  una_por_persona:   { es: 'Una reseña por persona y por lugar. Si ya escribiste una, esta la reemplaza.', en: 'One review per person and place. If you already wrote one, this replaces it.', pt: 'Uma avaliação por pessoa e por lugar. Se já escreveu uma, esta a substitui.', fr: 'Un avis par personne et par lieu. Si vous en avez déjà écrit un, celui-ci le remplace.', de: 'Eine Bewertung pro Person und Ort. Eine frühere wird ersetzt.' },
  resena_gracias:    { es: '¡Gracias! Tu reseña ya está publicada.', en: 'Thank you! Your review is live.', pt: 'Obrigado! Sua avaliação já está publicada.', fr: 'Merci ! Votre avis est en ligne.', de: 'Danke! Deine Bewertung ist online.' },
  resena_en_revision:{ es: '¡Gracias! La leemos y la publicamos en cuanto podamos.', en: 'Thank you! We will read it and publish it shortly.', pt: 'Obrigado! Vamos ler e publicar em breve.', fr: 'Merci ! Nous la lisons et la publions bientôt.', de: 'Danke! Wir lesen sie und veröffentlichen sie bald.' },
  resena_error:      { es: 'No se pudo guardar la reseña. Probá de nuevo en un momento.', en: 'We could not save your review. Please try again in a moment.', pt: 'Não foi possível salvar a avaliação. Tente de novo em instantes.', fr: 'Impossible d’enregistrer votre avis. Réessayez dans un instant.', de: 'Die Bewertung konnte nicht gespeichert werden. Versuch es gleich noch einmal.' },
  resena_invalida:   { es: 'Revisá los datos: algo quedó incompleto.', en: 'Check the form: something is missing.', pt: 'Revise os dados: falta algo.', fr: 'Vérifiez le formulaire : il manque quelque chose.', de: 'Bitte prüfen: etwas fehlt noch.' },
  resena_corta:      { es: 'Contanos un poco más: al menos 40 caracteres.', en: 'Tell us a bit more: at least 40 characters.', pt: 'Conte um pouco mais: ao menos 40 caracteres.', fr: 'Dites-nous en un peu plus : 40 caractères minimum.', de: 'Erzähl etwas mehr: mindestens 40 Zeichen.' },
  correo_invalido:   { es: 'Ese correo no parece válido.', en: 'That email does not look valid.', pt: 'Esse e-mail não parece válido.', fr: 'Cet e-mail ne semble pas valide.', de: 'Diese E-Mail sieht nicht gültig aus.' },
  respuesta_negocio: { es: 'Respuesta del negocio', en: 'Reply from the business', pt: 'Resposta do negócio', fr: 'Réponse de l’établissement', de: 'Antwort des Betriebs' },
  visito_en:         { es: 'Fue en', en: 'Visited', pt: 'Foi em', fr: 'Visite en', de: 'Besuch im' },
  cerrar:            { es: 'Cerrar', en: 'Close', pt: 'Fechar', fr: 'Fermer', de: 'Schließen' },
  sin_lugares:       { es: 'Todavía no hay lugares en esta categoría.', en: 'No places in this category yet.', pt: 'Ainda não há lugares nesta categoria.', fr: 'Aucun lieu dans cette catégorie pour l’instant.', de: 'In dieser Kategorie gibt es noch nichts.' },
  ver_en:            { es: 'Ver en', en: 'See on', pt: 'Ver em', fr: 'Voir sur', de: 'Ansehen auf' },
  datos_de_google:   { es: 'Calificaciones y reseñas de Google, mostradas con enlace a su fuente.', en: 'Ratings and reviews from Google, shown with a link to the source.', pt: 'Notas e avaliações do Google, exibidas com link para a fonte.', fr: 'Notes et avis de Google, affichés avec un lien vers la source.', de: 'Bewertungen von Google, mit Link zur Quelle.' },
  sin_externas:      { es: 'Todavía no traemos opiniones de otras plataformas para este lugar.', en: 'We have not pulled in other platforms for this place yet.', pt: 'Ainda não trouxemos opiniões de outras plataformas para este lugar.', fr: 'Nous n’avons pas encore repris les avis d’autres plateformes pour ce lieu.', de: 'Für diesen Ort haben wir noch keine Bewertungen anderer Plattformen.' },
  lugares:           { es: 'lugares', en: 'places', pt: 'lugares', fr: 'lieux', de: 'Orte' },
  blog_categorias:   { es: 'Temas', en: 'Topics', pt: 'Temas', fr: 'Thèmes', de: 'Themen' },
  blog_tambien:      { es: 'También te puede servir', en: 'You might also like', pt: 'Também pode servir', fr: 'Cela peut aussi aider', de: 'Könnte dich auch interessieren' },
  fotos:             { es: 'Fotos', en: 'Photos', pt: 'Fotos', fr: 'Photos', de: 'Fotos' },
  /* Va en el pie de la foto, junto al crédito, no en un aviso aparte. Corto a
     propósito: dice lo que hay que decir sin sonar a advertencia legal. */
  foto_generica:     { es: 'Imagen ilustrativa', en: 'Illustrative image', pt: 'Imagem ilustrativa', fr: 'Image d’illustration', de: 'Illustrationsbild' },
  foto_de:           { es: 'Foto de', en: 'Photo by', pt: 'Foto de', fr: 'Photo de', de: 'Foto von' },
  foto_ver:          { es: 'Ver la foto en grande', en: 'View the photo larger', pt: 'Ver a foto maior', fr: 'Voir la photo en grand', de: 'Foto größer ansehen' },
  foto_anterior:     { es: 'Foto anterior', en: 'Previous photo', pt: 'Foto anterior', fr: 'Photo précédente', de: 'Vorheriges Foto' },
  foto_siguiente:    { es: 'Foto siguiente', en: 'Next photo', pt: 'Próxima foto', fr: 'Photo suivante', de: 'Nächstes Foto' },
  fotos_todas:       { es: 'Ver las {n} fotos', en: 'See all {n} photos', pt: 'Ver as {n} fotos', fr: 'Voir les {n} photos', de: 'Alle {n} Fotos ansehen' },
  volver:            { es: 'Volver', en: 'Back', pt: 'Voltar', fr: 'Retour', de: 'Zurück' },
  inicio:            { es: 'Inicio', en: 'Home', pt: 'Início', fr: 'Accueil', de: 'Start' },
  cuando_llegas:     { es: '¿Cuándo llegás?', en: 'When do you arrive?', pt: 'Quando chega?', fr: 'Quand arrivez-vous ?', de: 'Wann kommen Sie an?' },
  con_quien:         { es: '¿Con quién venís?', en: 'Who is coming?', pt: 'Com quem vem?', fr: 'Avec qui venez-vous ?', de: 'Mit wem reisen Sie?' },
  que_te_mueve:      { es: '¿Qué te mueve?', en: 'What moves you?', pt: 'O que te move?', fr: 'Qu’est-ce qui vous motive ?', de: 'Was begeistert Sie?' },
  tu_correo:         { es: 'Tu correo o WhatsApp', en: 'Your email or WhatsApp', pt: 'Seu e-mail ou WhatsApp', fr: 'Votre e-mail ou WhatsApp', de: 'E-Mail oder WhatsApp' },
  ver_itinerario:    { es: 'Ver mi itinerario', en: 'See my itinerary', pt: 'Ver meu roteiro', fr: 'Voir mon itinéraire', de: 'Meine Route ansehen' },
  sin_costo:         { es: 'Te lo mandamos por correo o WhatsApp. Sin costo.', en: 'We send it by email or WhatsApp. Free.', pt: 'Enviamos por e-mail ou WhatsApp. Grátis.', fr: 'Envoyé par e-mail ou WhatsApp. Gratuit.', de: 'Per E-Mail oder WhatsApp. Kostenlos.' },
  gracias:           { es: '¡Listo! Te escribimos pronto.', en: 'Done! We will write to you soon.', pt: 'Pronto! Escrevemos em breve.', fr: 'C’est fait ! Nous vous écrirons bientôt.', de: 'Fertig! Wir melden uns bald.' },
  concierge_boton:   { es: 'Preguntale a alguien de aquí', en: 'Ask a local', pt: 'Pergunte a alguém daqui', fr: 'Demandez à quelqu’un d’ici', de: 'Frag jemanden von hier' },
  concierge_titulo:  { es: 'Preguntanos lo que quieras', en: 'Ask us anything', pt: 'Pergunte o que quiser', fr: 'Posez-nous vos questions', de: 'Frag uns alles' },
  /* ⚠️ NO DICE «soy del equipo local». Lo decía, y era una afirmación falsa
     dicha por una IA a una persona que no tiene forma de comprobarla. Quien
     contesta se presenta en el encabezado, con su nombre y su cargo; el saludo
     sirve para arrancar la conversación, no para fingir. Igual de cálido, y
     además útil, que es lo que de verdad retiene a alguien. */
  concierge_saludo:  { es: '¡Hola! Conozco la zona al detalle: tours, hoteles, cómo moverse y qué conviene reservar antes. ¿Qué querés saber de tu viaje?', en: 'Hi! I know the area inside out: tours, hotels, getting around and what is worth booking ahead. What would you like to know about your trip?', pt: 'Olá! Conheço a região em detalhe: tours, hotéis, como se locomover e o que vale reservar antes. O que você quer saber sobre a sua viagem?', fr: 'Bonjour ! Je connais la région en détail : excursions, hôtels, déplacements et ce qu’il vaut mieux réserver à l’avance. Que voulez-vous savoir sur votre voyage ?', de: 'Hallo! Ich kenne die Region genau: Touren, Hotels, Anfahrt und was man besser vorab bucht. Was möchtest du über deine Reise wissen?' },
  concierge_escribe: { es: 'Escribí tu pregunta…', en: 'Type your question…', pt: 'Escreva sua pergunta…', fr: 'Écrivez votre question…', de: 'Schreib deine Frage…' },
  concierge_enviar:  { es: 'Enviar', en: 'Send', pt: 'Enviar', fr: 'Envoyer', de: 'Senden' },
  concierge_humano:  { es: 'Una persona del equipo sigue esta conversación.', en: 'A member of our team is on this conversation.', pt: 'Uma pessoa da equipe acompanha esta conversa.', fr: 'Une personne de l’équipe suit cette conversation.', de: 'Jemand aus dem Team übernimmt dieses Gespräch.' },
  concierge_error:   { es: 'No pude responder ahora. Probá de nuevo en un momento.', en: 'I could not answer right now. Please try again in a moment.', pt: 'Não consegui responder agora. Tente de novo em instantes.', fr: 'Je n’ai pas pu répondre. Réessayez dans un instant.', de: 'Ich konnte gerade nicht antworten. Versuch es gleich noch einmal.' },
  /* ---- El agente que se asoma solo ----
     ⚠️ `concierge_cargo` es el respaldo del respaldo: el cargo sale de la base
     (`dst_agente.cargo`), pero si alguien lo deja vacío, esto es lo que se
     muestra. Lo que no se hace nunca es ocultarlo. */
  concierge_cargo:   { es: 'Asistente virtual', en: 'Virtual assistant', pt: 'Assistente virtual', fr: 'Assistant virtuel', de: 'Virtuelle Assistenz' },
  concierge_enlinea: { es: 'Responde al instante', en: 'Replies instantly', pt: 'Responde na hora', fr: 'Répond instantanément', de: 'Antwortet sofort' },
  concierge_gancho:  { es: '¿Te armo el plan de tu viaje? Preguntame lo que sea.', en: 'Want me to plan your trip? Ask me anything.', pt: 'Quer que eu monte o seu roteiro? Pergunte o que quiser.', fr: 'Je vous prépare votre itinéraire ? Demandez-moi ce que vous voulez.', de: 'Soll ich deine Reise planen? Frag mich alles.' },
  concierge_gancho_no: { es: 'Cerrar este aviso', en: 'Dismiss', pt: 'Fechar este aviso', fr: 'Fermer cet avis', de: 'Hinweis schließen' },
  concierge_escribiendo: { es: 'está escribiendo', en: 'is typing', pt: 'está a escrever', fr: 'est en train d’écrire', de: 'schreibt' },
  plan_dia:          { es: 'Día', en: 'Day', pt: 'Dia', fr: 'Jour', de: 'Tag' },
  plan_consejos:     { es: 'Consejos prácticos', en: 'Practical tips', pt: 'Dicas práticas', fr: 'Conseils pratiques', de: 'Praktische Tipps' },
  plan_estimado:     { es: 'Estimado por persona', en: 'Estimate per person', pt: 'Estimativa por pessoa', fr: 'Estimation par personne', de: 'Schätzung pro Person' },
  plan_reservar:     { es: 'Reservá con el equipo', en: 'Book with our team', pt: 'Reserve com a equipe', fr: 'Réservez avec l’équipe', de: 'Mit dem Team buchen' },
  plan_ajustar:      { es: '¿Querés cambiar algo? Escribinos y lo ajustamos.', en: 'Want to change something? Message us and we will adjust it.', pt: 'Quer mudar algo? Fale conosco e ajustamos.', fr: 'Envie de changer quelque chose ? Écrivez-nous.', de: 'Möchtest du etwas ändern? Schreib uns.' },
  /* La primera línea del mensaje cuando el botón del plan cae a WhatsApp o al
     correo. Sin esto el correo le llega al equipo con un título y un enlace
     pelados, y nadie sabe qué quiere quien escribió. */
  plan_escribimos:   { es: 'Hola, me interesa este plan:', en: 'Hi, I am interested in this plan:', pt: 'Olá, tenho interesse neste plano:', fr: 'Bonjour, ce plan m’intéresse :', de: 'Hallo, dieser Plan interessiert mich:' },
  plan_ver_ficha:    { es: 'Ver ficha', en: 'See details', pt: 'Ver ficha', fr: 'Voir la fiche', de: 'Details ansehen' },
  momento_manana:    { es: 'Mañana', en: 'Morning', pt: 'Manhã', fr: 'Matin', de: 'Morgen' },
  momento_mediodia:  { es: 'Mediodía', en: 'Midday', pt: 'Meio-dia', fr: 'Midi', de: 'Mittag' },
  momento_tarde:     { es: 'Tarde', en: 'Afternoon', pt: 'Tarde', fr: 'Après-midi', de: 'Nachmittag' },
  momento_noche:     { es: 'Noche', en: 'Evening', pt: 'Noite', fr: 'Soir', de: 'Abend' },
  empecemos:         { es: 'Empecemos', en: 'Let us start', pt: 'Vamos começar', fr: 'Commençons', de: 'Los geht es' },
  armar_itinerario:  { es: 'Armar mi itinerario', en: 'Build my itinerary', pt: 'Montar meu roteiro', fr: 'Créer mon itinéraire', de: 'Route erstellen' },
  tu_viaje_a:        { es: 'Tu viaje a', en: 'Your trip to', pt: 'Sua viagem a', fr: 'Votre voyage à', de: 'Ihre Reise nach' },
  en_60:             { es: 'en 60 segundos', en: 'in 60 seconds', pt: 'em 60 segundos', fr: 'en 60 secondes', de: 'in 60 Sekunden' },
  /* El mismo titular cuando el destino arma los itinerarios A MANO. Pedido por
     Tony: «si se escoge manual debes cambiar el texto que sale en home que se
     envía automático». Prometer 60 segundos cuando lo escribe una persona es
     mentir en lo primero que se lee — y además «a mano» vende mejor que
     «automático» para un destino chico: no es un robot, es alguien que vive
     ahí. Ver lib/itinerario-modo.ts. */
  armado_a_mano:     { es: 'armado a mano', en: 'planned by hand', pt: 'montado à mão', fr: 'conçu à la main', de: 'von Hand geplant' },
  planifica:         { es: 'Planificá', en: 'Plan', pt: 'Planeje', fr: 'Planifiez', de: 'Planen' },
  comer:             { es: 'Comer', en: 'Eat', pt: 'Comer', fr: 'Manger', de: 'Essen' },
  int_termales:      { es: 'Termales', en: 'Hot springs', pt: 'Termas', fr: 'Sources chaudes', de: 'Thermalquellen' },
  int_rafting:       { es: 'Rafting', en: 'Rafting', pt: 'Rafting', fr: 'Rafting', de: 'Rafting' },
  int_naturaleza:    { es: 'Naturaleza', en: 'Nature', pt: 'Natureza', fr: 'Nature', de: 'Natur' },
  int_bienestar:     { es: 'Bienestar', en: 'Wellness', pt: 'Bem-estar', fr: 'Bien-être', de: 'Wellness' },
  int_ciclismo:      { es: 'Ciclismo', en: 'Cycling', pt: 'Ciclismo', fr: 'Vélo', de: 'Radfahren' },
  int_comida:        { es: 'Comida', en: 'Food', pt: 'Comida', fr: 'Cuisine', de: 'Essen' },
  int_aventura:      { es: 'Aventura', en: 'Adventure', pt: 'Aventura', fr: 'Aventure', de: 'Abenteuer' },
  int_fauna:         { es: 'Fauna', en: 'Wildlife', pt: 'Fauna', fr: 'Faune', de: 'Tierwelt' },
  te_espera:         { es: 'te espera', en: 'is waiting', pt: 'te espera', fr: 'vous attend', de: 'wartet auf Sie' },
  desliza:           { es: 'Deslizá', en: 'Scroll', pt: 'Deslize', fr: 'Faites défiler', de: 'Scrollen' },
  nadie_se_salta:    { es: 'Lo que nadie se salta', en: 'What no one skips', pt: 'O que ninguém pula', fr: 'Ce que personne ne manque', de: 'Was niemand auslässt' },
  de_hostal_a_villa: { es: 'De hostal a villa privada', en: 'From hostel to private villa', pt: 'De hostel a villa privada', fr: 'De l auberge à la villa privée', de: 'Vom Hostel zur privaten Villa' },
  /* El titular de la tira de comer en la portada. Antes esa tira repetía la
     misma palabra dos veces —rótulo «Comer y beber», titular «Comer y
     beber»— mientras sus dos hermanas sí tenían uno. Con el rótulo ya en
     «Restaurantes» la repetición se notaba más. Mismo molde que
     `de_hostal_a_villa`: los dos extremos de lo que hay. Y es cierto: en el
     directorio están los casados de Comida típica y el Kappa Sushi.
     «Casado» se queda sin traducir en todos los idiomas a propósito: es el
     nombre del plato y las guías de viaje lo usan así. */
  del_casado_al_sushi: { es: 'Del casado al sushi', en: 'From casado to sushi', pt: 'Do casado ao sushi', fr: 'Du casado au sushi', de: 'Vom Casado bis Sushi' },
  en_60_segundos:    { es: 'Tu viaje, en 60 segundos', en: 'Your trip, in 60 seconds', pt: 'Sua viagem, em 60 segundos', fr: 'Votre voyage, en 60 secondes', de: 'Ihre Reise, in 60 Sekunden' },
  plan_explica:      { es: 'Contanos cuándo venís, con quién y qué te gusta. Te armamos el itinerario día por día, con horarios que sí calzan y precios reales.', en: 'Tell us when you are coming, with whom and what you like. We build your day-by-day itinerary, with timings that actually work and real prices.', pt: 'Conte quando vem, com quem e do que gosta. Montamos seu roteiro dia a dia, com horários que funcionam e preços reais.', fr: 'Dites-nous quand vous venez, avec qui et ce que vous aimez. Nous construisons votre itinéraire jour par jour, avec des horaires réalistes et de vrais prix.', de: 'Sagen Sie uns wann, mit wem und was Sie mögen. Wir bauen Ihre Route Tag für Tag, mit Zeiten die passen und echten Preisen.' },
  paso_1:            { es: 'Decinos tus fechas y con quién viajás', en: 'Tell us your dates and who travels with you', pt: 'Diga suas datas e com quem viaja', fr: 'Donnez vos dates et vos compagnons', de: 'Nennen Sie Daten und Begleitung' },
  paso_2:            { es: 'Elegí lo que te mueve', en: 'Pick what moves you', pt: 'Escolha o que te move', fr: 'Choisissez ce qui vous motive', de: 'Wählen Sie was Sie begeistert' },
  paso_3:            { es: 'Recibí tu itinerario y reservá lo que quieras', en: 'Get your itinerary and book what you want', pt: 'Receba seu roteiro e reserve o que quiser', fr: 'Recevez votre itinéraire et réservez', de: 'Route erhalten und buchen' },
  negocios_dir:      { es: 'Negocios en el directorio', en: 'Businesses listed', pt: 'Negócios no diretório', fr: 'Établissements référencés', de: 'Einträge im Verzeichnis' },
  categorias_expl:   { es: 'Categorías para explorar', en: 'Categories to explore', pt: 'Categorias para explorar', fr: 'Catégories à explorer', de: 'Kategorien zum Entdecken' },
  idiomas_cuenta:    { es: 'Idiomas', en: 'Languages', pt: 'Idiomas', fr: 'Langues', de: 'Sprachen' },
  gratis_negocios:   { es: 'Gratis para los negocios', en: 'Free for businesses', pt: 'Grátis para os negócios', fr: 'Gratuit pour les établissements', de: 'Kostenlos für Betriebe' },
  naturaleza:        { es: 'Naturaleza', en: 'Nature', pt: 'Natureza', fr: 'Nature', de: 'Natur' },
  naturaleza_lema:   { es: 'Conectate con lo esencial.', en: 'Connect with what matters.', pt: 'Conecte-se com o essencial.', fr: 'Reconnectez-vous à l essentiel.', de: 'Zurück zum Wesentlichen.' },
  aventura:          { es: 'Aventura', en: 'Adventure', pt: 'Aventura', fr: 'Aventure', de: 'Abenteuer' },
  aventura_lema:     { es: 'Explorá sin límites.', en: 'Explore without limits.', pt: 'Explore sem limites.', fr: 'Explorez sans limites.', de: 'Grenzenlos entdecken.' },
  sostenibilidad:    { es: 'Sostenibilidad', en: 'Sustainability', pt: 'Sustentabilidade', fr: 'Durabilité', de: 'Nachhaltigkeit' },
  sostenibilidad_lema:{ es: 'Viajá hoy, cuidá mañana.', en: 'Travel today, protect tomorrow.', pt: 'Viaje hoje, cuide do amanhã.', fr: 'Voyagez aujourd hui, préservez demain.', de: 'Heute reisen, morgen bewahren.' },
  comunidad:         { es: 'Comunidad', en: 'Community', pt: 'Comunidade', fr: 'Communauté', de: 'Gemeinschaft' },
  comunidad_lema:    { es: 'Compartimos la misma pasión.', en: 'We share the same passion.', pt: 'Compartilhamos a mesma paixão.', fr: 'Nous partageons la même passion.', de: 'Uns verbindet dieselbe Leidenschaft.' },
  para_negocios:     { es: 'Para negocios de acá', en: 'For local businesses', pt: 'Para negócios locais', fr: 'Pour les établissements locaux', de: 'Für örtliche Betriebe' },
  tu_negocio:        { es: 'Tu negocio, encontrado', en: 'Your business, found', pt: 'Seu negócio, encontrado', fr: 'Votre établissement, trouvé', de: 'Ihr Betrieb, gefunden' },
  negocio_explica:   { es: 'Tu ficha es gratis: corregís tus datos, respondés reseñas y subís tus fotos.', en: 'Your listing is free: fix your details, answer reviews and upload your photos.', pt: 'Sua ficha é grátis: corrija seus dados, responda avaliações e envie fotos.', fr: 'Votre fiche est gratuite : corrigez vos données, répondez aux avis et ajoutez vos photos.', de: 'Ihr Eintrag ist kostenlos: Daten korrigieren, Bewertungen beantworten, Fotos hochladen.' },
  sumar_negocio:     { es: 'Sumar mi negocio, gratis', en: 'Add my business, free', pt: 'Adicionar meu negócio, grátis', fr: 'Ajouter mon établissement, gratuit', de: 'Betrieb eintragen, kostenlos' },
  pareja:            { es: 'Pareja', en: 'Couple', pt: 'Casal', fr: 'En couple', de: 'Paar' },
  familia:           { es: 'Familia', en: 'Family', pt: 'Família', fr: 'Famille', de: 'Familie' },
  amigos:            { es: 'Amigos', en: 'Friends', pt: 'Amigos', fr: 'Amis', de: 'Freunde' },
  solo:              { es: 'Solo', en: 'Solo', pt: 'Sozinho', fr: 'Seul', de: 'Allein' },

  /* ---- Sumar mi negocio (el dueño carga su propia ficha) ----
     ⚠️ pt, fr y de todavía repiten el inglés: son ~28 frases y traducirlas a
     máquina para ponerlas en un sitio en línea se nota. Quedan pendientes de
     traducción de verdad; mientras tanto, inglés es mejor que español para
     quien no habla ninguno de los dos. */
  sumar_titulo:        { es: 'Sumá tu negocio a {destino}', en: 'Add your business to {destino}', pt: 'Add your business to {destino}', fr: 'Add your business to {destino}', de: 'Add your business to {destino}' },
  sumar_bajada:        { es: 'Tu ficha es gratis. Cargala vos, corregí tus datos cuando cambien y respondé las reseñas de quien te visita.', en: 'Your listing is free. Fill it in yourself, keep your details current and reply to the reviews your visitors leave.', pt: 'Your listing is free. Fill it in yourself, keep your details current and reply to the reviews your visitors leave.', fr: 'Your listing is free. Fill it in yourself, keep your details current and reply to the reviews your visitors leave.', de: 'Your listing is free. Fill it in yourself, keep your details current and reply to the reviews your visitors leave.' },
  sumar_promesa_1:     { es: 'Gratis, sin plazo y sin tarjeta.', en: 'Free, no deadline, no card.', pt: 'Free, no deadline, no card.', fr: 'Free, no deadline, no card.', de: 'Free, no deadline, no card.' },
  sumar_promesa_2:     { es: 'Lo que escribís lo cambiás vos cuando querrás.', en: 'What you write, you change whenever you want.', pt: 'What you write, you change whenever you want.', fr: 'What you write, you change whenever you want.', de: 'What you write, you change whenever you want.' },
  sumar_promesa_3:     { es: 'Tu ficha se ve en los cinco idiomas del sitio.', en: 'Your listing shows in all five languages of the site.', pt: 'Your listing shows in all five languages of the site.', fr: 'Your listing shows in all five languages of the site.', de: 'Your listing shows in all five languages of the site.' },
  sumar_ya_tenes:      { es: 'Ya tenés {n} negocio(s) cargado(s).', en: 'You already have {n} business(es).', pt: 'You already have {n} business(es).', fr: 'You already have {n} business(es).', de: 'You already have {n} business(es).' },
  sumar_ir_al_panel:   { es: 'Ir a mis negocios', en: 'Go to my businesses', pt: 'Go to my businesses', fr: 'Go to my businesses', de: 'Go to my businesses' },
  sumar_paso_cuenta:   { es: 'Tu cuenta', en: 'Your account', pt: 'Your account', fr: 'Your account', de: 'Your account' },
  sumar_paso_negocio:  { es: 'Tu negocio', en: 'Your business', pt: 'Your business', fr: 'Your business', de: 'Your business' },
  sumar_crear_cuenta:  { es: 'Crear cuenta', en: 'Create account', pt: 'Create account', fr: 'Create account', de: 'Create account' },
  sumar_ya_tengo:      { es: 'Ya tengo cuenta', en: 'I already have one', pt: 'I already have one', fr: 'I already have one', de: 'I already have one' },
  sumar_entrar:        { es: 'Entrar', en: 'Sign in', pt: 'Sign in', fr: 'Sign in', de: 'Sign in' },
  /* El paso 3: las fotos, antes de soltarlo. Despues nadie vuelve. */
  sumar_paso_fotos:    { es: 'Tus fotos', en: 'Your photos', pt: 'Suas fotos', fr: 'Vos photos', de: 'Deine Fotos' },
  sumar_listo_titulo:  { es: '¡Listo! Tu negocio quedó cargado.', en: 'Done. Your business is in.', pt: 'Pronto! Seu negócio foi cadastrado.', fr: 'C’est fait, votre établissement est enregistré.', de: 'Fertig! Dein Betrieb ist eingetragen.' },
  sumar_listo_fotos:   { es: 'Falta lo que más pesa: las fotos. Una ficha con fotos se mira mucho más que una sin, y toma un minuto. Subílas ahora y ya quedás.', en: 'One thing left, and it is the one that matters: photos. A listing with photos gets far more looks, and it takes a minute. Add them now and you are done.', pt: 'Falta o que mais pesa: as fotos. Uma ficha com fotos é muito mais vista, e leva um minuto. Envie agora e pronto.', fr: 'Il ne reste que l’essentiel : les photos. Une fiche avec photos est bien plus consultée, et cela prend une minute.', de: 'Es fehlt das Wichtigste: Fotos. Ein Eintrag mit Fotos wird viel öfter angesehen, und es dauert eine Minute.' },
  sumar_listo_panel:   { es: 'Listo, ir a mi panel', en: 'Done, go to my panel', pt: 'Pronto, ir ao meu painel', fr: 'Terminé, aller à mon espace', de: 'Fertig, zu meinem Bereich' },
  sumar_fotos_despues: { es: 'Las subo después', en: 'I’ll add them later', pt: 'Envio depois', fr: 'Je les ajouterai plus tard', de: 'Später hochladen' },
  sumar_olvide:        { es: '¿Olvidaste tu contraseña?', en: 'Forgot your password?', pt: 'Esqueceu a sua senha?', fr: 'Mot de passe oublié ?', de: 'Passwort vergessen?' },
  sumar_olvide_ayuda:  { es: 'Poné tu correo y te mandamos un enlace para escribir una contraseña nueva.', en: 'Enter your email and we’ll send you a link to set a new password.', pt: 'Digite o seu e-mail e enviamos um link para criar uma nova senha.', fr: 'Saisissez votre e-mail et nous vous enverrons un lien pour choisir un nouveau mot de passe.', de: 'Gib deine E-Mail-Adresse ein und wir senden dir einen Link für ein neues Passwort.' },
  sumar_mandar_enlace: { es: 'Mandarme el enlace', en: 'Send me the link', pt: 'Enviar o link', fr: 'Envoyer le lien', de: 'Link senden' },
  sumar_volver_entrar: { es: 'Volver a entrar con contraseña', en: 'Back to signing in with a password', pt: 'Voltar a entrar com senha', fr: 'Revenir à la connexion par mot de passe', de: 'Zurück zur Anmeldung mit Passwort' },
  sumar_tu_nombre:     { es: 'Tu nombre', en: 'Your name', pt: 'Your name', fr: 'Your name', de: 'Your name' },
  sumar_tu_correo:     { es: 'Tu correo', en: 'Your email', pt: 'Your email', fr: 'Your email', de: 'Your email' },
  sumar_tu_clave:      { es: 'Tu contraseña', en: 'Your password', pt: 'Your password', fr: 'Your password', de: 'Your password' },
  sumar_tu_telefono:   { es: 'Tu teléfono', en: 'Your phone', pt: 'Your phone', fr: 'Your phone', de: 'Your phone' },
  sumar_clave_minimo:  { es: 'Mínimo 8 caracteres.', en: 'At least 8 characters.', pt: 'At least 8 characters.', fr: 'At least 8 characters.', de: 'At least 8 characters.' },
  sumar_enviando:      { es: 'Enviando…', en: 'Sending…', pt: 'Sending…', fr: 'Sending…', de: 'Sending…' },
  sumar_entraste_como: { es: 'Entraste como', en: 'Signed in as', pt: 'Signed in as', fr: 'Signed in as', de: 'Signed in as' },
  sumar_ya_existe:     { es: 'Ojo: ya hay fichas parecidas en el directorio', en: 'Heads up: there are similar listings already', pt: 'Heads up: there are similar listings already', fr: 'Heads up: there are similar listings already', de: 'Heads up: there are similar listings already' },
  sumar_ya_existe_que_hacer: { es: 'Si alguna de esas es tuya, escribinos en vez de cargarla de nuevo — todavía no se pueden reclamar fichas existentes desde acá. Si el tuyo es otro negocio distinto, seguí.', en: 'If one of those is yours, write to us instead of adding it again — claiming an existing listing is not available here yet. If yours is a different business, go ahead.', pt: 'If one of those is yours, write to us instead of adding it again. If yours is a different business, go ahead.', fr: 'If one of those is yours, write to us instead of adding it again. If yours is a different business, go ahead.', de: 'If one of those is yours, write to us instead of adding it again. If yours is a different business, go ahead.' },
  sumar_es_distinto:   { es: 'El mío es distinto, seguir', en: 'Mine is different, continue', pt: 'Mine is different, continue', fr: 'Mine is different, continue', de: 'Mine is different, continue' },
  sumar_nombre_negocio:{ es: 'Nombre del negocio', en: 'Business name', pt: 'Business name', fr: 'Business name', de: 'Business name' },
  sumar_categoria:     { es: 'Categoría', en: 'Category', pt: 'Category', fr: 'Category', de: 'Category' },
  sumar_elegi:         { es: 'Elegí una', en: 'Pick one', pt: 'Pick one', fr: 'Pick one', de: 'Pick one' },
  sumar_categoria_fija:{ es: 'Después solo la puede cambiar el equipo, para que el directorio no se desordene.', en: 'Only the team can change it later, so the directory stays tidy.', pt: 'Only the team can change it later.', fr: 'Only the team can change it later.', de: 'Only the team can change it later.' },
  sumar_resumen:       { es: 'Resumen', en: 'Summary', pt: 'Summary', fr: 'Summary', de: 'Summary' },
  sumar_resumen_ayuda: { es: 'Una línea. Es lo que se lee en las listas del directorio.', en: 'One line. It is what shows in the directory lists.', pt: 'One line. It is what shows in the directory lists.', fr: 'One line. It is what shows in the directory lists.', de: 'One line. It is what shows in the directory lists.' },
  sumar_telefono:      { es: 'Teléfono', en: 'Phone', pt: 'Phone', fr: 'Phone', de: 'Phone' },
  sumar_correo_negocio:{ es: 'Correo del negocio', en: 'Business email', pt: 'Business email', fr: 'Business email', de: 'Business email' },
  sumar_sitio:         { es: 'Sitio web', en: 'Website', pt: 'Website', fr: 'Website', de: 'Website' },
  sumar_direccion:     { es: 'Dirección', en: 'Address', pt: 'Address', fr: 'Address', de: 'Address' },
  sumar_quien_atiende: { es: '¿Con quién hablamos?', en: 'Who do we talk to?', pt: 'Who do we talk to?', fr: 'Who do we talk to?', de: 'Who do we talk to?' },
  sumar_revision:      { es: 'Tu ficha la revisa el equipo antes de publicarla. Te avisamos cuando esté en línea.', en: 'The team reviews your listing before publishing it. We will let you know when it is live.', pt: 'The team reviews your listing before publishing it.', fr: 'The team reviews your listing before publishing it.', de: 'The team reviews your listing before publishing it.' },
  sumar_enviar:        { es: 'Sumar mi negocio', en: 'Add my business', pt: 'Add my business', fr: 'Add my business', de: 'Add my business' },

  /* ---- El menú de perfil, para quien tiene sesión ---- */
  perfil_mi_cuenta:    { es: 'Mi cuenta', en: 'My account', pt: 'Minha conta', fr: 'Mon compte', de: 'Mein Konto' },
  perfil_mis_negocios: { es: 'Mis negocios', en: 'My businesses', pt: 'Meus negócios', fr: 'Mes établissements', de: 'Meine Betriebe' },
  perfil_sumar_otro:   { es: 'Sumar otro negocio', en: 'Add another business', pt: 'Adicionar outro negócio', fr: 'Ajouter un établissement', de: 'Weiteren Betrieb eintragen' },
  perfil_salir:        { es: 'Salir', en: 'Sign out', pt: 'Sair', fr: 'Se déconnecter', de: 'Abmelden' },

  /* Experiencias armadas: el paquete de varios dias que se consulta, no se compra. */
  experiencias:        { es: 'Experiencias', en: 'Experiences', pt: 'Experiências', fr: 'Expériences', de: 'Reisen' },
  exp_titulo:          { es: 'Viajes ya armados', en: 'Trips we have already put together', pt: 'Viagens já montadas', fr: 'Des voyages déjà composés', de: 'Fertig geplante Reisen' },
  exp_bajada:          { es: 'Hoteles, tours y traslados ya escogidos por gente de acá. Consultás sin compromiso y un asesor te escribe.', en: 'Hotels, tours and transfers chosen by people who live here. Ask with no commitment and an advisor writes back.', pt: 'Hotéis, passeios e transfers escolhidos por quem mora aqui. Consulte sem compromisso e um consultor responde.', fr: 'Hôtels, excursions et transferts choisis par des gens d’ici. Demandez sans engagement, un conseiller vous répond.', de: 'Hotels, Touren und Transfers, ausgewählt von Leuten von hier. Unverbindlich anfragen, ein Berater meldet sich.' },
  exp_desde:           { es: 'Desde', en: 'From', pt: 'A partir de', fr: 'À partir de', de: 'Ab' },
  exp_por_persona:     { es: 'por persona', en: 'per person', pt: 'por pessoa', fr: 'par personne', de: 'pro Person' },
  exp_dias:            { es: 'días', en: 'days', pt: 'dias', fr: 'jours', de: 'Tage' },
  exp_noches:          { es: 'noches', en: 'nights', pt: 'noites', fr: 'nuits', de: 'Nächte' },
  exp_ver:             { es: 'Ver el viaje', en: 'See the trip', pt: 'Ver a viagem', fr: 'Voir le voyage', de: 'Reise ansehen' },
  exp_dia_a_dia:       { es: 'Día a día', en: 'Day by day', pt: 'Dia a dia', fr: 'Jour par jour', de: 'Tag für Tag' },
  exp_dia:             { es: 'Día', en: 'Day', pt: 'Dia', fr: 'Jour', de: 'Tag' },
  exp_incluye:         { es: 'Qué incluye', en: 'What is included', pt: 'O que inclui', fr: 'Ce qui est inclus', de: 'Inbegriffen' },
  exp_no_incluye:      { es: 'Qué no incluye', en: 'What is not included', pt: 'O que não inclui', fr: 'Ce qui n’est pas inclus', de: 'Nicht inbegriffen' },
  exp_consejos:        { es: 'De gente de acá', en: 'From people who live here', pt: 'De quem mora aqui', fr: 'De la part des gens d’ici', de: 'Von Leuten von hier' },
  exp_manana:          { es: 'Mañana', en: 'Morning', pt: 'Manhã', fr: 'Matin', de: 'Vormittag' },
  exp_tarde:           { es: 'Tarde', en: 'Afternoon', pt: 'Tarde', fr: 'Après-midi', de: 'Nachmittag' },
  exp_noche:           { es: 'Noche', en: 'Night', pt: 'Noite', fr: 'Nuit', de: 'Abend' },
  exp_nada:            { es: 'Todavía no hay viajes armados. Escribinos y te armamos uno.', en: 'No trips put together yet. Write to us and we will build you one.', pt: 'Ainda não há viagens montadas. Escreva e montamos uma para você.', fr: 'Pas encore de voyages composés. Écrivez-nous et nous en créons un.', de: 'Noch keine fertigen Reisen. Schreib uns, wir stellen eine zusammen.' },

  /* La consulta. El texto importa: deja claro que NO es una compra. */
  exp_consultar:       { es: 'Consultar este viaje', en: 'Ask about this trip', pt: 'Consultar esta viagem', fr: 'Demander ce voyage', de: 'Reise anfragen' },
  exp_sin_compromiso:  { es: 'Esto no es una compra ni reserva nada: es una consulta. Un asesor revisa fechas y disponibilidad real y te escribe con el precio firme.', en: 'This is not a purchase and books nothing: it is an enquiry. An advisor checks real dates and availability and writes back with a firm price.', pt: 'Isto não é uma compra nem reserva nada: é uma consulta. Um consultor verifica datas e disponibilidade real e responde com o preço firme.', fr: 'Ceci n’est ni un achat ni une réservation: c’est une demande. Un conseiller vérifie les dates et la disponibilité réelle et vous écrit avec le prix ferme.', de: 'Das ist kein Kauf und bucht nichts: es ist eine Anfrage. Ein Berater prüft Termine und echte Verfügbarkeit und meldet sich mit dem festen Preis.' },
  exp_cuando:          { es: '¿Para cuándo?', en: 'For when?', pt: 'Para quando?', fr: 'Pour quand ?', de: 'Für wann?' },
  exp_cuantos:         { es: '¿Cuántos van?', en: 'How many of you?', pt: 'Quantos vão?', fr: 'Combien êtes-vous ?', de: 'Wie viele seid ihr?' },
  exp_tu_nombre:       { es: 'Tu nombre', en: 'Your name', pt: 'Seu nome', fr: 'Votre nom', de: 'Dein Name' },
  exp_tu_correo:       { es: 'Tu correo', en: 'Your email', pt: 'Seu e-mail', fr: 'Votre e-mail', de: 'Deine E-Mail' },
  exp_tu_whatsapp:     { es: 'WhatsApp (opcional)', en: 'WhatsApp (optional)', pt: 'WhatsApp (opcional)', fr: 'WhatsApp (facultatif)', de: 'WhatsApp (optional)' },
  exp_tu_mensaje:      { es: '¿Algo que debamos saber?', en: 'Anything we should know?', pt: 'Algo que devamos saber?', fr: 'Quelque chose à savoir ?', de: 'Sollen wir etwas wissen?' },
  exp_enviar:          { es: 'Que me escriba un asesor', en: 'Have an advisor write to me', pt: 'Quero que um consultor me escreva', fr: 'Qu’un conseiller m’écrive', de: 'Berater soll mir schreiben' },
  exp_enviando:        { es: 'Mandando…', en: 'Sending…', pt: 'Enviando…', fr: 'Envoi…', de: 'Senden…' },
  exp_gracias:         { es: '¡Listo! Te escribimos dentro de 24 horas con fechas y precio firme.', en: 'Done. We write back within 24 hours with dates and a firm price.', pt: 'Pronto! Respondemos em até 24 horas com datas e preço firme.', fr: 'C’est fait ! Nous répondons sous 24 heures avec les dates et le prix ferme.', de: 'Fertig! Wir melden uns innerhalb von 24 Stunden mit Terminen und festem Preis.' },
  exp_falta_contacto:  { es: 'Dejanos un correo o un WhatsApp, si no no te podemos contestar.', en: 'Leave an email or a WhatsApp, otherwise we cannot reply.', pt: 'Deixe um e-mail ou WhatsApp, senão não podemos responder.', fr: 'Laissez un e-mail ou un WhatsApp, sinon nous ne pouvons pas répondre.', de: 'Hinterlass eine E-Mail oder WhatsApp, sonst können wir nicht antworten.' },
  exp_fallo:           { es: 'No se pudo mandar. Probá de nuevo.', en: 'Could not send. Try again.', pt: 'Não foi possível enviar. Tente de novo.', fr: 'Envoi impossible. Réessayez.', de: 'Konnte nicht gesendet werden. Versuch es erneut.' },
  /* Las tres pestanas y la cabecera grande. */
  exp_tab_general:     { es: 'La experiencia', en: 'Overview', pt: 'A experiência', fr: 'L’expérience', de: 'Überblick' },
  exp_tab_dias:        { es: 'Día a día', en: 'Day by day', pt: 'Dia a dia', fr: 'Jour par jour', de: 'Tag für Tag' },
  exp_tab_lugares:     { es: 'Qué van a ver', en: 'What you will see', pt: 'O que vão ver', fr: 'Ce que vous verrez', de: 'Was ihr seht' },
  exp_hero_donde:      { es: 'Dónde', en: 'Where', pt: 'Onde', fr: 'Où', de: 'Wo' },
  exp_hero_cuanto:     { es: 'Cuánto dura', en: 'How long', pt: 'Duração', fr: 'Durée', de: 'Dauer' },
  exp_hero_desde:      { es: 'Desde', en: 'From', pt: 'A partir de', fr: 'À partir de', de: 'Ab' },
  exp_ideal_para:      { es: 'Ideal para', en: 'Ideal for', pt: 'Ideal para', fr: 'Idéal pour', de: 'Ideal für' },

  /* Por que reservar con nosotros. Van al lado del formulario. */
  exp_conf_1:          { es: 'Gente de acá', en: 'People who live here', pt: 'Gente daqui', fr: 'Des gens d’ici', de: 'Leute von hier' },
  exp_conf_1_det:      { es: 'El viaje lo arma quien conoce los caminos, no un buscador.', en: 'The trip is put together by people who know the roads, not a search engine.', pt: 'A viagem é montada por quem conhece os caminhos, não por um buscador.', fr: 'Le voyage est composé par des gens qui connaissent les routes, pas par un moteur de recherche.', de: 'Die Reise stellen Leute zusammen, die die Wege kennen, keine Suchmaschine.' },
  exp_conf_2:          { es: 'Sin pagar por adelantado', en: 'No upfront payment', pt: 'Sem pagar adiantado', fr: 'Sans payer d’avance', de: 'Keine Vorauszahlung' },
  exp_conf_2_det:      { es: 'Primero confirmamos que hay campo. Después se habla de plata.', en: 'First we confirm there is space. Money comes after that.', pt: 'Primeiro confirmamos que há vaga. Depois se fala de dinheiro.', fr: 'D’abord nous confirmons qu’il y a de la place. L’argent vient après.', de: 'Zuerst bestätigen wir, dass Platz ist. Über Geld reden wir danach.' },
  exp_conf_3:          { es: 'Un asesor, no un robot', en: 'An advisor, not a bot', pt: 'Um consultor, não um robô', fr: 'Un conseiller, pas un robot', de: 'Ein Berater, kein Bot' },
  exp_conf_3_det:      { es: 'La misma persona te acompaña por WhatsApp durante todo el viaje.', en: 'The same person stays with you on WhatsApp for the whole trip.', pt: 'A mesma pessoa acompanha você pelo WhatsApp durante toda a viagem.', fr: 'La même personne vous suit sur WhatsApp pendant tout le voyage.', de: 'Dieselbe Person begleitet dich während der ganzen Reise per WhatsApp.' },
  /* Ver el contacto de un negocio: la ficha se ve, el telefono va tapado. */
  /* El video de la ficha y la oferta premium que lo vende. */
  ver_video:            { es: 'Ver el video', en: 'Watch the video', pt: 'Ver o vídeo', fr: 'Voir la vidéo', de: 'Video ansehen' },
  video_sello:          { es: 'Video', en: 'Video', pt: 'Vídeo', fr: 'Vidéo', de: 'Video' },
  video_titulo:         { es: '{negocio}, por dentro', en: 'Inside {negocio}', pt: '{negocio}, por dentro', fr: '{negocio}, de l’intérieur', de: '{negocio}, von innen' },

  premium_sello:        { es: 'Para tu negocio', en: 'For your business', pt: 'Para o seu negócio', fr: 'Pour votre établissement', de: 'Für deinen Betrieb' },
  premium_titulo:       { es: 'Que tu ficha tenga video', en: 'Put a video on your listing', pt: 'Coloque vídeo na sua ficha', fr: 'Ajoutez une vidéo à votre fiche', de: 'Bring ein Video auf deinen Eintrag' },
  premium_quedan:       { es: 'Quedan {n} cupos a este precio', en: '{n} spots left at this price', pt: 'Restam {n} vagas a este preço', fr: 'Il reste {n} places à ce prix', de: 'Noch {n} Plätze zu diesem Preis' },
  premium_una_vez:      { es: 'pago único', en: 'one-time', pt: 'pagamento único', fr: 'paiement unique', de: 'einmalig' },
  premium_quiero:       { es: 'Lo quiero', en: 'I want it', pt: 'Quero', fr: 'Je le veux', de: 'Ich will es' },
  premium_ver_ejemplo:  { es: 'Ver cómo queda', en: 'See how it looks', pt: 'Ver como fica', fr: 'Voir le résultat', de: 'Ansehen, wie es aussieht' },
  premium_se_acabo:     { es: 'Se acabaron los cupos de lanzamiento. Escribinos igual: siempre hay algo que podemos hacer.', en: 'The launch spots are gone. Write anyway — there is usually something we can do.', pt: 'As vagas de lançamento acabaram. Escreva mesmo assim.', fr: 'Les places de lancement sont épuisées. Écrivez quand même.', de: 'Die Startplätze sind weg. Schreib trotzdem.' },

  /* La pagina de la oferta */
  premium_pagina_titulo:{ es: 'Tu negocio, en video', en: 'Your business, on video', pt: 'Seu negócio, em vídeo', fr: 'Votre établissement, en vidéo', de: 'Dein Betrieb, im Video' },
  premium_pagina_bajada:{ es: 'Seis fotos quietas cuentan una cosa. Verlo moverse cuenta otra. Esto es lo que hace que alguien elija tu lugar y no el de al lado.', en: 'Six still photos say one thing. Seeing the place move says another. This is what makes someone pick you over the place next door.', pt: 'Seis fotos paradas dizem uma coisa. Ver o lugar em movimento diz outra. É isso que faz alguém escolher você.', fr: 'Six photos fixes disent une chose. Voir le lieu en mouvement en dit une autre. C’est ce qui fait choisir votre établissement.', de: 'Sechs Standbilder sagen das eine. Den Ort in Bewegung zu sehen, sagt etwas anderes.' },
  premium_ejemplo_rot:  { es: 'Así queda', en: 'This is how it looks', pt: 'Fica assim', fr: 'Voici le résultat', de: 'So sieht es aus' },
  premium_ejemplo_pie:  { es: 'Una ficha de verdad del directorio, con su video.', en: 'A real listing from the directory, with its video.', pt: 'Uma ficha real do diretório, com o seu vídeo.', fr: 'Une vraie fiche de l’annuaire, avec sa vidéo.', de: 'Ein echter Eintrag aus dem Verzeichnis, mit Video.' },
  premium_hablemos:     { es: 'Escribinos y lo armamos', en: 'Write to us and we’ll set it up', pt: 'Escreva e montamos', fr: 'Écrivez-nous et on s’en occupe', de: 'Schreib uns, wir machen das' },
  premium_como_va:      { es: 'Cómo funciona', en: 'How it works', pt: 'Como funciona', fr: 'Comment ça marche', de: 'So läuft es' },
  premium_paso_1:       { es: 'Nos escribis y coordinamos el día de la filmación.', en: 'You write to us and we agree on a filming day.', pt: 'Você escreve e combinamos o dia da filmagem.', fr: 'Vous nous écrivez et nous fixons le jour du tournage.', de: 'Du schreibst uns und wir machen einen Drehtag aus.' },
  premium_paso_2:       { es: 'Vamos a tu negocio y filmamos. Un par de horas, sin cerrar.', en: 'We come to your place and film. A couple of hours, without closing.', pt: 'Vamos ao seu negócio e filmamos. Umas duas horas, sem fechar.', fr: 'Nous venons filmer sur place. Deux heures, sans fermer.', de: 'Wir kommen zu dir und drehen. Ein paar Stunden, ohne zu schließen.' },
  premium_paso_3:       { es: 'En una semana lo tenés en tu ficha y las historias en tus redes.', en: 'Within a week it is on your listing and the stories are on your social media.', pt: 'Em uma semana está na sua ficha e as histórias nas suas redes.', fr: 'En une semaine, c’est sur votre fiche et les stories sur vos réseaux.', de: 'In einer Woche ist es auf deinem Eintrag und die Stories sind online.' },
  premium_sin_pago:     { es: 'Esto no cobra nada ahora: nos escribís, lo conversamos y después se arregla el pago.', en: 'This charges nothing now: you write, we talk it through, and payment comes after.', pt: 'Isto não cobra nada agora: você escreve, conversamos e o pagamento vem depois.', fr: 'Rien n’est facturé maintenant : vous écrivez, on en parle, le paiement vient après.', de: 'Hier wird nichts berechnet: du schreibst, wir reden, die Zahlung kommt danach.' },
  sumar_telefono_porque: { es: 'Obligatorio: es lo primero que busca quien quiere ir.', en: 'Required: it is the first thing someone looking to visit wants.', pt: 'Obrigatório: é a primeira coisa que procura quem quer ir.', fr: 'Obligatoire : c’est la première chose que cherche un visiteur.', de: 'Pflicht: das Erste, wonach jemand sucht, der kommen will.' },
  /* El blog y el pie con todas las categorias. */
  blog:                 { es: 'Blog', en: 'Blog', pt: 'Blog', fr: 'Blog', de: 'Blog' },
  blog_titulo:          { es: 'Guías de {destino}', en: 'Guides to {destino}', pt: 'Guias de {destino}', fr: 'Guides de {destino}', de: 'Reisetipps für {destino}' },
  blog_bajada:          { es: 'Lo que hay que saber antes de venir, escrito por gente que vive acá. Sin relleno y sin copiar lo que dice todo el mundo.', en: 'What to know before you come, written by people who live here. No filler, and not a copy of what everyone else says.', pt: 'O que saber antes de vir, escrito por quem mora aqui. Sem enrolação.', fr: 'Ce qu’il faut savoir avant de venir, écrit par des gens d’ici. Sans remplissage.', de: 'Was du vor der Reise wissen solltest, geschrieben von Leuten von hier.' },
  blog_vacio:           { es: 'Todavía no hay artículos.', en: 'No articles yet.', pt: 'Ainda não há artigos.', fr: 'Pas encore d’articles.', de: 'Noch keine Artikel.' },
  blog_seguir:          { es: 'Seguir leyendo', en: 'Keep reading', pt: 'Continue lendo', fr: 'Continuer la lecture', de: 'Weiterlesen' },
  menu_idioma:          { es: 'Idioma', en: 'Language', pt: 'Idioma', fr: 'Langue', de: 'Sprache' },
  sumar_boton:          { es: 'Sumá tu negocio', en: 'Add your business', pt: 'Cadastre seu negócio', fr: 'Ajoutez votre établissement', de: 'Betrieb eintragen' },
  /* Los destacados: lo que se compra con el plan premium. */
  destacado_cintillo:   { es: 'Destacado', en: 'Featured', pt: 'Destaque', fr: 'En vedette', de: 'Empfohlen' },
  destacados_sello:     { es: 'Recomendados', en: 'Recommended', pt: 'Recomendados', fr: 'Recommandés', de: 'Empfohlen' },
  destacados_titulo:    { es: 'Los que no te podés perder', en: 'The ones not to miss', pt: 'Os que não pode perder', fr: 'Ceux à ne pas manquer', de: 'Die darfst du nicht verpassen' },
  destacados_bajada:    { es: 'Lugares que valen el viaje, elegidos uno por uno.', en: 'Places worth the trip, picked one by one.', pt: 'Lugares que valem a viagem, escolhidos um a um.', fr: 'Des lieux qui valent le détour, choisis un par un.', de: 'Orte, die die Reise wert sind — einzeln ausgewählt.' },
  /* La rifa. Lo que se ve en el aviso y en la pagina; lo que cambia por
     sorteo (titulo, premio, fechas, bases) sale de la base, no de aqui. */
  sorteo_gran:          { es: 'Gran rifa', en: 'Big giveaway', pt: 'Grande sorteio', fr: 'Grand jeu-concours', de: 'Großes Gewinnspiel' },
  sorteo_valorada:      { es: 'Ganá una experiencia de', en: 'Win an experience worth', pt: 'Ganhe uma experiência de', fr: 'Gagnez une expérience de', de: 'Gewinne ein Erlebnis im Wert von' },
  sorteo_sello:         { es: 'Sorteo', en: 'Giveaway', pt: 'Sorteio', fr: 'Jeu-concours', de: 'Gewinnspiel' },
  sorteo_nombre:        { es: 'Tu nombre', en: 'Your name', pt: 'Seu nome', fr: 'Votre nom', de: 'Dein Name' },
  sorteo_correo:        { es: 'Tu correo', en: 'Your email', pt: 'Seu e-mail', fr: 'Votre e-mail', de: 'Deine E-Mail' },
  sorteo_whatsapp:      { es: 'Tu WhatsApp', en: 'Your WhatsApp', pt: 'Seu WhatsApp', fr: 'Votre WhatsApp', de: 'Dein WhatsApp' },
  opcional:             { es: 'opcional', en: 'optional', pt: 'opcional', fr: 'facultatif', de: 'optional' },
  sorteo_whatsapp_por_que: { es: 'Para avisarte de una si ganas. Falta tiempo y los correos se pierden.', en: 'So we can reach you right away if you win. It is a long wait and emails get lost.', pt: 'Para avisar na hora se voce ganhar. Falta tempo e e-mails se perdem.', fr: "Pour vous prevenir aussitot si vous gagnez : l'attente est longue et les e-mails se perdent.", de: 'Damit wir dich sofort erreichen, wenn du gewinnst \u2014 E-Mails gehen unterwegs verloren.' },
  sorteo_acepto:        { es: 'Acepto las', en: 'I accept the', pt: 'Aceito as', fr: "J'accepte le", de: 'Ich akzeptiere die' },
  sorteo_bases:         { es: 'bases del sorteo', en: 'giveaway terms', pt: 'regras do sorteio', fr: 'reglement du jeu', de: 'Teilnahmebedingungen' },
  sorteo_participar:    { es: 'Quiero participar', en: 'Count me in', pt: 'Quero participar', fr: 'Je participe', de: 'Ich mache mit' },
  sorteo_enviando:      { es: 'Apuntandote\u2026', en: 'Signing you up\u2026', pt: 'Inscrevendo\u2026', fr: 'Inscription\u2026', de: 'Wird eingetragen\u2026' },
  sorteo_gratis:        { es: 'Participar es gratis. No hay que comprar nada.', en: 'Free to enter. No purchase necessary.', pt: 'Participar e gratis. Nao precisa comprar nada.', fr: 'Participation gratuite, sans obligation d\u2019achat.', de: 'Teilnahme kostenlos. Kein Kauf notig.' },
  sorteo_adentro:       { es: '\u00a1Ya estas adentro!', en: 'You are in!', pt: 'Voce esta dentro!', fr: 'Vous participez !', de: 'Du bist dabei!' },
  sorteo_ya_estabas:    { es: 'Ya estabas adentro', en: 'You were already in', pt: 'Voce ja estava dentro', fr: 'Vous participiez deja', de: 'Du warst schon dabei' },
  /* La pregunta de intereses va en la pantalla de «ya estas adentro», NO en
     el formulario: el propio FormularioSorteo.tsx advierte que «cada campo que
     se agrega cuesta participantes». Preguntando despues no cuesta ninguno,
     porque la persona ya quedo apuntada. Ver app/api/sorteo/intereses. */
  sorteo_una_mas:       { es: 'Una cosa mas, y es opcional', en: 'One more thing, and it is optional', pt: 'Mais uma coisa, e e opcional', fr: 'Encore une chose, et c’est optionnel', de: 'Noch eine Sache, und sie ist freiwillig' },
  sorteo_para_que:      { es: 'Marca lo que te gusta y te escribimos solo de eso. Nada mas.', en: 'Tap what you like and we will only write about that. Nothing else.', pt: 'Marque o que gosta e escrevemos so sobre isso. Nada mais.', fr: 'Cochez ce qui vous plait et nous ne vous ecrirons que sur cela. Rien d’autre.', de: 'Markiere, was dir gefallt, und wir schreiben nur daruber. Sonst nichts.' },
  sorteo_guardar_eso:   { es: 'Listo, guardalo', en: 'Done, save it', pt: 'Pronto, salvar', fr: 'C’est bon, enregistrer', de: 'Fertig, speichern' },
  sorteo_gracias_eso:   { es: 'Gracias. Con eso basta.', en: 'Thank you. That is all we need.', pt: 'Obrigado. E so isso.', fr: 'Merci. C’est tout ce qu’il faut.', de: 'Danke. Das genugt.' },
  sorteo_te_avisamos:   { es: 'Te escribimos antes del sorteo. Mientras tanto, mira que hay para hacer.', en: 'We will write before the draw. Meanwhile, have a look around.', pt: 'Escrevemos antes do sorteio. Enquanto isso, veja o que ha para fazer.', fr: 'Nous vous ecrirons avant le tirage. En attendant, regardez ce qu\u2019il y a a faire.', de: 'Wir melden uns vor der Ziehung. Schau dich derweil um.' },
  sorteo_error:         { es: 'No se pudo apuntar. Proba de nuevo en un momento.', en: 'Could not sign you up. Try again in a moment.', pt: 'Nao deu para inscrever. Tente de novo.', fr: "L'inscription n'a pas abouti. Reessayez.", de: 'Eintragen hat nicht geklappt. Versuch es gleich noch einmal.' },
  sorteo_falta_nombre:  { es: 'Falta tu nombre.', en: 'Your name is missing.', pt: 'Falta seu nome.', fr: 'Votre nom manque.', de: 'Dein Name fehlt.' },
  sorteo_falta_aceptar: { es: 'Hay que aceptar las bases para participar.', en: 'You need to accept the terms to enter.', pt: 'Precisa aceitar as regras para participar.', fr: 'Vous devez accepter le reglement pour participer.', de: 'Du musst die Bedingungen akzeptieren.' },
  sorteo_ver_todo:      { es: 'Ver de que se trata', en: 'See what it is about', pt: 'Ver do que se trata', fr: 'Voir de quoi il s\u2019agit', de: 'Worum es geht' },
  sorteo_incluye:       { es: 'Qué incluye', en: 'What it includes', pt: 'O que inclui', fr: 'Ce qui est compris', de: 'Was enthalten ist' },
  sorteo_cuando:        { es: 'Cuando se sortea', en: 'When we draw', pt: 'Quando e o sorteio', fr: 'Date du tirage', de: 'Wann gezogen wird' },
  sorteo_cuantos:       { es: 'Cuantos ganan', en: 'How many win', pt: 'Quantos ganham', fr: 'Combien de gagnants', de: 'Wie viele gewinnen' },
  sorteo_un_ganador:    { es: 'Un solo ganador', en: 'One single winner', pt: 'Um unico ganhador', fr: 'Un seul gagnant', de: 'Nur ein Gewinner' },
  sorteo_ganadores_n:   { es: 'ganadores', en: 'winners', pt: 'ganhadores', fr: 'gagnants', de: 'Gewinner' },
  sorteo_como:          { es: 'Como se sortea', en: 'How we draw', pt: 'Como e o sorteio', fr: 'Comment a lieu le tirage', de: 'Wie gezogen wird' },
  sorteo_en_vivo:       { es: 'En vivo, para que lo veas', en: 'Live, so you can watch', pt: 'Ao vivo, para voce ver', fr: 'En direct, pour que vous le voyiez', de: 'Live, damit du zusiehst' },
  sorteo_en_vivo_nota:  { es: 'El sorteo se transmite en vivo: el que participo puede ver quien gana.', en: 'The draw is streamed live: everyone who entered can watch who wins.', pt: 'O sorteio e transmitido ao vivo: quem participou pode ver quem ganha.', fr: 'Le tirage est diffuse en direct : tous les participants voient qui gagne.', de: 'Die Ziehung wird live ubertragen \u2014 alle Teilnehmer sehen, wer gewinnt.' },
  sorteo_participantes: { es: 'apuntados', en: 'entered', pt: 'inscritos', fr: 'inscrits', de: 'dabei' },
  sorteo_cerrado:       { es: 'Este sorteo ya se cerro', en: 'This giveaway has closed', pt: 'Este sorteio ja fechou', fr: 'Ce jeu est termine', de: 'Dieses Gewinnspiel ist beendet' },
  sorteo_ganador:       { es: 'Ganador', en: 'Winner', pt: 'Ganhador', fr: 'Gagnant', de: 'Gewinner' },
  sorteo_ver_en_vivo:   { es: 'Ver la transmision', en: 'Watch the stream', pt: 'Ver a transmissao', fr: 'Voir la diffusion', de: 'Zum Livestream' },
  sorteo_apagado:       { es: 'Vista previa: este sorteo esta apagado y no se ve en el sitio.', en: 'Preview: this giveaway is off and not visible on the site.', pt: 'Previa: este sorteio esta desligado.', fr: 'Apercu : ce jeu est desactive.', de: 'Vorschau: Dieses Gewinnspiel ist aus.' },
  /* El motor de reservas. Los textos del boton salen de la ACCION que
     devuelve la base, no de adivinar: el mismo producto dice una cosa u
     otra segun el contrato. */
  reserva_titulo:       { es: 'Reservá tu entrada', en: 'Book your entry', pt: 'Reserve sua entrada', fr: 'Réservez votre entrée', de: 'Sichere dir deinen Eintritt' },
  reserva_y_pagar:      { es: 'Reservar y pagar', en: 'Book and pay', pt: 'Reservar e pagar', fr: 'Réserver et payer', de: 'Buchen und bezahlen' },
  reserva_pedir_dispo:  { es: 'Solicitar disponibilidad', en: 'Check availability', pt: 'Consultar disponibilidade', fr: 'Demander les disponibilités', de: 'Verfügbarkeit anfragen' },
  reserva_pedir:        { es: 'Solicitar reserva', en: 'Request a booking', pt: 'Solicitar reserva', fr: 'Demander une réservation', de: 'Buchung anfragen' },
  reserva_fecha:        { es: '¿Qué día?', en: 'Which day?', pt: 'Que dia?', fr: 'Quel jour ?', de: 'Welcher Tag?' },
  reserva_adultos:      { es: 'Adultos', en: 'Adults', pt: 'Adultos', fr: 'Adultes', de: 'Erwachsene' },
  reserva_ninos:        { es: 'Niños', en: 'Children', pt: 'Crianças', fr: 'Enfants', de: 'Kinder' },
  reserva_notas:        { es: 'Algo que debamos saber', en: 'Anything we should know', pt: 'Algo que devemos saber', fr: 'Quelque chose à savoir', de: 'Etwas, das wir wissen sollten' },
  reserva_consultar:    { es: 'Consultar precio', en: 'Ask for the price', pt: 'Consultar preço', fr: 'Demander le prix', de: 'Preis anfragen' },
  reserva_desde:        { es: 'Desde', en: 'From', pt: 'A partir de', fr: 'À partir de', de: 'Ab' },
  reserva_por_persona:  { es: 'por persona', en: 'per person', pt: 'por pessoa', fr: 'par personne', de: 'pro Person' },
  reserva_enviando:     { es: 'Enviando…', en: 'Sending…', pt: 'Enviando…', fr: 'Envoi…', de: 'Wird gesendet…' },
  reserva_listo:        { es: 'Recibimos tu solicitud', en: 'We got your request', pt: 'Recebemos sua solicitação', fr: 'Nous avons reçu votre demande', de: 'Wir haben deine Anfrage' },
  reserva_listo_nota:   { es: 'Te confirmamos por correo apenas el operador responda. Todavía no hay nada cobrado ni reservado.', en: 'We will confirm by email as soon as the operator replies. Nothing has been charged or booked yet.', pt: 'Confirmamos por e-mail assim que o operador responder. Ainda não há nada cobrado nem reservado.', fr: 'Nous confirmerons par e-mail dès que l’opérateur répondra. Rien n’a encore été débité ni réservé.', de: 'Wir bestätigen per E-Mail, sobald der Anbieter antwortet. Es wurde noch nichts abgebucht oder gebucht.' },
  reserva_codigo:       { es: 'Tu código', en: 'Your code', pt: 'Seu código', fr: 'Votre code', de: 'Dein Code' },
  reserva_error:        { es: 'No se pudo enviar. Proba de nuevo en un momento.', en: 'Could not send. Try again in a moment.', pt: 'Não deu para enviar. Tente de novo.', fr: 'L’envoi a échoué. Réessayez.', de: 'Senden hat nicht geklappt. Versuch es gleich noch einmal.' },
  reserva_falta_fecha:  { es: 'Falta la fecha.', en: 'The date is missing.', pt: 'Falta a data.', fr: 'La date manque.', de: 'Das Datum fehlt.' },
  reserva_falta_personas: { es: 'Falta cuántas personas van.', en: 'How many people are going?', pt: 'Falta quantas pessoas vão.', fr: 'Combien de personnes ?', de: 'Wie viele Personen?' },
  reserva_sin_cobro:    { es: 'Enviar no cuesta nada ni reserva todavía.', en: 'Sending costs nothing and books nothing yet.', pt: 'Enviar não custa nada nem reserva ainda.', fr: 'Envoyer ne coûte rien et ne réserve rien encore.', de: 'Das Senden kostet nichts und bucht noch nichts.' },
  reserva_quien_presta: { es: 'Servicio ofrecido por', en: 'Service offered by', pt: 'Serviço oferecido por', fr: 'Service proposé par', de: 'Leistung angeboten von' },
  /* El formulario va en dos pasos: primero fecha y personas, después los datos
     de contacto. No es moda: la tarjeta entera medía 1034px contra una
     pantalla de 900, así que el botón de enviar quedaba SIEMPRE debajo del
     borde mientras la tarjeta estaba pegada. Partida en dos, cada paso cabe. */
  reserva_enviar:       { es: 'Enviar solicitud', en: 'Send request', pt: 'Enviar solicitação', fr: 'Envoyer la demande', de: 'Anfrage senden' },
  reserva_volver:       { es: 'Cambiar la fecha', en: 'Change the date', pt: 'Mudar a data', fr: 'Changer la date', de: 'Datum ändern' },
  reserva_personas:     { es: 'personas', en: 'people', pt: 'pessoas', fr: 'personnes', de: 'Personen' },
  ver_contacto:          { es: 'Ver los datos de contacto', en: 'Show contact details', pt: 'Ver os dados de contato', fr: 'Afficher les coordonnées', de: 'Kontaktdaten anzeigen' },
  ver_contacto_por_que:  { es: 'Dejanos cómo contactarte y te mostramos el teléfono y el sitio. Al negocio le avisamos que preguntaste, así te contesta antes.', en: 'Tell us how to reach you and we’ll show the phone and website. We let the business know you asked, so they reply sooner.', pt: 'Diga como falar com você e mostramos o telefone e o site. Avisamos o negócio que você perguntou, assim respondem antes.', fr: 'Dites-nous comment vous joindre et nous affichons le téléphone et le site. Nous prévenons l’établissement, il vous répondra plus vite.', de: 'Sag uns, wie wir dich erreichen, und wir zeigen Telefon und Website. Wir sagen dem Betrieb Bescheid, dann antwortet er schneller.' },
  ver_contacto_de_nuevo: { es: 'Ya habías pedido estos datos. Confirmanos tu correo y te los mostramos otra vez.', en: 'You asked for these before. Confirm your email and we’ll show them again.', pt: 'Você já pediu estes dados. Confirme o seu e-mail e mostramos de novo.', fr: 'Vous les aviez déjà demandés. Confirmez votre e-mail et nous les affichons à nouveau.', de: 'Du hattest das schon angefragt. Bestätige deine E-Mail, dann zeigen wir sie wieder.' },
  ver_contacto_nombre:   { es: 'Tu nombre', en: 'Your name', pt: 'Seu nome', fr: 'Votre nom', de: 'Dein Name' },
  ver_contacto_correo:   { es: 'Tu correo', en: 'Your email', pt: 'Seu e-mail', fr: 'Votre e-mail', de: 'Deine E-Mail' },
  ver_contacto_whatsapp: { es: 'Tu WhatsApp (opcional)', en: 'Your WhatsApp (optional)', pt: 'Seu WhatsApp (opcional)', fr: 'Votre WhatsApp (facultatif)', de: 'Dein WhatsApp (optional)' },
  ver_contacto_mostrar:  { es: 'Mostrarme el contacto', en: 'Show me the details', pt: 'Mostrar o contato', fr: 'Afficher les coordonnées', de: 'Kontakt anzeigen' },
  ver_contacto_abriendo: { es: 'Abriendo…', en: 'Opening…', pt: 'Abrindo…', fr: 'Ouverture…', de: 'Öffnen…' },
  ver_contacto_aviso:    { es: 'Usamos tus datos solo para que el negocio te conteste. No los vendemos ni te llenamos de correos.', en: 'We use your details only so the business can reply. We don’t sell them or flood you with emails.', pt: 'Usamos seus dados só para que o negócio responda. Não os vendemos nem enchemos sua caixa.', fr: 'Nous utilisons vos coordonnées uniquement pour que l’établissement vous réponde. Nous ne les vendons pas.', de: 'Wir nutzen deine Daten nur, damit der Betrieb antworten kann. Wir verkaufen sie nicht.' },
  pedidos_de_datos:      { es: 'Pidieron tus datos', en: 'Asked for your details', pt: 'Pediram seus dados', fr: 'Ont demandé vos coordonnées', de: 'Nach deinen Daten gefragt' },
  exp_precio_nota:     { es: 'Precio por persona en ocupación doble, con impuestos. Cambia según la temporada y cuántos van. No incluye vuelo internacional.', en: 'Price per person, double occupancy, taxes included. It changes with the season and group size. International airfare not included.', pt: 'Preço por pessoa em ocupação dupla, com impostos. Muda conforme a temporada e o número de pessoas. Não inclui voo internacional.', fr: 'Prix par personne en occupation double, taxes comprises. Il varie selon la saison et le nombre de voyageurs. Vol international non inclus.', de: 'Preis pro Person im Doppelzimmer, inkl. Steuern. Ändert sich je nach Saison und Gruppengröße. Ohne internationalen Flug.' },
};

export function t(clave: string, idioma: Idioma): string {
  return T[clave]?.[idioma] ?? T[clave]?.es ?? clave;
}

/** "1 lugar" y no "1 lugares". Devuelve solo la palabra, no el número. */
export function lugares(cuantos: number, idioma: Idioma): string {
  return t(cuantos === 1 ? 'lugar' : 'lugares', idioma);
}

/** Igual que lugares, para "1 reseña" / "12 reseñas". */
export function resenas(cuantas: number, idioma: Idioma): string {
  return t(cuantas === 1 ? 'resena_una' : 'resena_varias', idioma);
}
