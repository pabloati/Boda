/**
 * LANGUAGE TOGGLE (ES / EN)
 *
 * How it works
 * - Static texts: the element carries data-i18n="key". Its Spanish content in the
 *   HTML is captured at start-up, so Spanish never needs to be repeated here;
 *   only the English entry is written in EN below. data-i18n-placeholder,
 *   data-i18n-aria and data-i18n-title translate those attributes the same way.
 * - Texts built by scripts: call I18N.t('key', { var: value }) and keep both the
 *   ES and the EN entries below ({var} placeholders are replaced).
 * - A missing English entry logs a console warning and leaves the Spanish text,
 *   so a forgotten translation is visible in the console but never breaks the page.
 * - The choice is remembered in localStorage ("lang"). Default: Spanish.
 */
window.I18N = (function () {
  'use strict';

  const ES = {
    'story.stageHint': 'Toca la foto para darle la vuelta',
    'story.stageHintBack': 'Toca otra vez para cerrar',
    'story.close': 'Cerrar',
    // --- script.js ---
    'rsvp.alertName': 'Por favor indica tu nombre y apellidos antes de guardar.',
    'rsvp.sending': 'Enviando tu respuesta… puede tardar unos segundos.',
    'rsvp.stillSending': 'Seguimos enviando, Google tarda un poco…',
    'rsvp.alertReturnStop': 'Elige dónde te dejamos a la vuelta: Cibeles o Avenida de América.',
    'rsvp.alertComing': 'Dinos si vienes: «Sí, allí estaré» o «No podré ir».',
    'rsvp.alertBus': 'Dinos si necesitas plaza en el autobús.',
    'rsvp.alertBusType': 'Dinos qué autobús necesitas: ida, vuelta o ida y vuelta.',
    'rsvp.alertMenu': 'Elige tu menú: normal o vegetariano.',
    'rsvp.another': 'Si alguien más viene, puede enviar su propia respuesta con el formulario.',
    'rsvp.titleSending': 'Enviando…',
    'rsvp.titleDone': '¡Recibido!',
    'rsvp.titleError': '¡Vaya!',
    'rsvp.thanks': '¡Muchas gracias, <strong>{name}</strong>! Hemos recibido tu respuesta.',
    'rsvp.thanksYes': 'Nos alegra mucho celebrar contigo.',
    'rsvp.thanksNo': 'Gracias por avisarnos, te echaremos de menos.',
    'rsvp.error': 'No hemos podido guardar tu respuesta. Inténtalo de nuevo en un momento y, si sigue fallando, escríbenos por WhatsApp.',
    'copy.done': '¡Copiado!',
    'ics.summary': 'Boda de Mª Ángeles & Pablo',
    'ics.description': 'Ceremonia en la Parroquia de San José (C. Alcalá 43) a las 12:30 y convite en el Complejo La Cigüeña (Arganda del Rey) a las 14:30.',
    'lang.switchTo': 'Cambiar a inglés',
    // --- mapa.js ---
    'map.hint': 'Toca una parada para ver los detalles',
    'map.route': 'Cómo llegar',
    'map.twoFingers': 'Usa dos dedos para mover el mapa',
    'map.expand': 'Ampliar',
    'map.close': 'Cerrar',
    'map.iglesia.short': 'Iglesia',
    'map.iglesia.name': 'Parroquia de San José',
    'map.iglesia.when': 'Ceremonia · 12:30',
    'map.iglesia.note': 'C. Alcalá, 43, a dos minutos andando de Cibeles.',
    'map.cibeles.short': 'Cibeles',
    'map.cibeles.name': 'Plaza de Cibeles',
    'map.cibeles.when': 'Autobús · 14:00',
    'map.cibeles.note': 'De aquí sale el autobús hacia La Cigüeña. También es parada a la vuelta.',
    'map.avamerica.short': 'Av. de América',
    'map.avamerica.name': 'Avenida de América',
    'map.avamerica.when': 'Vuelta · hacia las 23:00',
    'map.avamerica.note': 'Parada de vuelta del autobús.',
    'map.ciguena.short': 'La Cigüeña',
    'map.ciguena.name': 'Complejo La Cigüeña',
    'map.ciguena.when': 'Convite · 14:30',
    'map.ciguena.note': 'Los autobuses de vuelta salen de aquí hacia las 23:00.',
    'map.vuelta.name': 'Autobuses de vuelta',
    'map.vuelta.when': 'Vuelta · hacia las 23:00',
    'map.vuelta.note': 'Salen de La Cigüeña y paran en Cibeles y en Avenida de América.',
    // --- playlist.js ---
    'pl.err.voteLimit': 'Ya has usado tus {n} likes. Quita uno de otra canción para votar esta.',
    'pl.err.songLimit': 'Ya has propuesto {n} canciones. ¡Ahora toca votar las de los demás!',
    'pl.err.notFound': 'Esa canción ya no está en la lista.',
    'pl.err.hasVotes': 'Otra persona ya ha votado esa canción, así que se queda en la lista.',
    'pl.remove': 'Quitar',
    'pl.removeAria': 'Quitar {title} de la lista',
    'pl.askRemove': '¿Quitar «{title}» de la lista?',
    'pl.removeYes': 'Sí, quitar',
    'pl.removeNo': 'No',
    'pl.removed': 'Canción quitada. Ya puedes añadir otra.',
    'pl.err.network': 'No hemos podido conectar. Inténtalo de nuevo en un momento.',
    'pl.heartsOne': 'Te queda 1 like',
    'pl.hearts': 'Te quedan {n} likes',
    'pl.countOne': '1 canción',
    'pl.count': '{n} canciones',
    'pl.empty': 'Todavía no hay canciones. ¡Estrena tú la playlist!',
    'pl.showTop': 'Ver solo el top {n}',
    'pl.showAll': 'Ver las {n} canciones',
    'pl.added': '¡Añadida! Cuantos más likes tenga, más alta estará en la lista. ¿Llegará al top? 🏆',
    'pl.addedExisting': 'Esa ya estaba en la lista: le hemos sumado tu corazón 💛',
    'pl.askDuplicate': '¿Te refieres a «{title} – {artist}», que ya está en la lista?',
    'pl.askYes': 'Sí, votar esa',
    'pl.askNo': 'No, es otra',
    'pl.add': 'Añadir',
    'pl.addAria': 'Añadir {title} de {artist}',
    'pl.inList': 'Ya en la lista',
    'pl.addNew': 'Añadir una nueva',
    'pl.catalogError': 'No hemos podido buscar en el catálogo de música.',
    'pl.noResults': 'Sin resultados para «{term}».',
    'pl.searching': ' Buscando…',
    'pl.manual': '¿No la encuentras? Añádela a mano',
    'pl.previewError': 'No se ha podido reproducir el fragmento.',
    'pl.demo': 'Modo demo: las canciones y votos se guardan solo en este navegador.'
  };

  const EN = {
    // --- envelope ---
    'env.sealAria': 'Open the invitation',
    'env.hint': 'Tap the seal to open the invitation',
    // --- hero ---
    'hero.pretitle': "We're getting married",
    'hero.date': 'Saturday, 13 March 2027',
    'hero.scroll': 'Scroll',
    'hero.scrollAria': 'Scroll to keep reading',
    // --- intro ---
    'story.title': 'Our story',
    'story.stageHint': 'Tap the photo to turn it over',
    'story.stageHintBack': 'Tap again to close',
    'story.close': 'Close',
    'story.0.cap': 'The postcard',
    'story.0.aria': 'The postcard: open the photo',
    'story.0.text': "On this postcard Pablo wrote the words he would use to ask me to marry him, on the first day we moved in together.<br>We met in Madrid 8-9 years ago, thanks to an international science outreach association with a keen interest in travelling, having good friends and experiencing the effects of alcohol on young people's bodies, among other serious matters. We had good taste in common... all that was left was to find each other.<br>At every event, like magnets, we always ended up side by side.<br>Pablo went on Erasmus, and life went on for both of us until...",
    'story.1.cap': 'Madrid',
    'story.1.aria': 'Madrid: open the photo',
    'story.1.text': "It all came back to life with a message from Pablo. This time on Insta, not on a postcard: \"Hey, how's it going?\". We had a date on Avenida de América. Mª Ángeles coming out of her master's placement, Pablo with his final-year project. Face masks because of COVID... What was meant to be a short date because of the curfew turned into many nights getting home late so we could keep seeing each other. We were so sure that within a month we were already a couple. #AntiModernes",
    'story.2.cap': 'Copenhagen',
    'story.2.aria': 'Copenhagen: open the photo',
    'story.2.text': "Pablo went to Copenhagen to do a master's, which then stretched out because of work. Almost 4 years of love, planes, trips, affection, complicity and willpower, knowing that every effort was worth it.<br>Thank you to everyone who stood by us during those years, and to Pablo's dad, who made sure, thanks to Iberia, that so much travelling didn't leave two students broke.",
    'story.3.cap': 'Valencia',
    'story.3.aria': 'Valencia: open the photo',
    'story.3.text': "We had always wanted to live by the sea, like any good Madrilenians. When Pablo got the chance to come back to Spain, but to Valencia, it felt like a step forward. For a year we became cowboys of the A3, the Madrid–Valencia motorway, up and down every single weekend. But after the planes, the train or the car didn't seem like much. A year later, Mª Ángeles decided to move there too, with no idea of the surprise Valencia had in store for her...",
    // --- countdown ---
    'countdown.title': 'A few days to go',
    'countdown.days': 'days',
    'countdown.hours': 'hours',
    'countdown.min': 'min',
    'countdown.sec': 'sec',
    'countdown.calendar': 'Add to calendar',
    // --- where & when ---
    'loc.title': 'Where and when',
    'loc.ceremony': 'Ceremony · 12:30',
    'loc.reception': 'Reception · 14:30',
    'loc.map': 'See it on the map',
    // --- timeline ---
    'tl.title': 'The day',
    'tl.1.title': 'Ceremony',
    'tl.1.desc': 'Where our marriage begins.',
    'tl.2.title': 'Reception',
    'tl.2.desc': 'A good cocktail awaits you.',
    'tl.3.title': 'Party',
    'tl.3.desc': 'Now the fun starts.',
    'tl.4.title': 'Buses',
    'tl.4.desc': "Don't let the party stop!",
    // --- rsvp ---
    'rsvp.title': 'Will you join us?',
    'rsvp.lead': 'Please reply by <strong>13 January 2027</strong>. <span class="subrayado">One reply per person</span>.',
    'rsvp.name': 'Full name',
    'rsvp.phone': 'Phone <span class="optional">(in case we need to call you)</span>',
    'rsvp.coming': 'Are you coming?',
    'rsvp.yes': "Yes, I'll be there",
    'rsvp.no': "I can't make it",
    'rsvp.bus': 'Bus',
    'rsvp.busNo': "No, I'll make my own way",
    'rsvp.busYes': 'Yes, I need a seat',
    'rsvp.busType': 'Which bus?',
    'rsvp.busThere': 'There',
    'rsvp.busBack': 'Back',
    'rsvp.busBoth': 'Both ways',
    'rsvp.busMap': 'See where the bus leaves from',
    'rsvp.returnStop': 'Where should we drop you off on the way back?',
    'rsvp.diet': 'Allergies or intolerances',
    'rsvp.menu': 'Menu',
    'rsvp.menuRegular': 'Regular',
    'rsvp.menuVeg': 'Vegetarian',
    'rsvp.playlistHint': "A song that can't be missing? Request or vote for it in <a href=\"#playlist\">the playlist</a>.",
    'rsvp.message': 'Leave us a little message <span class="optional">(the most original one wins a prize) ;)</span>',
    'rsvp.submit': 'Send',
    'rsvp.whatsapp': 'Any questions? Message us on WhatsApp',
    'rsvp.alertName': 'Please enter your full name before sending.',
    'rsvp.sending': 'Sending your reply… this can take a few seconds.',
    'rsvp.stillSending': 'Still sending, Google is taking a moment…',
    'rsvp.alertReturnStop': 'Choose where we drop you off on the way back: Cibeles or Avenida de América.',
    'rsvp.alertComing': "Tell us if you're coming: «Yes, I'll be there» or «I can't make it».",
    'rsvp.alertBus': 'Tell us if you need a seat on the bus.',
    'rsvp.alertBusType': 'Tell us which bus you need: there, back or both.',
    'rsvp.alertMenu': 'Choose your menu: regular or vegetarian.',
    'rsvp.choose': 'Choose one',
    'rsvp.another': 'If someone else is coming, they can send their own reply with the form.',
    'rsvp.titleSending': 'Sending…',
    'rsvp.titleDone': 'Got it!',
    'rsvp.titleError': 'Oops!',
    'rsvp.close': 'Close',
    'rsvp.thanks': 'Thank you, <strong>{name}</strong>! We have received your reply.',
    'rsvp.thanksYes': "We can't wait to celebrate with you.",
    'rsvp.thanksNo': "Thanks for letting us know, we'll miss you.",
    'rsvp.error': "We couldn't save your reply. Please try again in a moment and, if it keeps failing, message us on WhatsApp.",
    // --- gifts ---
    'gifts.title': 'Gifts',
    'gifts.lead': "We'd love to take you all with us on the honeymoon flight, but not even an Iberia plane has room for everyone. So you can come along in spirit with a little something ;)",
    'gifts.showIban': 'Show bank account',
    'gifts.planeAria': 'Take off to Thailand to see the bank account',
    'gifts.payment': 'Bizum or cash (preferred)',
    'gifts.from': 'Madrid',
    'gifts.to': 'Thailand',
    'gifts.trip': 'Honeymoon',
    'gifts.pass': 'Boarding pass',
    'gifts.passengers': 'Passengers',
    'gifts.account': 'Bank account',
    'gifts.copy': 'Tap the number to copy it',
    'gifts.copyAria': 'Copy the IBAN',
    'gifts.revolut': 'Revolut',
    'gifts.showRevolut': 'Show Revolut',
    'gifts.copyRevolut': 'Tap the username to copy it',
    'gifts.copyRevolutAria': 'Copy the Revolut username',
    'copy.done': 'Copied!',
    // --- playlist (static) ---
    'pl.title': 'The playlist',
    'pl.lead': "Search for the song that can't be missing, or vote for the ones already there.",
    'pl.searchLabel': 'Song or artist',
    'pl.searchPlaceholder': 'Vivir mi vida, Queen, Rosalía…',
    'pl.manualTitle': 'Add it by hand',
    'pl.song': 'Song',
    'pl.artist': 'Artist',
    'pl.cancel': 'Cancel',
    'pl.addBtn': 'Add',
    'pl.rankingAria': 'Song ranking',
    // --- playlist (script) ---
    'pl.err.voteLimit': "You've used your {n} likes. Take one off another song to vote for this one.",
    'pl.err.songLimit': "You've already suggested {n} songs. Time to vote for the others!",
    'pl.err.notFound': "That song isn't on the list any more.",
    'pl.err.hasVotes': 'Someone else has already voted for that song, so it stays on the list.',
    'pl.remove': 'Remove',
    'pl.removeAria': 'Remove {title} from the list',
    'pl.askRemove': 'Remove "{title}" from the list?',
    'pl.removeYes': 'Yes, remove it',
    'pl.removeNo': 'No',
    'pl.removed': 'Song removed. You can add another one now.',
    'pl.err.network': "We couldn't connect. Please try again in a moment.",
    'pl.heartsOne': 'You have 1 like left',
    'pl.hearts': 'You have {n} likes left',
    'pl.countOne': '1 song',
    'pl.count': '{n} songs',
    'pl.empty': 'No songs yet. Be the first to add one!',
    'pl.showTop': 'Show only the top {n}',
    'pl.showAll': 'Show all {n} songs',
    'pl.added': 'Added! The more likes it gets, the higher it climbs the list. Will it make the top? 🏆',
    'pl.addedExisting': "That one was already on the list: we've added your heart 💛",
    'pl.askDuplicate': 'Did you mean "{title} – {artist}", which is already on the list?',
    'pl.askYes': 'Yes, vote for that one',
    'pl.askNo': "No, it's a different one",
    'pl.add': 'Add',
    'pl.addAria': 'Add {title} by {artist}',
    'pl.inList': 'Already on the list',
    'pl.addNew': 'Add a new one',
    'pl.catalogError': "We couldn't search the music catalogue.",
    'pl.noResults': 'No results for "{term}".',
    'pl.searching': ' Searching…',
    'pl.manual': "Can't find it? Add it by hand",
    'pl.previewError': "The preview couldn't be played.",
    'pl.demo': 'Demo mode: songs and votes are saved only in this browser.',
    // --- map ---
    'map.title': 'The map',
    'map.in': 'Zoom in',
    'map.out': 'Zoom out',
    'map.view.all': 'Plan for the day',
    'map.view.church': 'Church',
    'map.view.start': 'Departure',
    'map.view.venue': 'La Cigüeña',
    'map.view.back': 'Way back',
    'map.busOut': 'The bus leaves Cibeles for La Cigüeña',
    'map.busBack': 'Back to Cibeles and Avenida de América, around that time',
    'map.hint': 'Tap a stop to see the details',
    'map.route': 'Get directions',
    'map.twoFingers': 'Use two fingers to move the map',
    'map.expand': 'Enlarge',
    'map.close': 'Close',
    'map.iglesia.short': 'Church',
    'map.iglesia.name': 'Parroquia de San José',
    'map.iglesia.when': 'Ceremony · 12:30',
    'map.iglesia.note': 'C. Alcalá, 43, a two-minute walk from Cibeles.',
    'map.cibeles.short': 'Cibeles',
    'map.cibeles.name': 'Plaza de Cibeles',
    'map.cibeles.when': 'Bus · 14:00',
    'map.cibeles.note': 'The bus to La Cigüeña leaves from here. Also a stop on the way back.',
    'map.avamerica.short': 'Av. de América',
    'map.avamerica.name': 'Avenida de América',
    'map.avamerica.when': 'Way back · around 23:00',
    'map.avamerica.note': 'Drop-off on the way back.',
    'map.ciguena.short': 'La Cigüeña',
    'map.ciguena.name': 'Complejo La Cigüeña',
    'map.ciguena.when': 'Reception · 14:30',
    'map.ciguena.note': 'The buses back leave from here around 23:00.',
    'map.vuelta.name': 'Buses back',
    'map.vuelta.when': 'Way back · around 23:00',
    'map.vuelta.note': 'They leave La Cigüeña and stop at Cibeles and at Avenida de América.',
    // --- photos ---
    'social.title': 'Photos',
    'social.lead': 'Add the photos and videos you take on the day to the shared album',
    'social.album': 'Open the album',
    // --- footer ---
    'footer.title': 'Thank you for being part of our lives',
    // --- controls ---
    'music.aria': 'Play or pause the music',
    'top.aria': 'Back to top',
    'lang.switchTo': 'Cambiar a español',
    // --- calendar file ---
    'ics.summary': 'Wedding of Mª Ángeles & Pablo',
    'ics.description': 'Ceremony at Parroquia de San José (C. Alcalá 43) at 12:30 and reception at Complejo La Cigüeña (Arganda del Rey) at 14:30.',
    'extra1.title': 'Frase',
    'extra1.text': 'Por encima de todo, vístanse de amor, <br>que es el vínculo perfecto.<br><span class="frase-cita">- Colosenses 3:14 -</span>',
  };

  const dict = { es: ES, en: EN };
  let lang = 'es';
  try { lang = localStorage.getItem('lang') === 'en' ? 'en' : 'es'; } catch (e) { /* storage blocked: stay in Spanish */ }

  const ATTRS = [
    ['data-i18n', null],
    ['data-i18n-placeholder', 'placeholder'],
    ['data-i18n-aria', 'aria-label'],
    ['data-i18n-title', 'title']
  ];

  // Capture the Spanish texts from the HTML once, so ES needs no duplicate entries
  function captureSpanish() {
    ATTRS.forEach(function (pair) {
      const attr = pair[0], target = pair[1];
      document.querySelectorAll('[' + attr + ']').forEach(function (el) {
        const key = el.getAttribute(attr);
        if (ES[key] != null) return;
        ES[key] = target ? el.getAttribute(target) : el.innerHTML;
      });
    });
  }

  function t(key, vars) {
    let s = dict[lang][key];
    if (s == null) {
      if (lang !== 'es') console.warn('[i18n] missing ' + lang.toUpperCase() + ' text for "' + key + '"');
      s = ES[key] != null ? ES[key] : key;
    }
    if (vars) {
      Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(String(vars[k])); });
    }
    return s;
  }

  function apply() {
    document.documentElement.lang = lang;
    ATTRS.forEach(function (pair) {
      const attr = pair[0], target = pair[1];
      document.querySelectorAll('[' + attr + ']').forEach(function (el) {
        const value = t(el.getAttribute(attr));
        if (target) el.setAttribute(target, value); else el.innerHTML = value;
      });
    });
    const toggle = document.getElementById('lang-toggle');
    if (toggle) {
      toggle.textContent = lang === 'es' ? 'EN' : 'ES';
      toggle.setAttribute('aria-label', t('lang.switchTo'));
    }
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
  }

  function set(next) {
    lang = next === 'en' ? 'en' : 'es';
    try { localStorage.setItem('lang', lang); } catch (e) { /* ignore */ }
    apply();
  }

  function init() {
    captureSpanish();
    const toggle = document.getElementById('lang-toggle');
    if (toggle) toggle.addEventListener('click', function () { set(lang === 'es' ? 'en' : 'es'); });
    apply();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  return { t: t, set: set, apply: apply, get lang() { return lang; } };
})();
