/**
 * WEDDING INVITATION INTERACTIVITY ENGINE
 * Mª Ángeles & Pablo - 13 de marzo de 2027
 */

(function () {
  'use strict';

  const t = function (key, vars) { return window.I18N ? window.I18N.t(key, vars) : key; };

  // --- 1. DOM REFERENCES ---
  const envelopeOverlay = document.getElementById('envelope-overlay');
  const btnOpenEnvelope = document.getElementById('btn-open-envelope');
  const waxSeal = document.getElementById('wax-seal');
  const envelopeLetter = document.getElementById('envelope-letter');
  const weddingAudio = document.getElementById('wedding-audio');
  const btnMusicToggle = document.getElementById('btn-music-toggle');
  const musicIcon = document.getElementById('music-icon');
  const countdownClock = document.getElementById('countdown-clock');
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');
  const btnAddCalendar = document.getElementById('btn-add-calendar');
  const rsvpForm = document.getElementById('rsvp-form');
  const rsvpContact = document.getElementById('rsvp-contact');
  const rsvpContactList = document.getElementById('rsvp-contact-list');
  const rsvpModal = document.getElementById('rsvp-modal');
  const rsvpAttendanceDetails = document.getElementById('rsvp-attendance-details');
  const btnCopyIban = document.getElementById('btn-copy-iban');
  const ibanValue = document.getElementById('iban-value');
  const copyText = document.getElementById('copy-text');
  const socialSection = document.getElementById('social');
  const albumLink = document.getElementById('album-link');

  // --- 2. AUDIO ENGINE ---
  let isMusicPlaying = false;

  function setMusicState(playing) {
    isMusicPlaying = playing;
    if (btnMusicToggle) btnMusicToggle.classList.toggle('active', playing);
    if (musicIcon) musicIcon.className = playing ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark';
  }

  function playMusic() {
    if (!weddingAudio) return;
    weddingAudio.play().then(() => {
      setMusicState(true);
    }).catch((err) => {
      // Autoplay refused or the file is unavailable: stay silent, show the muted state.
      console.info('Audio unavailable:', err && err.message);
      setMusicState(false);
    });
  }

  function pauseMusic() {
    if (weddingAudio) weddingAudio.pause();
    setMusicState(false);
  }

  function toggleMusic() {
    if (isMusicPlaying) {
      pauseMusic();
    } else {
      playMusic();
    }
  }

  if (btnMusicToggle) {
    btnMusicToggle.addEventListener('click', toggleMusic);
  }

  // Song previews in the playlist (js/playlist.js) pause the background track and resume it afterwards
  let resumeAfterPreview = false;
  document.addEventListener('playlist:preview', function (e) {
    if (!btnMusicToggle) return;
    if (e.detail && e.detail.playing) {
      if (isMusicPlaying) {
        resumeAfterPreview = true;
        pauseMusic();
      }
    } else if (resumeAfterPreview) {
      resumeAfterPreview = false;
      playMusic();
    }
  });

  // --- 3. ENVELOPE OPENING ANIMATION ---
  // Flap up → the envelope falls away → the card turns over and grows → fade onto the hero.
  // The CSS phases are the classes opened-flap / drop / flip / fill / opened on the overlay.

  // Takes the card out of the envelope's layout: same screen box, but fixed to the viewport,
  // so the envelope parts can fall past it. The .detached class drops the peek translate.
  function detachLetter() {
    if (!envelopeLetter) return;
    const r = envelopeLetter.getBoundingClientRect();
    envelopeLetter.style.transition = 'none';
    envelopeLetter.style.position = 'fixed';
    envelopeLetter.style.top = r.top + 'px';
    envelopeLetter.style.left = r.left + 'px';
    envelopeLetter.style.width = r.width + 'px';
    envelopeLetter.style.height = r.height + 'px';
    envelopeLetter.classList.add('detached');
    envelopeLetter.getBoundingClientRect(); // flush, so the next values animate
    envelopeLetter.style.transition = '';
  }

  // --s scales the hero copy on the card back: card width over viewport width (1 = the real hero)
  function setLetterBox(top, left, width, height) {
    if (!envelopeLetter) return;
    envelopeLetter.style.top = top + 'px';
    envelopeLetter.style.left = left + 'px';
    envelopeLetter.style.width = width + 'px';
    envelopeLetter.style.height = height + 'px';
    envelopeLetter.style.setProperty('--s', (width / window.innerWidth).toFixed(4));
  }

  function syncLetterScale() {
    if (!envelopeLetter || envelopeLetter.classList.contains('detached')) return;
    const w = envelopeLetter.getBoundingClientRect().width;
    if (w) envelopeLetter.style.setProperty('--s', (w / window.innerWidth).toFixed(4));
  }
  syncLetterScale();
  window.addEventListener('resize', syncLetterScale);

  function centerLetter() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = Math.min(vw * 0.78, vh * 0.56 * 2 / 3);
    const h = w * 1.5;
    setLetterBox((vh - h) / 2, (vw - w) / 2, w, h);
  }

  let envelopeOpened = false;

  function openEnvelope() {
    if (envelopeOpened) return;
    envelopeOpened = true;
    if (window.scrollY !== 0) window.scrollTo(0, 0);   // the hero, whatever moved the page behind the envelope
    // 1. Play background music on user gesture (when the envelope opens by itself the browser
    //    refuses the sound, and the music button stays in its muted state)
    playMusic();
    if (!envelopeOverlay) return;
    if (waxSeal) waxSeal.disabled = true;

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      envelopeOverlay.classList.add('opened-flap', 'opened');
      setTimeout(() => { envelopeOverlay.style.display = 'none'; }, 700);
      return;
    }

    // 2. 0.0s: flap opens, seal fades, the card peeks out
    envelopeOverlay.classList.add('opened-flap');

    // 3. 0.7s: the envelope falls off the screen while the card floats to the centre
    setTimeout(() => {
      envelopeOverlay.classList.add('drop');
      detachLetter();
      centerLetter();
    }, 700);

    // 4. 1.6s: the card turns over
    setTimeout(() => envelopeOverlay.classList.add('flip'), 1600);

    // 5. 2.1s: ...and grows to the viewport while turning; its back is the hero
    setTimeout(() => {
      envelopeOverlay.classList.add('fill');
      setLetterBox(0, 0, window.innerWidth, window.innerHeight);
    }, 2100);

    // 6. 2.85s: overlay fades; the real hero underneath matches the card back
    setTimeout(() => envelopeOverlay.classList.add('opened'), 2850);

    // 7. Remove overlay from DOM flow after the fade
    setTimeout(() => { envelopeOverlay.style.display = 'none'; }, 3500);
  }

  if (btnOpenEnvelope) {
    btnOpenEnvelope.addEventListener('click', openEnvelope);
  }
  if (waxSeal) {
    waxSeal.addEventListener('click', openEnvelope);
  }

  // While the envelope is up, the page behind it stays still: a drag or the mouse wheel over the
  // overlay scrolls nothing (the CSS has touch-action: none; this covers the wheel and older browsers).
  if (envelopeOverlay) {
    const holdStill = function (e) { if (e.cancelable) e.preventDefault(); };
    envelopeOverlay.addEventListener('touchmove', holdStill, { passive: false });
    envelopeOverlay.addEventListener('wheel', holdStill, { passive: false });
    // Safari on iPhone can still move the page behind the envelope (a swipe that starts while the
    // toolbar shrinks, or a reload, which brings back where the guest had scrolled to). Whatever
    // moves it, the page goes back to the top while the envelope is up, so the hero is what opens.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const envelopeUp = function () {
      return !envelopeOverlay.classList.contains('opened') && getComputedStyle(envelopeOverlay).display !== 'none';
    };
    const pinTop = function () {
      if (!envelopeUp()) { window.removeEventListener('scroll', pinTop); return; }
      if (window.scrollY !== 0) window.scrollTo(0, 0);
    };
    window.addEventListener('scroll', pinTop, { passive: true });
    pinTop();
  }

  // A guest who does not tap the seal still gets in: the envelope opens by itself after 10 s.
  // Only the time the page is on screen counts, so a tab loaded in the background waits to be looked at.
  if (envelopeOverlay) {
    const AUTO_OPEN_MS = 10000;
    let autoOpenTimer = null;
    const armAutoOpen = function () {
      clearTimeout(autoOpenTimer);
      if (envelopeOpened || document.hidden) return;
      if (getComputedStyle(envelopeOverlay).display === 'none') return;   // hidden by a dev tool
      autoOpenTimer = setTimeout(openEnvelope, AUTO_OPEN_MS);
    };
    document.addEventListener('visibilitychange', armAutoOpen);
    armAutoOpen();
  }

  // --- 4. COUNTDOWN TIMER ---
  function initCountdown() {
    if (!countdownClock) return;

    const targetDateStr = countdownClock.getAttribute('data-target-date') || '2027-03-13T12:30:00';
    const targetDate = new Date(targetDateStr).getTime();

    function updateTimer() {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        if (daysEl) daysEl.textContent = '00';
        if (hoursEl) hoursEl.textContent = '00';
        if (minutesEl) minutesEl.textContent = '00';
        if (secondsEl) secondsEl.textContent = '00';
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
      if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
      if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, '0');
      if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, '0');
    }

    updateTimer();
    setInterval(updateTimer, 1000);
  }

  initCountdown();

  // --- 5. ADD TO CALENDAR (.ICS DYNAMIC GENERATOR) ---
  if (btnAddCalendar) {
    btnAddCalendar.addEventListener('click', function () {
      const icsData = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Boda Maria Angeles y Pablo//Invitacion Digital//ES',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        'UID:boda-mariangeles-pablo-20270313@wedding.es',
        'DTSTAMP:20261006T120000Z',
        'DTSTART:20270313T113000Z', // 12:30 Madrid CET (UTC+1, winter time)
        'DTEND:20270313T220000Z',   // 23:00 Madrid
        'SUMMARY:💍 ' + t('ics.summary'),
        'DESCRIPTION:' + t('ics.description'),
        'LOCATION:Parroquia de San José, C. Alcalá, 43, 28014 Madrid',
        'STATUS:CONFIRMED',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const tempLink = document.createElement('a');
      tempLink.href = url;
      tempLink.setAttribute('download', 'Boda-MariAngeles-y-Pablo.ics');
      document.body.appendChild(tempLink);
      tempLink.click();
      document.body.removeChild(tempLink);
      window.URL.revokeObjectURL(url);
    });
  }

  // --- 6. CONDITIONAL RSVP FIELDS ---
  const attendanceRadios = document.querySelectorAll('input[name="attendanceStatus"]');
  attendanceRadios.forEach(radio => {
    radio.addEventListener('change', function () {
      if (rsvpAttendanceDetails) {
        if (this.value === 'no_asistire') {
          rsvpAttendanceDetails.style.display = 'none';
        } else {
          rsvpAttendanceDetails.style.display = 'block';
        }
      }
      // the playlist line under the button only makes sense for those who come
      const hint = document.getElementById('rsvp-playlist-hint');
      if (hint) hint.style.display = this.value === 'no_asistire' ? 'none' : '';
    });
  });

  // Bus: "Sí" shows the outward/return choice; a return trip (Vuelta or
  // Ida y vuelta) also asks where to be dropped off.
  const busSelect = document.getElementById('guest-bus');
  const busTypeGroup = document.getElementById('bus-type-group');
  const busTypeSelect = document.getElementById('guest-bus-type');
  const returnStopGroup = document.getElementById('return-stop-group');

  function needsReturnStop() {   // nothing chosen yet ('') asks for no stop
    return !!(busSelect && busSelect.value.startsWith('Si') &&
      busTypeSelect && busTypeSelect.value && busTypeSelect.value !== 'Ida');
  }

  function updateBusFields() {
    if (busTypeGroup && busSelect) busTypeGroup.style.display = busSelect.value.startsWith('Si') ? 'block' : 'none';
    if (returnStopGroup) returnStopGroup.style.display = needsReturnStop() ? 'block' : 'none';
  }

  if (busSelect) busSelect.addEventListener('change', updateBusFields);
  if (busTypeSelect) busTypeSelect.addEventListener('change', updateBusFields);

  // --- 7. RSVP FORM SUBMISSION & WHATSAPP CONTACT LINK ---
  function readValue(id, fallback) {
    const el = document.getElementById(id);
    const v = el ? el.value.trim() : '';
    return v || fallback;
  }

  // Id of the reply being filled in. It survives a failed send, so pressing
  // Confirmar again after an error overwrites the same row in the Sheet instead
  // of adding a duplicate (Google sometimes reports an error although it saved).
  // A successful send clears it: the next person gets a new Id.
  let replyId = null;
  function currentReplyId() {
    if (!replyId) {
      replyId = (window.crypto && crypto.randomUUID)
        ? crypto.randomUUID()
        : Date.now().toString(36) + Math.random().toString(36).slice(2);
    }
    return replyId;
  }

  function getRsvpFormData() {
    const guestName = readValue('guest-name', '');
    const phone = readValue('guest-phone', '');

    // nothing is chosen at first (no answer is preselected), so an empty value means the
    // guest has not picked one yet and the submit handler asks for it
    const statusEl = document.querySelector('input[name="attendanceStatus"]:checked');
    const status = statusEl ? statusEl.value : '';

    const attending = status === 'asistire';
    const bus = attending ? readValue('guest-bus', '') : '';
    const busType = attending && bus.startsWith('Si') ? readValue('guest-bus-type', '') : '';

    const returnStopEl = document.querySelector('input[name="returnStop"]:checked');
    const returnStop = attending && needsReturnStop() && returnStopEl ? returnStopEl.value : '';

    const diet = attending ? readValue('guest-diet', 'Ninguna') : '';
    const menu = attending ? readValue('guest-menu', '') : '';

    return {
      guestName,
      phone,
      status,
      bus,
      busType,
      returnStop,
      diet,
      menu,
      message: readValue('guest-message', ''),
      replyId: currentReplyId(),
      website: readValue('guest-website', '')
    };
  }

  // WhatsApp is only for questions: one link per person in whatsappContacts
  // (js/rsvp-config.js) opens a chat with no prefilled text. The block stays
  // hidden while the list is empty.
  const WHATSAPP_LOGO = '<svg class="wa-logo" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';

  // "34626841981" -> "626 84 19 81" (Spanish grouping; other lengths are left as typed).
  function formatPhone(number) {
    const digits = String(number).replace(/\D/g, '');
    const local = digits.length === 11 && digits.startsWith('34') ? digits.slice(2) : digits;
    if (local.length !== 9) return local;
    return `${local.slice(0, 3)} ${local.slice(3, 5)} ${local.slice(5, 7)} ${local.slice(7)}`;
  }

  if (rsvpContact && rsvpContactList) {
    const contacts = ((window.RSVP_CONFIG && window.RSVP_CONFIG.whatsappContacts) || [])
      .filter(c => c && c.number);
    if (contacts.length) {
      rsvpContactList.innerHTML = contacts.map(c => {
        const number = String(c.number).replace(/\D/g, '');
        return `<li><a class="rsvp-contact-link" href="https://wa.me/${number}" target="_blank" rel="noopener">${WHATSAPP_LOGO}<span class="rsvp-contact-name">${escapeHtml(c.name || '')}</span><span class="rsvp-contact-number">${formatPhone(number)}</span></a></li>`;
      }).join('');
      rsvpContact.style.display = '';
    }
  }

  // Replies are POSTed as JSON to a Google Apps Script web app that appends a
  // row to the couple's Google Sheet (docs/rsvp.md). The body is sent as plain
  // text so the browser skips the CORS preflight, which Apps Script cannot answer.
  // One reply per person: after a successful save the form is cleared so the
  // next person (often on the same phone) can send theirs.
  const SEND_TIMEOUT_MS = 60000;   // worst save measured: 41 s (docs/rsvp-latency.md)
  const SLOW_HINT_MS = 8000;       // swap the pending text so the card never looks frozen

  // A card over the whole page (#rsvp-modal), so the guest sees it wherever
  // they are scrolled. kind: 'pending' | 'success' | 'error'. While pending it
  // cannot be closed; afterwards the "Cerrar" button, Esc or a tap outside
  // the card closes it.
  const modalTitle = document.getElementById('rsvp-modal-title');
  const modalText = document.getElementById('rsvp-modal-text');
  const modalClose = document.getElementById('rsvp-modal-close');
  let modalKind = null;
  let modalOnClose = null;

  // The photo follows the answer: assets/foto-envio.jpg («¡Que nos vamos de boda!») for a yes,
  // assets/foto-envio-no.jpg («Te echaremos de menos») for a no. The words are part of each
  // picture, made by the couple, so there is an English pair too (foto-envio-en.jpg, foto-envio-no-en.jpg). Set when the reply is sent, so the card shows it while it
  // waits and with the result.
  const modalImg = document.getElementById('rsvp-modal-img');
  const modalImgYes = modalImg ? modalImg.getAttribute('src') : '';
  // The couple peeking over the card (built in 10g): up while it is sent, then celebrating
  // for a yes or sunk to their eyes for a no; standing still if the reply could not be saved.
  let modalAsoman = null;
  function setRsvpFigures(mood) {
    if (!modalAsoman) return;
    modalAsoman.classList.add('is-on');
    modalAsoman.classList.toggle('is-fiesta', mood === 'yes');
    modalAsoman.classList.toggle('is-no', mood === 'no');
  }
  let modalComing = true;
  function setRsvpPhoto(coming) {
    modalComing = !!coming;
    if (!modalImg || !modalImg.parentNode) return;
    // each photo has its words drawn in it, so the English page has its own pair (-en)
    const en = window.I18N && window.I18N.lang === 'en';
    const src = modalComing
      ? (en ? 'assets/foto-envio-en.jpg?v=20261204c' : modalImgYes)
      : 'assets/foto-envio-no' + (en ? '-en' : '') + '.jpg?v=20261204c';
    if (modalImg.getAttribute('src') !== src) modalImg.setAttribute('src', src);
  }
  // a guest who changes language with the card open, or before answering, gets the matching photo
  document.addEventListener('langchange', function () { setRsvpPhoto(modalComing); });

  function showRsvpStatus(kind, title, html, onClose) {
    if (!rsvpModal) return;
    modalKind = kind;
    modalOnClose = onClose || null;
    rsvpModal.className = 'rsvp-modal ' + kind;
    if (modalTitle) modalTitle.textContent = title;
    if (modalText) modalText.innerHTML = html;
    if (modalClose) modalClose.hidden = kind === 'pending';
    if (rsvpModal.hidden) {
      rsvpModal.hidden = false;
      document.documentElement.classList.add('rsvp-modal-open');
      // next frame, so the fade-in transition runs after display changes
      requestAnimationFrame(() => rsvpModal.classList.add('is-shown'));
    } else {
      rsvpModal.classList.add('is-shown');
    }
    if (kind !== 'pending' && modalClose) modalClose.focus({ preventScroll: true });
  }

  function hideRsvpStatus() {
    if (!rsvpModal || rsvpModal.hidden || modalKind === 'pending') return;
    rsvpModal.classList.remove('is-shown');
    document.documentElement.classList.remove('rsvp-modal-open');
    setTimeout(() => { rsvpModal.hidden = true; }, 250);
    const done = modalOnClose;
    modalKind = null;
    modalOnClose = null;
    if (done) done();
  }

  if (rsvpModal) {
    if (modalClose) modalClose.addEventListener('click', hideRsvpStatus);
    rsvpModal.addEventListener('click', e => {
      if (e.target === rsvpModal) hideRsvpStatus();   // tap on the dimmed backdrop
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') hideRsvpStatus();
    });
  }

  function sendRsvp(data) {
    const endpoint = (window.RSVP_CONFIG && window.RSVP_CONFIG.endpoint) || '';
    if (!endpoint) {
      return Promise.reject(new Error('rsvp endpoint not configured'));
    }
    const controller = window.AbortController ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), SEND_TIMEOUT_MS) : null;
    return fetch(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
      signal: controller ? controller.signal : undefined
    }).then(res => {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(json => {
      if (!json || json.ok !== true) throw new Error((json && json.error) || 'bad response');
      return json;
    }).finally(() => clearTimeout(timer));
  }

  // Back to a blank form: reset() restores the defaults in the HTML (nothing chosen), but
  // the fields shown or hidden by section 6 have to be put back by hand.
  function resetRsvpForm() {
    rsvpForm.reset();
    if (rsvpAttendanceDetails) rsvpAttendanceDetails.style.display = 'none';
    const hint = document.getElementById('rsvp-playlist-hint');
    if (hint) hint.style.display = '';
    updateBusFields();
  }

  if (rsvpForm) {
    const submitButton = document.getElementById('btn-submit-direct');
    let sending = false;

    rsvpForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      const data = getRsvpFormData();

      if (!data.guestName) {
        alert(t('rsvp.alertName'));
        const nameInput = document.getElementById('guest-name');
        nameInput && nameInput.focus();
        return;
      }

      // [what is missing, its message, where to take the guest]
      const missing = [
        [!data.status, 'rsvp.alertComing', document.querySelector('input[name="attendanceStatus"]')],
        [data.status === 'asistire' && !data.bus, 'rsvp.alertBus', busSelect],
        [data.status === 'asistire' && data.bus.startsWith('Si') && !data.busType, 'rsvp.alertBusType', busTypeSelect],
        [data.status === 'asistire' && !data.menu, 'rsvp.alertMenu', document.getElementById('guest-menu')]
      ].filter(function (m) { return m[0]; })[0];
      if (missing) {
        alert(t(missing[1]));
        if (missing[2]) {
          missing[2].scrollIntoView({ behavior: 'smooth', block: 'center' });
          missing[2].focus({ preventScroll: true });
        }
        return;
      }

      if (data.status === 'asistire' && needsReturnStop() && !data.returnStop) {
        alert(t('rsvp.alertReturnStop'));
        if (returnStopGroup) returnStopGroup.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      sending = true;
      if (submitButton) submitButton.disabled = true;
      const spinner = '<i class="fa-solid fa-spinner fa-spin"></i> ';
      setRsvpPhoto(data.status === 'asistire');
      setRsvpFigures(data.status === 'asistire' ? 'yes' : 'no');
      showRsvpStatus('pending', t('rsvp.titleSending'), spinner + t('rsvp.sending'));
      const slowHint = setTimeout(() => {
        if (modalText) modalText.innerHTML = spinner + t('rsvp.stillSending');
      }, SLOW_HINT_MS);

      sendRsvp(data).then(() => {
        clearTimeout(slowHint);
        const thanks = t(data.status === 'asistire' ? 'rsvp.thanksYes' : 'rsvp.thanksNo');
        resetRsvpForm();
        replyId = null;
        sending = false;
        if (submitButton) submitButton.disabled = false;
        // after closing, bring the (now empty) form into view for the next person
        showRsvpStatus('success', t('rsvp.titleDone'),
          '<p>' + t('rsvp.thanks', { name: escapeHtml(data.guestName) }) + ' ' + thanks + '</p>' +
          '<p class="rsvp-modal-note">' + t('rsvp.another') + '</p>',
          () => rsvpForm.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }).catch(err => {
        clearTimeout(slowHint);
        console.warn('RSVP not saved:', err);
        sending = false;
        if (submitButton) submitButton.disabled = false;
        setRsvpFigures('');
        showRsvpStatus('error', t('rsvp.titleError'), '<p>' + t('rsvp.error') + '</p>');
      });
    });
  }

  function escapeHtml(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }

  // --- 8. 1-CLICK CLIPBOARD COPY (IBAN & HASHTAG) ---
  function copyToClipboard(text, successCallback) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(successCallback).catch(() => fallbackCopy(text, successCallback));
    } else {
      fallbackCopy(text, successCallback);
    }
  }

  function fallbackCopy(text, successCallback) {
    const tempInput = document.createElement('textarea');
    tempInput.value = text;
    tempInput.style.position = 'fixed';
    tempInput.style.left = '-9999px';
    document.body.appendChild(tempInput);
    tempInput.focus();
    tempInput.select();
    try {
      document.execCommand('copy');
      successCallback();
    } catch (err) {
      console.error('Fallback copy failed', err);
    }
    document.body.removeChild(tempInput);
  }

  // the whole number is the button; only the line under it changes, so the number stays put
  // (the bank account and the Revolut username on the boarding pass work the same way)
  const wireCopy = function (btn, value, labelId, key) {
    if (!btn || !value) return;
    let copyTimer = 0;
    btn.addEventListener('click', function () {
      copyToClipboard(value.textContent.trim(), function () {
        const label = document.getElementById(labelId);
        btn.classList.add('copied');
        if (label) label.textContent = t('copy.done');
        clearTimeout(copyTimer);
        copyTimer = setTimeout(function () {
          btn.classList.remove('copied');
          if (label) label.innerHTML = t(key);
        }, 2500);
      });
    });
  };
  wireCopy(btnCopyIban, ibanValue, 'copy-text', 'gifts.copy');
  wireCopy(document.getElementById('btn-copy-revolut'), document.getElementById('revolut-value'), 'copy-text-revolut', 'gifts.copyRevolut');

  // --- 8b. GIFT: the plane flies to the postmark and the boarding pass appears ---
  // The plane is a button laid over the route SVG (viewBox 320 x 120). A tap flies the whole
  // route; it can also be dragged, and wherever it is let go it finishes the trip by itself.
  // Without this block the boarding pass is simply visible (.is-ready is what hides it).
  const vuelo = document.getElementById('vuelo');
  const vueloRuta = document.getElementById('vuelo-ruta');
  const vueloPath = document.getElementById('vuelo-path');
  const vueloAvion = document.getElementById('vuelo-avion');
  if (vuelo && vueloRuta && vueloPath && vueloAvion && vueloPath.getTotalLength) {
    const vueloMask = document.getElementById('vuelo-mask');
    const vueloSaltar = document.getElementById('vuelo-saltar');
    const embarque = document.getElementById('embarque');
    const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const total = vueloPath.getTotalLength();
    const START = 0.15;   // a little after the dot of Madrid, so the dot and its name show
    let progress = START;
    let landed = false;
    let flight = 0;

    // The couple travel too (css/styles.css «Pasajeros»): copies of the countdown's figures wait
    // by the plane with a suitcase each and run into it at the tap; when it lands they peek
    // over the boarding pass like in a passport photo, then his sunglasses and her flower
    // appear and he puts an arm over her shoulders.
    const viajeSrc = [
      ['novio', document.querySelector('#paseo .paseo-novio svg')],
      ['novia', document.querySelector('#paseo .paseo-novia svg')]
    ].filter(function (q) { return q[1]; });
    const svgBits = function (markup) {   // SVG nodes from a string
      const tmp = document.createElement('div');
      tmp.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg">' + markup + '</svg>';
      return Array.prototype.slice.call(tmp.firstChild.childNodes);
    };
    let pasajeros = null;
    let viajeros = null;
    let boarding = false;
    let boarded = false;
    if (viajeSrc.length === 2) {
      pasajeros = document.createElement('div');
      pasajeros.className = 'pasajeros';
      pasajeros.setAttribute('aria-hidden', 'true');
      viajeSrc.forEach(function (q) {
        const fig = document.createElement('div');
        fig.className = 'pasajero pasajero-' + q[0];
        const copy = q[1].cloneNode(true);
        copy.setAttribute('class', 'pasajero-fig');
        fig.appendChild(copy);
        const maleta = document.createElement('div');
        maleta.className = 'maleta';
        maleta.innerHTML = '<svg viewBox="0 0 12 20" focusable="false">' +
          '<path d="M4.4 6V1.6h3.2V6" fill="none" stroke="#5b5346" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<rect x="1" y="6" width="10" height="12" rx="1.6" fill="' + (q[0] === 'novio' ? '#c66b4e' : '#a9ad7f') + '" stroke="#5b5346" stroke-width=".6"/>' +
          '<path d="M3.8 6.4v11.2M8.2 6.4v11.2" stroke="#5b5346" stroke-opacity=".45" stroke-width=".6"/>' +
          '<circle cx="3.2" cy="18.8" r="1" fill="#3b382f"/><circle cx="8.8" cy="18.8" r="1" fill="#3b382f"/></svg>';
        fig.appendChild(maleta);
        pasajeros.appendChild(fig);
      });
      vueloRuta.insertBefore(pasajeros, vueloAvion);

      if (embarque) {
        viajeros = document.createElement('div');
        viajeros.className = 'asoman asoman-viaje';
        viajeros.setAttribute('aria-hidden', 'true');
        viajeSrc.forEach(function (q) {
          const fig = document.createElement('div');
          fig.className = 'asoma asoma-' + q[0];
          const copy = q[1].cloneNode(true);
          const body = copy.querySelector('.frente .fb-cuerpo');
          const arm = body ? body.querySelector('.fb-brazo-i') : null;
          const drop = function (sel) {
            if (!body) return;
            Array.prototype.forEach.call(body.querySelectorAll(sel), function (n) { n.parentNode.removeChild(n); });
          };
          const flor = function (x, y) {   // a small terracotta flower like the one in her hair
            let out = '';
            [[0, -1], [0.95, -0.3], [0.6, 0.8], [-0.6, 0.8], [-0.95, -0.3]].forEach(function (d) {
              out += '<circle cx="' + (x + d[0]).toFixed(2) + '" cy="' + (y + d[1]).toFixed(2) + '" r=".85" fill="#c66b4e"/>';
            });
            return out + '<circle cx="' + x + '" cy="' + y + '" r=".5" fill="#f1c95b"/>';
          };
          // holiday clothes: a beige Hawaiian shirt with terracotta flowers for him, a light
          // blue blouse for her (no veil, no bouquet; the bun stays)
          if (body && q[0] === 'novio') {
            const torso = body.querySelector(':scope > path[d^="M19.5 36"]');
            drop(':scope > path[fill="url(#pz-chaleco)"], :scope > path[d^="M27 28.5"], :scope > path[fill="#9c5a48"], :scope > path[d^="M25.5 30l3.5"], :scope > circle[fill="#c66b4e"]');
            if (torso) {
              torso.setAttribute('fill', '#ead8b0');
              torso.setAttribute('stroke', '#b79c68');
              torso.setAttribute('stroke-width', '.5');
              const after = torso.nextSibling;
              svgBits('<path d="M26.6 28.6l3.4 6 3.4-6z" fill="#d9a27e"/>' +
                '<path d="M25 29.4l5 5.2-3.6 2.4zM35 29.4l-5 5.2 3.6 2.4z" fill="#f4e8cb" stroke="#b79c68" stroke-width=".45" stroke-linejoin="round"/>' +
                '<path d="M30 35v31" stroke="#b79c68" stroke-width=".5" fill="none"/>' +
                flor(23.6, 38.4) + flor(36, 37) + flor(33.2, 42.6) + flor(25.4, 45.6) + flor(36.6, 49) + flor(27, 53)
              ).forEach(function (n) { body.insertBefore(n, after); });
            }
            ['.fb-brazo-i', '.fb-brazo-d'].forEach(function (sel) {
              const g = body.querySelector(sel);
              const r = g ? g.querySelector('rect') : null;
              if (!r) return;
              const x = parseFloat(r.getAttribute('x'));
              r.setAttribute('fill', 'url(#pz-piel-l)');
              svgBits('<rect x="' + (x - 0.4) + '" y="30.6" width="5.8" height="11" rx="2.4" fill="#ead8b0" stroke="#b79c68" stroke-width=".5"/>' +
                flor(x + 2.5, 37)
              ).forEach(function (n) { g.appendChild(n); });
            });
          }
          if (body && q[0] === 'novia') {
            const blusa = body.querySelector(':scope > path[d^="M23 38"]');
            drop(':scope > path[d^="M21 14C14"], .fb-brazo-d circle:not(:last-child)');
            if (blusa) {
              blusa.setAttribute('fill', '#aecde6');
              blusa.setAttribute('stroke', '#7c9fbd');
              blusa.setAttribute('stroke-width', '.45');
            }
            ['.fb-brazo-i', '.fb-brazo-d'].forEach(function (sel) {
              const g = body.querySelector(sel);
              const r = g ? g.querySelector('rect') : null;
              if (!r) return;
              svgBits('<rect x="' + (parseFloat(r.getAttribute('x')) - 0.4) + '" y="33.6" width="5.4" height="7" rx="2.2" fill="#aecde6" stroke="#7c9fbd" stroke-width=".45"/>'
              ).forEach(function (n) { g.appendChild(n); });
            });
          }
          if (body && q[0] === 'novio') {
            svgBits('<g class="gafas">' +
              '<path d="M22.6 14.4h6.6v2.6a2.6 2.6 0 0 1-2.6 2.4h-1.4a2.6 2.6 0 0 1-2.6-2.4zM30.8 14.4h6.6v2.6a2.6 2.6 0 0 1-2.6 2.4h-1.4a2.6 2.6 0 0 1-2.6-2.4z" fill="#1a1714"/>' +
              '<path d="M29.2 15.1h1.6M22.6 14.9l-2.4-.7M37.4 14.9l2.4-.7" stroke="#1a1714" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
              '<path d="M24 15.5h1.7M32.2 15.5h1.7" stroke="#fff" stroke-opacity=".55" stroke-width=".5" stroke-linecap="round"/></g>'
            ).forEach(function (n) { body.insertBefore(n, arm); });
          }
          if (body && q[0] === 'novia') {
            svgBits('<g class="flor-pelo" style="transform-origin:37.4px 15.4px">' +
              '<circle cx="37.4" cy="13.2" r="1.7" fill="#c66b4e"/><circle cx="39.5" cy="14.7" r="1.7" fill="#c66b4e"/>' +
              '<circle cx="38.7" cy="17.2" r="1.7" fill="#c66b4e"/><circle cx="36.1" cy="17.2" r="1.7" fill="#c66b4e"/>' +
              '<circle cx="35.3" cy="14.7" r="1.7" fill="#c66b4e"/><circle cx="37.4" cy="15.4" r="1.2" fill="#f1c95b"/></g>'
            ).forEach(function (n) { body.insertBefore(n, arm); });
            // his hand, which comes round behind her neck and rests on her far shoulder
            svgBits('<g class="mano-hombro"><rect x="34.6" y="31.4" width="5" height="4" rx="1.8" fill="#d9a27e"/>' +
              '<circle cx="38.6" cy="35.6" r="2.9" fill="url(#pz-piel)" stroke="#b9805f" stroke-width=".35"/></g>'
            ).forEach(function (n) { body.appendChild(n); });
          }
          fig.appendChild(copy);
          viajeros.appendChild(fig);
        });
        embarque.insertBefore(viajeros, embarque.firstChild);
        embarque.classList.add('has-viajeros');
      }
    }

    const place = function (p) {
      progress = Math.max(0, Math.min(1, p));
      const at = vueloPath.getPointAtLength(total * progress);
      const a = vueloPath.getPointAtLength(Math.max(0, total * progress - 1));
      const b = vueloPath.getPointAtLength(Math.min(total, total * progress + 1));
      const angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      vueloAvion.style.left = (at.x / 320 * 100) + '%';
      vueloAvion.style.top = (at.y / 120 * 100) + '%';
      vueloAvion.style.transform = 'translate(-50%, -50%) rotate(' + angle.toFixed(1) + 'deg)';
      if (vueloMask) {
        vueloMask.setAttribute('stroke-dasharray', total);
        vueloMask.setAttribute('stroke-dashoffset', total * (1 - progress));
      }
    };

    const land = function () {
      if (landed) return;
      landed = true;
      cancelAnimationFrame(flight);
      place(1);
      vuelo.classList.remove('is-flying');
      vuelo.classList.add('is-landed');
      vueloAvion.setAttribute('aria-expanded', 'true');
      vueloAvion.disabled = true;
      if (viajeros) setTimeout(function () { viajeros.classList.add('is-on'); }, calm ? 0 : 650);
      if (embarque && embarque.scrollIntoView) {
        setTimeout(function () {
          const r = embarque.getBoundingClientRect();
          if (r.bottom > window.innerHeight) embarque.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'end' });
        }, calm ? 0 : 450);
      }
    };

    const fly = function () {
      if (landed) return;
      if (calm) { land(); return; }
      cancelAnimationFrame(flight);
      vuelo.classList.add('is-flying');
      const from = progress;
      const duration = 600 + 1700 * (1 - from);
      let start = 0;
      const step = function (now) {
        if (!start) start = now;
        const k = Math.min(1, (now - start) / duration);
        const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        place(from + (1 - from) * eased);
        if (k < 1) flight = requestAnimationFrame(step); else land();
      };
      flight = requestAnimationFrame(step);
    };

    // a tap: the couple run into the plane first, then it takes off (a drag takes off at once,
    // and the CSS hides them as soon as the plane moves)
    const board = function () {
      if (landed || boarding) return;
      if (boarded || calm || !pasajeros || vuelo.classList.contains('is-flying')) { fly(); return; }
      boarding = true;
      vuelo.classList.add('is-embarcando');
      setTimeout(function () {
        boarding = false;
        boarded = true;
        if (!drag) fly();
      }, 1200);
    };

    // dragging: the finger's horizontal place on the route decides how far the plane is
    let drag = null;
    const xToProgress = function (clientX) {
      const box = vueloRuta.getBoundingClientRect();
      const x = (clientX - box.left) / box.width * 320;
      let lo = 0, hi = 1;
      for (let i = 0; i < 18; i += 1) {   // the route only moves right, so a bisection finds it
        const mid = (lo + hi) / 2;
        if (vueloPath.getPointAtLength(total * mid).x < x) lo = mid; else hi = mid;
      }
      return (lo + hi) / 2;
    };
    vueloAvion.addEventListener('pointerdown', function (e) {
      if (landed || (e.button != null && e.button > 0)) return;
      cancelAnimationFrame(flight);
      drag = { id: e.pointerId, x: e.clientX, moved: false };
      if (vueloAvion.setPointerCapture) { try { vueloAvion.setPointerCapture(e.pointerId); } catch (err) { /* the tap still works */ } }
    });
    vueloAvion.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id || landed) return;
      if (!drag.moved && Math.abs(e.clientX - drag.x) < 6) return;
      drag.moved = true;
      vuelo.classList.add('is-flying');
      place(Math.max(progress, xToProgress(e.clientX)));   // only forwards
      if (progress > 0.985) { drag = null; land(); }
    });
    const release = function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      const moved = drag.moved;
      drag = null;
      if (moved) fly(); else board();
    };
    vueloAvion.addEventListener('pointerup', release);
    vueloAvion.addEventListener('pointercancel', release);
    // the keyboard (and any browser without pointer events) gets a plain click
    vueloAvion.addEventListener('click', function () { if (!drag) board(); });
    // «Ver número de cuenta» and «Ver Revolut» play the same trip (the couple board, the plane
    // flies) and choose what the stub of the boarding pass shows (data-pago on #vuelo; the plane
    // itself shows the bank account). A second tap while it is on its way skips to the landing.
    // Once landed, the link of the other way to pay stays under the pass and swaps the stub.
    vuelo.setAttribute('data-pago', 'iban');
    [vueloSaltar, document.getElementById('vuelo-revolut')].forEach(function (link) {
      if (!link) return;
      link.addEventListener('click', function () {
        vuelo.setAttribute('data-pago', link.getAttribute('data-pago') || 'iban');
        if (landed) return;
        if (boarding || vuelo.classList.contains('is-flying')) land(); else board();
      });
    });

    place(START);
    vuelo.classList.add('is-ready');
  }

  // Photos: without an album link in the HTML the section hides
  if (socialSection && albumLink && !/^https:\/\//.test(albumLink.getAttribute('href') || '')) {
    socialSection.hidden = true;
  }

  // Photos: without an album link in the HTML the section hides
  if (socialSection && albumLink && !/^https:\/\//.test(albumLink.getAttribute('href') || '')) {
    socialSection.hidden = true;
  }

  // --- 9. PLAYLIST: see js/playlist.js ---

  // --- 10. BACK TO TOP (appears once the footer is in view) ---
  const btnTop = document.getElementById('btn-top');
  const footerEl = document.querySelector('footer');
  if (btnTop && footerEl && 'IntersectionObserver' in window) {
    const footerWatcher = new IntersectionObserver(function (entries) {
      btnTop.classList.toggle('is-visible', entries.some(e => e.isIntersecting));
    }, { threshold: 0.15 });
    footerWatcher.observe(footerEl);
    btnTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --- 10b. SCROLL REVEAL: the content of each section fades up the first time it comes into view ---
  // The script picks the pieces itself (so sections added later, or with the editor, get the effect
  // too): the content block of each section, or, where a section has pieces of its own
  // (.reveal in the HTML, the stops of the Hoja de ruta), each piece and the heading.
  // css/styles.css only hides them once .js-reveal is on <html>, so nothing is hidden without
  // JavaScript, and guests who asked their device for less motion see everything at once.
  const revealRoot = document.getElementById('main-content');
  const lessMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (revealRoot && 'IntersectionObserver' in window && !lessMotion) {
    const revealEls = [];
    revealRoot.querySelectorAll('section:not(#hero)').forEach(function (sec) {
      const pieces = sec.querySelectorAll('.reveal, .ruta-stop');
      if (pieces.length) {
        pieces.forEach(function (el) { revealEls.push(el); });
        sec.querySelectorAll('.h-script').forEach(function (h) {
          if (!h.closest('.reveal, .ruta-stop')) revealEls.push(h);
        });
      } else {
        const block = sec.querySelector('.container');
        if (block) revealEls.push(block);
      }
    });
    if (revealEls.length) {
      revealEls.forEach(function (el) { el.classList.add('reveal'); });
      document.documentElement.classList.add('js-reveal');
      const revealWatcher = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add('is-in');
          revealWatcher.unobserve(e.target);    // once: it never hides again
        });
      }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
      revealEls.forEach(function (el) { revealWatcher.observe(el); });
    }
  }

  // --- 10d. TORN EDGES: where two neighbouring sections differ in colour ---
  // The lower section of each pair gets .has-edge and --edge-bg (the colour of the one above),
  // and css/styles.css draws the torn border with them. The colours are read from the page, so
  // sections the site editor recolours, adds, hides or moves are followed too.
  const edgeHost = document.getElementById('main-content');
  if (edgeHost) {
    const solid = function (el) {
      const c = getComputedStyle(el).backgroundColor;
      return !c || c === 'transparent' || /,\s*0\)$/.test(c) ? '' : c;
    };
    const markEdges = function () {
      const pageBg = solid(document.body) || solid(document.documentElement);
      let prev = '';
      let prevEl = null;
      let n = 0;
      // in the order they are seen: the editor moves sections with the CSS `order` property
      const seen = Array.prototype.map.call(edgeHost.children, function (el, i) {
        return { el: el, i: i, order: parseInt(getComputedStyle(el).order, 10) || 0 };
      }).sort(function (a, b) { return a.order - b.order || a.i - b.i; });
      seen.forEach(function (item) {
        const el = item.el;
        if (!/^(SECTION|FOOTER)$/.test(el.tagName) || !el.offsetHeight) return;
        const bg = solid(el) || pageBg;
        const torn = !!prev && bg !== prev;
        if (el.classList.contains('has-edge') !== torn) el.classList.toggle('has-edge', torn);
        if (torn) { if (el.style.getPropertyValue('--edge-bg') !== prev) el.style.setProperty('--edge-bg', prev); }
        else if (el.style.getPropertyValue('--edge-bg')) el.style.removeProperty('--edge-bg');
        // who is above, for the sections that tear their own bottom edge (a picture as background)
        const from = torn && prevEl && prevEl.id ? prevEl.id : '';
        if ((el.getAttribute('data-edge-from') || '') !== from) {
          if (from) el.setAttribute('data-edge-from', from); else el.removeAttribute('data-edge-from');
        }
        if (prevEl && prevEl.classList.contains('is-torn-below') !== torn) prevEl.classList.toggle('is-torn-below', torn);
        // each one over the next: sections with the same z-index paint in the order they are seen
        if (prevEl && torn) {
          const z = String(seen.length + 1 - n);
          if (prevEl.style.getPropertyValue('--edge-z') !== z) prevEl.style.setProperty('--edge-z', z);
        }
        n += 1;
        prev = bg;
        prevEl = el;
      });
      if (prevEl && prevEl.classList.contains('is-torn-below')) prevEl.classList.remove('is-torn-below');
    };
    let edgeFrame = 0;
    const edgesSoon = function () {
      if (edgeFrame) return;
      edgeFrame = requestAnimationFrame(function () { edgeFrame = 0; markEdges(); });
    };
    markEdges();
    window.addEventListener('load', markEdges);
    if (window.MutationObserver) {
      // the editor writes colours as a <style> in the head or as tokens on <html>, and moves sections
      const mo = new MutationObserver(edgesSoon);
      mo.observe(document.head, { childList: true, subtree: true, characterData: true });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] });
      mo.observe(edgeHost, { childList: true, attributes: true, attributeFilter: ['class', 'hidden'] , subtree: false });
    }
  }

  // --- 10e. COUNTDOWN: the two little figures walk in and kiss ---
  // css/styles.css («Paseo») draws the kiss by default; here they wait off screen and start
  // dancing the first time the bottom of the countdown is seen.
  const paseo = document.getElementById('paseo');
  const paseoFig = paseo ? paseo.querySelector('.paseo-fig') : null;
  if (paseo && paseoFig && !lessMotion && 'IntersectionObserver' in window) {
    let paseoTotal = 9;
    const paseoMeasure = function () {
      const half = paseo.clientWidth / 2;
      paseo.style.setProperty('--from', (-half) + 'px');
      // the dance (css/styles.css, «Paseo», the short routine) takes 4.5 s on phones and 5.5 s
      // on wider screens, where the way is longer; the step cycles are about 0.5 s each
      const phone = window.matchMedia && window.matchMedia('(max-width: 768px)').matches;
      const total = phone ? 4.5 : 5.5;
      paseoTotal = total;
      const n = Math.max(3, Math.round(total / 0.5));
      paseo.style.setProperty('--n', String(n));
      paseo.style.setProperty('--ciclo', (total / n).toFixed(3) + 's');
    };
    paseoMeasure();
    paseo.classList.add('is-waiting');
    // It plays every time the couple come back into view, like the church (10f): once they are
    // completely off screen they go back to wait at the sides (a dance cut short is dropped,
    // fireworks included), and the next time they are seen they dance in again.
    let paseoBusy = false;
    let paseoTimer = 0;
    const paseoPlay = function () {
      if (paseoBusy) return;
      paseoBusy = true;
      paseoMeasure();
      paseo.classList.remove('is-waiting');
      paseo.classList.remove('is-on');
      void paseo.offsetWidth;   // so the animations start again from the beginning
      paseo.classList.add('is-on');
      // fireworks when they meet
      paseoTimer = window.setTimeout(paseoFuegos, paseoTotal * 1000 + 200);
    };
    const paseoReset = function () {
      if (!paseoBusy) return;
      paseoBusy = false;
      window.clearTimeout(paseoTimer);
      paseo.classList.remove('is-on');
      paseo.classList.add('is-waiting');
    };
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) paseoReset();
        else if (e.intersectionRatio >= 0.9) paseoPlay();
      });
    }, { threshold: [0, 0.9] }).observe(paseo);
  }

  // --- 10f. DÓNDE Y CUÁNDO: the groom, then the bride, walk to the church door and go in ---
  // A copy of the countdown's groom figure goes into #entra (css/styles.css «Entrada»). The
  // When the foot of the church comes into view he walks in from the left, turns and steps inside.
  const entra = document.getElementById('entra');
  const entraArt = entra && entra.parentNode ? entra.parentNode.querySelector('.location-art-acuarela') : null;
  if (entra && entraArt && !lessMotion && 'IntersectionObserver' in window) {
    // [the box, the figure to copy, the side it comes from, seconds it waits]
    const entraQuien = [
      [entra, document.querySelector('#paseo .paseo-novio svg'), -1, 0],
      [document.getElementById('entra-novia'), document.querySelector('#paseo .paseo-novia svg'), 1, 1]
    ].filter(function (q) { return q[0] && q[1]; });
    entraQuien.forEach(function (q) {
      const fig = document.createElement('div');
      fig.className = 'entra-fig';
      fig.appendChild(q[1].cloneNode(true));
      q[0].appendChild(fig);
    });
    // It plays every time the foot of the church comes back into view, not only the first
    // time: played once, a guest (or the site editor, which reloads the page where it was)
    // could have it run while the church was not really being looked at and never see it.
    // The watcher starts once the page has loaded, so a layout still settling does not set it off.
    let entraBusy = false;
    const entraPlay = function () {
      if (entraBusy) return;
      entraBusy = true;
      let longest = 0;
      entraQuien.forEach(function (q) {
        q[0].classList.remove('is-on');
        window.setTimeout(function () {
          // from the edge of the screen on that side, or from 340 px away on wide screens;
          // one step cycle covers about 0.9 of the figure's height, so the feet do not slide
          const box = q[0].getBoundingClientRect();
          const room = q[2] < 0 ? box.right : document.documentElement.clientWidth - box.left;
          const way = Math.min(room + 4, 340);
          const n = Math.max(3, Math.round(way / (box.height * 0.9)));
          q[0].style.setProperty('--from', (q[2] * way) + 'px');
          q[0].style.setProperty('--n', String(n));
          void q[0].offsetWidth;   // so the animations start again from the beginning
          q[0].classList.add('is-on');
        }, q[3] * 1000 + 50);
        longest = Math.max(longest, q[3] + 5.5 * 0.62 + 2);
      });
      // free again when both are inside (the walk is at most 9 cycles of 0.62 s, then 1.4 s)
      window.setTimeout(function () { entraBusy = false; }, (longest + 4) * 1000);
    };
    const entraWatch = function () {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) entraPlay(); });
      }, { threshold: 0.6 }).observe(entra);
    };
    if (document.readyState === 'complete') entraWatch();
    else window.addEventListener('load', function () { window.setTimeout(entraWatch, 300); });
    // a tap on the church plays it again
    entraArt.classList.add('is-tap');
    entraArt.addEventListener('click', entraPlay);
  }

  // --- 10g. ¿NOS ACOMPAÑAS?: the couple peek over the top edge of the form ---
  // Copies of the countdown's two figures, seen from the front, stand behind the form's sheet
  // (css/styles.css «Asoman»): head and shoulders show above its top edge. They pop up and wave
  // when the top of the form comes into view; «Sí, allí estaré» makes them hop with their arms
  // up, «No podré ir» makes them sink until only their eyes show. With reduced motion they
  // just stand there (and sink for a no) without moving.
  const asomaSrc = [
    ['asoma-novio', document.querySelector('#paseo .paseo-novio svg')],
    ['asoma-novia', document.querySelector('#paseo .paseo-novia svg')]
  ].filter(function (q) { return q[1]; });
  const asomaBuild = function () {
    const box = document.createElement('div');
    box.className = 'asoman';
    box.setAttribute('aria-hidden', 'true');
    asomaSrc.forEach(function (q) {
      const fig = document.createElement('div');
      fig.className = 'asoma ' + q[0];
      fig.appendChild(q[1].cloneNode(true));
      box.appendChild(fig);
    });
    return box;
  };
  // The same two over the sending card, which covers the form: the card goes into a wrapper
  // (the card itself scrolls, so it would clip them) and they stand on its top edge.
  // setRsvpFigures() in section 7 sets their mood.
  const modalCard = rsvpModal ? rsvpModal.querySelector('.rsvp-modal-card') : null;
  if (modalCard && asomaSrc.length) {
    const wrap = document.createElement('div');
    wrap.className = 'rsvp-modal-wrap';
    modalCard.parentNode.insertBefore(wrap, modalCard);
    modalAsoman = asomaBuild();
    wrap.appendChild(modalAsoman);
    wrap.appendChild(modalCard);
  }
  if (rsvpForm && asomaSrc.length) {
    const asoman = asomaBuild();
    rsvpForm.insertBefore(asoman, rsvpForm.firstChild);
    rsvpForm.classList.add('has-asoman');

    const asomaMood = function (picked) {
      const el = rsvpForm.querySelector('input[name="attendanceStatus"]:checked');
      const no = !!el && el.value === 'no_asistire';
      // A «no» in the middle of the hop or the wave: dropping those animations would put them
      // straight into the sad pose, since the browser starts no transition from a running
      // animation. So each moving part is held where it is, and from there the arms come down
      // and they sink slowly (css/styles.css «Asoman», .is-no transitions).
      const held = [];
      if (no && !lessMotion && (asoman.classList.contains('is-si') || asoman.classList.contains('is-hola'))) {
        asoman.querySelectorAll('.asoma, .fb-brazo-i, .fb-brazo-d').forEach(function (part) {
          held.push([part, window.getComputedStyle(part).transform]);
        });
      }
      asoman.classList.toggle('is-no', no);
      asoman.classList.remove('is-si', 'is-hola');
      if (held.length) {
        held.forEach(function (h) {
          h[0].style.transition = 'none';
          h[0].style.animation = 'none';
          h[0].style.transform = h[1] === 'none' ? '' : h[1];
        });
        void asoman.offsetWidth;   // the held pose is drawn once, then let go
        held.forEach(function (h) {
          h[0].style.transition = '';
          h[0].style.transform = '';
          h[0].style.animation = '';
        });
      }
      if (!no && picked && !lessMotion) {
        void asoman.offsetWidth;   // so the hop starts again
        asoman.classList.add('is-si');
      }
    };
    attendanceRadios.forEach(function (r) { r.addEventListener('change', function () { asomaMood(true); }); });
    // after a reply is sent the form is reset to «yes»: back to how they started
    rsvpForm.addEventListener('reset', function () { window.setTimeout(function () { asomaMood(false); }, 0); });
    asomaMood(false);

    if (lessMotion || !('IntersectionObserver' in window)) {
      asoman.classList.add('is-on');
    } else {
      let holaTimer = null;
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          window.clearTimeout(holaTimer);
          if (!e.isIntersecting) { asoman.classList.remove('is-on', 'is-hola', 'is-si'); return; }
          asoman.classList.add('is-on');
          if (!asoman.classList.contains('is-no')) {
            asoman.classList.add('is-hola');
            holaTimer = window.setTimeout(function () { asoman.classList.remove('is-hola'); }, 3400);
          }
        });
      }, { threshold: 0.6 }).observe(asoman);
    }
  }

  // --- 10h. FOTOS: the couple take a Polaroid of the guest ---
  // The scene is drawn in index.html (#fotografos) and timed in css/styles.css («Fotógrafos»);
  // here it is only started, each time it comes into view. With reduced motion it is left as
  // drawn, on its last frame (and without the flash).
  const fotografos = document.getElementById('fotografos');
  if (fotografos && !lessMotion && 'IntersectionObserver' in window) {
    fotografos.classList.add('is-listo');
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { fotografos.classList.toggle('is-on', e.isIntersecting); });
    }, { threshold: 0.75 }).observe(fotografos);
  }

  // --- 10i. PLAYLIST: the couple dance lindy hop on top of the playlist's sheet ---
  // Copies of the two figures stand on the top edge of the sheet; the whole dance (closed
  // position, hip swing, swing out, hand to hand, sugar push, butterfly) is timed in css/styles.css
  // («Bailan») and runs while the scene is in view. Each figure gets the wrappers that the CSS
  // moves: .lh-fig > .lh-vuelta > .lh-espejo > svg. With reduced motion they hold the closed position.
  // For the hip swing the front drawings need joints they do not have: his two legs become
  // groups that open from the hip, and her skirt is cut in two at the knee (the same skirt
  // drawn twice, each half clipped) so that it folds at the hips and at the knees.
  const lindyFront = function (svg, isHim) {
    const NS = 'http://www.w3.org/2000/svg';
    const body = svg.querySelector('.frente .fb-cuerpo');
    if (!body) return;
    const group = function (cls, origin) {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', cls);
      g.style.transformOrigin = origin;
      return g;
    };
    const kids = Array.prototype.filter.call(body.children, function (n) { return n.tagName !== 'g'; });
    if (isHim) {
      const legs = kids.filter(function (n) { return n.tagName === 'rect' && n.getAttribute('height') === '56'; });
      const shoes = kids.filter(function (n) { return n.tagName === 'ellipse' && parseFloat(n.getAttribute('cy')) > 110; });
      if (legs.length !== 2 || shoes.length !== 2) return;
      [['fb-pierna-i', '27px 62px'], ['fb-pierna-d', '33px 62px']].forEach(function (d, k) {
        const g = group(d[0], d[1]);
        body.insertBefore(g, legs[k]);
        g.appendChild(legs[k]);
        g.appendChild(shoes[k]);
      });
      return;
    }
    const skirt = body.querySelector(':scope > path[d^="M24 51"]');
    const folds = body.querySelector(':scope > path[d^="M30 53"]');
    const shoes = kids.filter(function (n) { return n.tagName === 'ellipse' && parseFloat(n.getAttribute('cy')) > 110; });
    if (!skirt || !folds) return;
    const clip = function (id, y, h) {
      const c = document.createElementNS(NS, 'clipPath');
      c.setAttribute('id', id);
      c.setAttribute('clipPathUnits', 'userSpaceOnUse');
      const r = document.createElementNS(NS, 'rect');
      r.setAttribute('x', '-20'); r.setAttribute('y', String(y)); r.setAttribute('width', '100'); r.setAttribute('height', String(h));
      c.appendChild(r);
      svg.appendChild(c);
    };
    clip('lh-corte-muslos', 40, 44.5);
    clip('lh-corte-espinillas', 84, 50);
    const falda = group('fb-falda', '30px 52px');
    const espinillas = group('fb-espinillas', '30px 84px');
    const muslos = group('fb-muslos', '30px 52px');
    espinillas.setAttribute('clip-path', 'url(#lh-corte-espinillas)');
    muslos.setAttribute('clip-path', 'url(#lh-corte-muslos)');
    body.insertBefore(falda, skirt);
    shoes.forEach(function (n) { espinillas.appendChild(n); });
    espinillas.appendChild(skirt.cloneNode(true));
    espinillas.appendChild(folds.cloneNode(true));
    const rodilla = document.createElementNS(NS, 'ellipse');   // fills the fold at the knees
    rodilla.setAttribute('class', 'fb-rodilla');
    rodilla.setAttribute('cx', '30'); rodilla.setAttribute('cy', '84'); rodilla.setAttribute('rx', '13.2'); rodilla.setAttribute('ry', '10');
    rodilla.setAttribute('fill', '#f3ecdd');
    muslos.appendChild(skirt);
    muslos.appendChild(folds);
    falda.appendChild(espinillas);
    falda.appendChild(rodilla);
    falda.appendChild(muslos);
  };
  const plCard = document.querySelector('.playlist-card');
  if (plCard && asomaSrc.length === 2) {
    const bailan = document.createElement('div');
    bailan.className = 'bailan';
    bailan.setAttribute('aria-hidden', 'true');
    const par = document.createElement('div');
    par.className = 'lh-par';
    bailan.appendChild(par);
    asomaSrc.forEach(function (q, i) {
      const fig = document.createElement('div');
      fig.className = 'lh-fig ' + (i === 0 ? 'lh-el' : 'lh-ella');
      const vuelta = document.createElement('div');
      vuelta.className = 'lh-vuelta';
      const espejo = document.createElement('div');
      espejo.className = 'lh-espejo';
      const copia = q[1].cloneNode(true);
      lindyFront(copia, i === 0);
      espejo.appendChild(copia);
      vuelta.appendChild(espejo);
      fig.appendChild(vuelta);
      par.appendChild(fig);
    });
    // His head and shoulders once more, on top of her: in the hip swing the arm she lays over his shoulders
    // then passes behind his neck (the CSS shows this copy only in those moments).
    const cabeza = par.firstChild ? par.firstChild.cloneNode(true) : null;
    const cabezaBody = cabeza ? cabeza.querySelector('.frente .fb-cuerpo') : null;
    const cabezaSvg = cabeza ? cabeza.querySelector('svg') : null;
    if (cabezaBody && cabezaSvg) {
      const NS = 'http://www.w3.org/2000/svg';
      Array.prototype.forEach.call(cabezaBody.querySelectorAll('g, :scope > circle[fill="#c66b4e"], .cara-triste'),
        function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
      // of the suit only the line of the shoulders stays (down to y = 37.5), so her arm is
      // hidden where it crosses them and her hand comes out on his far shoulder
      const clip = document.createElementNS(NS, 'clipPath');
      clip.setAttribute('id', 'lh-corte-hombros');
      clip.setAttribute('clipPathUnits', 'userSpaceOnUse');
      const r = document.createElementNS(NS, 'rect');
      r.setAttribute('x', '0'); r.setAttribute('y', '0'); r.setAttribute('width', '60'); r.setAttribute('height', '37.5');
      clip.appendChild(r);
      cabezaSvg.appendChild(clip);
      const hombros = document.createElementNS(NS, 'g');
      hombros.setAttribute('clip-path', 'url(#lh-corte-hombros)');
      const suit = cabezaBody.querySelectorAll(':scope > path[d^="M19.5 36"], :scope > path[fill="url(#pz-chaleco)"], :scope > path[d^="M27 28.5"], :scope > path[fill="#9c5a48"], :scope > path[d^="M25.5 30l3.5"]');
      if (suit.length) cabezaBody.insertBefore(hombros, suit[0]);
      Array.prototype.forEach.call(suit, function (n) { hombros.appendChild(n); });
      cabeza.classList.add('lh-cabeza');
      par.appendChild(cabeza);
    }
    ['♪', '♫', '♪'].forEach(function (ch, i) {
      const nota = document.createElement('span');
      nota.className = 'bl-nota bl-nota-' + (i + 1);
      nota.textContent = ch;
      bailan.appendChild(nota);
    });
    plCard.insertBefore(bailan, plCard.firstChild);
    plCard.classList.add('has-bailan');
    if (!lessMotion && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { bailan.classList.toggle('is-on', e.isIntersecting); });
      }, { threshold: 0.5 }).observe(bailan);
    }
  }

  // Fireworks over the whole countdown section: a canvas laid over it (css .fuegos) for about
  // five seconds, rockets rising from the bottom and bursting in colours; then it is removed.
  // Only called from the dance above, so guests who asked for less motion never get it.
  function paseoFuegos() {
    const host = paseo && paseo.closest ? paseo.closest('section') : null;
    if (!host || !window.requestAnimationFrame) return;
    const cv = document.createElement('canvas');
    const ctx = cv.getContext ? cv.getContext('2d') : null;
    if (!ctx) return;
    cv.className = 'fuegos';
    cv.setAttribute('aria-hidden', 'true');
    host.appendChild(cv);
    const W = host.clientWidth;
    const H = host.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.scale(dpr, dpr);
    const COLORS = ['#e0503c', '#f2a531', '#d9a21c', '#5bb36a', '#3f8fd2', '#9b5fc0', '#e5679a', '#c66b4e'];
    const pick = function () { return COLORS[Math.floor(Math.random() * COLORS.length)]; };
    const size = Math.max(0.7, Math.min(W, H) / 420);
    const LAUNCH_MS = 4500;
    const rockets = [];
    const sparks = [];
    const launch = function (x) {
      const sx = typeof x === 'number' ? x : W * (0.08 + Math.random() * 0.84);
      rockets.push({
        sx: sx, x: sx, y: H,
        tx: sx + (Math.random() - 0.5) * W * 0.08,
        ty: H * (0.08 + Math.random() * 0.45),
        t: 0, dur: 550 + Math.random() * 400, color: pick()
      });
    };
    const burst = function (r) {
      const n = 40 + Math.floor(Math.random() * 30);
      const second = Math.random() < 0.4 ? pick() : r.color;
      for (let i = 0; i < n; i += 1) {
        const a = (Math.PI * 2 * i) / n + Math.random() * 0.2;
        const v = (1.4 + Math.random() * 2.4) * size;
        sparks.push({
          x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          life: 1, decay: 0.011 + Math.random() * 0.01, color: i % 2 ? second : r.color
        });
      }
    };
    const start = performance.now();
    let last = start;
    let nextLaunch = 0;
    launch(W / 2);   // the first one goes up right above the kiss
    const frame = function (now) {
      const dt = Math.min(3, (now - last) / 16.7);
      last = now;
      const el = now - start;
      if (el < LAUNCH_MS && el >= nextLaunch) {
        launch();
        if (Math.random() < 0.35) launch();
        nextLaunch = el + 220 + Math.random() * 320;
      }
      ctx.clearRect(0, 0, W, H);
      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const r = rockets[i];
        r.t += 16.7 * dt;
        const p = Math.min(1, r.t / r.dur);
        const e = 1 - Math.pow(1 - p, 3);   // slows down as it reaches the top
        const px = r.x, py = r.y;
        r.x = r.sx + (r.tx - r.sx) * e;
        r.y = H + (r.ty - H) * e;
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 3.6 * size;
        ctx.beginPath();
        ctx.moveTo(px, py + 6 * size);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();
        if (p >= 1) { burst(r); rockets.splice(i, 1); }
      }
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.vx *= Math.pow(0.985, dt);
        s.vy = s.vy * Math.pow(0.985, dt) + 0.035 * size * dt;   // friction and a little gravity
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= s.decay * dt;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, s.life) * (0.75 + Math.random() * 0.25);   // a little twinkle
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 3.4 * size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.x - s.vx * 2.2, s.y - s.vy * 2.2);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (el < LAUNCH_MS || rockets.length || sparks.length) window.requestAnimationFrame(frame);
      else if (cv.parentNode) cv.parentNode.removeChild(cv);
    };
    window.requestAnimationFrame(frame);
  }

  // --- 10c. OUR STORY: the prints open, turn over and close ---
  // Each .hfoto-card has the photo on the front and its text on the back. A first tap moves the
  // card to a fixed layer over the page (so no section can clip it or paint over it), where it
  // flies to the middle of the screen and grows, photo side up. A second tap turns it over to
  // show the text, and a third one sends it back to its slot. A tap outside, the × in the corner,
  // Esc or scrolling away also send it back at any moment. Until the guest opens one, the prints take turns to swing
  // round and show their back for a moment, as the hint that there is something behind.
  const album = document.getElementById('historia-album');
  const albumCards = album ? Array.prototype.slice.call(album.querySelectorAll('.hfoto-card')) : [];
  if (album && albumCards.length) {
    const FLIGHT_MS = lessMotion ? 0 : 850;
    let stage = null, stageHint = null, stageClose = null, openTurn = 0, openCard = null, openSlot = null, openScrollY = 0, busy = false;
    let everOpened = false, peekTimer = null, peekTurn = 0, albumInView = false;
    // pinch zoom of the open card (zoom, pan) and the gesture under way; while a gesture lasts and just
    // after it, taps, scroll and resize do not close the card (iOS sends them while two fingers move)
    let zoom = 1, panX = 0, panY = 0, gesture = null, quietUntil = 0;
    const ZOOM_MAX = 4;
    const inGesture = function () { return gesture !== null || Date.now() < quietUntil; };
    const cardTransform = function () {
      return 'translate(' + panX.toFixed(1) + 'px, ' + panY.toFixed(1) + 'px) scale(' + zoom.toFixed(4) +
        ') rotateY(' + openTurn + 'deg) rotate(0deg)';
    };
    const resetZoom = function () { zoom = 1; panX = 0; panY = 0; gesture = null; };

    // where the card sits in its slot, written as a transform of the card on the stage
    // `turn` is the angle the card has already turned on the stage, so it never unwinds
    const slotTransform = function (slot, w, turn) {
      const r = slot.getBoundingClientRect();
      const dx = r.left + r.width / 2 - window.innerWidth / 2;
      const dy = r.top + r.height / 2 - window.innerHeight / 2;
      const tilt = getComputedStyle(slot).getPropertyValue('--tilt').trim() || '0deg';
      return 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px) scale(' + (r.width / w).toFixed(4) +
        ') rotateY(' + turn + 'deg) rotate(' + tilt + ')';
    };

    const stopPeeks = function () {
      clearTimeout(peekTimer);
      peekTimer = null;
      albumCards.forEach(function (c) { c.classList.remove('is-peeking'); });
    };

    const peekNext = function () {
      peekTimer = null;
      if (everOpened || !albumInView || openCard) return;
      const c = albumCards[peekTurn % albumCards.length];
      peekTurn += 1;
      c.classList.remove('is-peeking');
      void c.offsetWidth;                 // restart the animation
      c.classList.add('is-peeking');
      // the first round goes one after the other; after that, one every few seconds
      peekTimer = setTimeout(peekNext, peekTurn < albumCards.length ? 450 : 4200);
    };

    // Two fingers on the stage zoom the open card only, never the page (older guests pinch to read
    // the text, and the page zoom used to close the card). Once zoomed, one finger moves it around.
    // The point between the fingers stays under them. Zoom goes back to 1 when the card turns or closes.
    const attachPinch = function (el) {
      const dist = function (a, b) { return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); };
      const clampPan = function () {
        if (!openCard) return;
        const mx = openCard.offsetWidth * zoom / 2, my = openCard.offsetHeight * zoom / 2;
        panX = Math.max(-mx, Math.min(mx, panX));
        panY = Math.max(-my, Math.min(my, panY));
      };
      const begin = function (e) {
        const ts = e.touches;
        if (ts.length >= 2) {
          const mx = (ts[0].clientX + ts[1].clientX) / 2, my = (ts[0].clientY + ts[1].clientY) / 2;
          gesture = { kind: 'pinch', d0: dist(ts[0], ts[1]) || 1, z0: zoom,
                      // the point of the card under the fingers, in unzoomed card pixels from its centre
                      px: (mx - window.innerWidth / 2 - panX) / zoom, py: (my - window.innerHeight / 2 - panY) / zoom };
        } else if (zoom > 1) {
          gesture = { kind: 'pan', x0: ts[0].clientX, y0: ts[0].clientY, panX0: panX, panY0: panY, moved: false };
        } else {
          gesture = null;
          return;
        }
        openCard.style.transition = 'none';
      };
      el.addEventListener('touchstart', function (e) {
        if (!openCard || busy) return;
        if (e.touches.length >= 2) e.preventDefault();
        begin(e);
      }, { passive: false });
      el.addEventListener('touchmove', function (e) {
        if (!openCard || busy || !gesture) return;
        e.preventDefault();
        const ts = e.touches;
        if (gesture.kind === 'pinch' && ts.length >= 2) {
          zoom = Math.max(1, Math.min(ZOOM_MAX, gesture.z0 * dist(ts[0], ts[1]) / gesture.d0));
          const mx = (ts[0].clientX + ts[1].clientX) / 2, my = (ts[0].clientY + ts[1].clientY) / 2;
          panX = mx - window.innerWidth / 2 - zoom * gesture.px;
          panY = my - window.innerHeight / 2 - zoom * gesture.py;
          if (zoom === 1) { panX = 0; panY = 0; }
        } else if (gesture.kind === 'pan' && ts.length === 1) {
          const dx = ts[0].clientX - gesture.x0, dy = ts[0].clientY - gesture.y0;
          if (Math.abs(dx) + Math.abs(dy) > 6) gesture.moved = true;
          panX = gesture.panX0 + dx;
          panY = gesture.panY0 + dy;
        } else {
          return;
        }
        clampPan();
        openCard.style.transform = cardTransform();
      }, { passive: false });
      const end = function (e) {
        if (!gesture) return;
        const wasTap = gesture.kind === 'pan' && !gesture.moved;
        if (e.touches.length >= 1 && gesture.kind === 'pinch') {
          // one finger lifted: go on moving the card with the other one
          gesture = zoom > 1 ? { kind: 'pan', x0: e.touches[0].clientX, y0: e.touches[0].clientY, panX0: panX, panY0: panY, moved: true } : null;
        } else {
          gesture = null;
        }
        if (!wasTap) quietUntil = Date.now() + 450;
        if (!gesture && openCard) openCard.style.transition = '';
      };
      el.addEventListener('touchend', end);
      el.addEventListener('touchcancel', end);
      // Safari's own pinch events: cancelling them keeps the page at its size
      ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (type) {
        el.addEventListener(type, function (e) { e.preventDefault(); }, { passive: false });
      });
    };

    const closeAlbumCard = function () {
      if (!openCard || busy) return;
      busy = true;
      resetZoom();
      const card = openCard, slot = openSlot;
      card.style.transition = '';
      // back to the photo side by the shortest way: the nearest full turn
      card.style.transform = slotTransform(slot, card.offsetWidth, Math.round(openTurn / 360) * 360);
      stage.classList.remove('is-on');
      card.setAttribute('aria-expanded', 'false');
      setTimeout(function () {
        const hadFocus = document.activeElement === card;
        card.style.transition = 'none';
        ['left', 'top', 'width', 'transform'].forEach(function (k) { card.style[k] = ''; });
        slot.appendChild(card);
        void card.offsetWidth;
        card.style.transition = '';
        if (hadFocus) card.focus({ preventScroll: true });
        openCard = openSlot = null;
        busy = false;
      }, FLIGHT_MS);
    };

    const openAlbumCard = function (card) {
      if (openCard || busy) return;
      const slot = card.parentNode;
      if (!slot || !slot.classList.contains('hfoto')) return;
      everOpened = true;
      stopPeeks();
      if (!stage) {
        stage = document.createElement('div');
        stage.className = 'hfoto-stage';
        document.body.appendChild(stage);
        stageHint = document.createElement('p');
        stageHint.className = 'hfoto-stage-hint';
        stage.appendChild(stageHint);
        // the ×: a tap anywhere on the stage closes, so the button only has to be there
        stageClose = document.createElement('button');
        stageClose.type = 'button';
        stageClose.className = 'hfoto-stage-close';
        stageClose.textContent = '×';
        stage.appendChild(stageClose);
        stage.addEventListener('click', function () { if (!inGesture()) closeAlbumCard(); });
        attachPinch(stage);
      }
      busy = true;
      const r = slot.getBoundingClientRect();
      const ratio = r.height / r.width;
      const w = Math.min(window.innerWidth * 0.84, 400, window.innerHeight * 0.8 / ratio);
      const h = w * ratio;
      card.style.transition = 'none';
      card.style.left = ((window.innerWidth - w) / 2).toFixed(1) + 'px';
      card.style.top = ((window.innerHeight - h) / 2).toFixed(1) + 'px';
      card.style.width = w.toFixed(1) + 'px';
      card.style.transform = slotTransform(slot, w, 0);
      stageHint.textContent = t('story.stageHint');
      stageClose.setAttribute('aria-label', t('story.close'));
      stage.insertBefore(card, stageHint);
      void card.offsetWidth;
      card.style.transition = '';
      openTurn = 0;
      resetZoom();
      card.style.transform = cardTransform();
      stage.classList.add('is-on');
      card.setAttribute('aria-expanded', 'true');
      card.focus({ preventScroll: true });
      openCard = card;
      openSlot = slot;
      openScrollY = window.scrollY;
      setTimeout(function () { busy = false; }, FLIGHT_MS);
    };

    // on the stage: the photo turns over to show its text; a tap on the text closes the card
    // (it goes on turning the same way round while it flies back)
    const turnAlbumCard = function () {
      if (!openCard || busy) return;
      if (openTurn >= 180) { closeAlbumCard(); return; }
      openTurn = 180;
      resetZoom();
      openCard.style.transition = '';
      openCard.style.transform = cardTransform();
      stageHint.textContent = t('story.stageHintBack');
    };

    albumCards.forEach(function (card) {
      card.addEventListener('click', function (e) {
        e.stopPropagation();                                         // on the stage, only a tap outside the card closes it
        if (card.querySelector('[contenteditable="true"]')) return;   // a text being edited in the site editor: the card stays as it is
        if (inGesture()) return;                                      // the end of a pinch or a drag is not a tap
        if (openCard === card) turnAlbumCard(); else openAlbumCard(card);
      });
      card.addEventListener('keydown', function (e) {
        if (e.target !== card || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        if (openCard === card) turnAlbumCard(); else openAlbumCard(card);
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAlbumCard();
    });
    window.addEventListener('scroll', function () {
      if (openCard && !inGesture() && zoom === 1 && Math.abs(window.scrollY - openScrollY) > 70) closeAlbumCard();
    }, { passive: true });
    window.addEventListener('resize', function () { if (!inGesture()) closeAlbumCard(); });

    if ('IntersectionObserver' in window && !lessMotion) {
      new IntersectionObserver(function (entries) {
        albumInView = entries[0].isIntersecting;
        if (albumInView && !everOpened && !peekTimer) peekTimer = setTimeout(peekNext, 350);
        if (!albumInView) stopPeeks();
      }, { threshold: 0, rootMargin: '0px 0px -22% 0px' }).observe(album);   // as soon as the top of the prints is well in view
    }
  }

  // --- 11. HERO VEIL ---
  // The hero stage is sticky inside a section 1.45 screens tall. Over the first
  // 80% of that extra scroll the veil (names, date, gold wavy line) slides up
  // off the photo; then the photo holds a moment and the page moves on.
  const heroSection = document.getElementById('hero');
  const heroVeil = document.getElementById('hero-veil');
  if (heroSection && heroVeil) {
    let veilQueued = false;
    const placeVeil = function () {
      veilQueued = false;
      const travel = heroSection.offsetHeight - window.innerHeight;
      const p = travel > 0
        ? Math.min(1, Math.max(0, (window.scrollY - heroSection.offsetTop) / (travel * 0.8)))
        : 0;
      heroVeil.style.setProperty('--veil-p', p.toFixed(3));   // lets the CSS fade the scroll hint
      heroVeil.style.transform = 'translate3d(0, ' + (-p * (heroVeil.offsetHeight + 6)).toFixed(1) + 'px, 0)';
    };
    const queueVeil = function () {
      if (!veilQueued) { veilQueued = true; requestAnimationFrame(placeVeil); }
    };
    window.addEventListener('scroll', queueVeil, { passive: true });
    window.addEventListener('resize', queueVeil);
    placeVeil();
  }

  // --- 12. «FRASE»: A SHADE BEHIND THE LETTERS OVER THE LIGHTEST SAND ---
  // css/styles.css draws, behind the quote, a copy of its words (::before, content from
  // data-shade) with a dark glow, masked to the lightest bands of the sand. Here: the
  // words of the quote (before the reference line), one line per <br>, and where the
  // quote starts inside the section (--lead-top), so the mask lines up with the bands
  // on any screen. Run again on resize, on a language change and when the text changes.
  const fraseSection = document.getElementById('extra-1');
  const frase = fraseSection ? fraseSection.querySelector('.section-lead') : null;
  if (frase) {
    const syncShade = function () {
      let txt = '';
      for (let n = frase.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 1 && n.classList.contains('frase-cita')) break;
        if (n.nodeName === 'BR') {
          // a break the CSS hides (desktop: the quote on one line) is no break in the copy either
          if (getComputedStyle(n).display !== 'none') txt += '\n';
        } else txt += n.textContent;
      }
      txt = txt.replace(/[ \t]*\n[ \t]*/g, '\n').replace(/\s+$/, '');
      if (frase.getAttribute('data-shade') !== txt) frase.setAttribute('data-shade', txt);
      const top = frase.getBoundingClientRect().top - fraseSection.getBoundingClientRect().top;
      frase.style.setProperty('--lead-top', top.toFixed(1) + 'px');
    };
    let shadeQueued = false;
    const queueShade = function () {
      if (!shadeQueued) { shadeQueued = true; requestAnimationFrame(function () { shadeQueued = false; syncShade(); }); }
    };
    syncShade();
    window.addEventListener('load', queueShade);
    window.addEventListener('resize', queueShade);
    document.addEventListener('langchange', queueShade);
    if (window.MutationObserver) new MutationObserver(queueShade).observe(frase, { childList: true, characterData: true, subtree: true });
  }

  // --- 13. «DÓNDE Y CUÁNDO»: FALLING FLOWERS ---
  // Small white flowers drift down the section, three or four
  // at a time at different heights, slowly, rocking and swaying from side to side as they
  // fall, and pile up at the bottom like the sand of an hourglass. Where a flower lands it
  // rests on the ones already there (a height per 4px column); once the pile is as high as
  // it may be, new flowers settle on it for a moment and fade. A <canvas> behind the content
  // (css/styles.css), running only while the section is on screen.
  // The same rain runs, on its own, in each section listed at the end (rainSections).
  const flowerRain = function (rainHost) {
    const rainCanvas = document.createElement('canvas');
    const rainCtx = rainCanvas.getContext ? rainCanvas.getContext('2d') : null;
    if (!rainCtx) return;
    rainCanvas.className = 'arena-canvas flores-lluvia';
    rainCanvas.setAttribute('aria-hidden', 'true');
    rainHost.insertBefore(rainCanvas, rainHost.firstChild);

    // one flower drawn once, then stamped: five round white petals with a cream edge,
    // a golden centre and a faint shadow
    const SPRITE = 64;
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = SPRITE;
    const sc = sprite.getContext('2d');
    if (sc) {
      sc.translate(SPRITE / 2, SPRITE / 2);
      sc.shadowColor = 'rgba(40, 52, 28, 0.25)';
      sc.shadowBlur = 3;
      sc.shadowOffsetY = 1.5;
      for (let i = 0; i < 5; i++) {
        sc.save();
        sc.rotate(i * Math.PI * 2 / 5);
        const g = sc.createRadialGradient(0, -10, 1, 0, -11, 11);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.75, '#fcf8ef');
        g.addColorStop(1, '#eee5d1');
        sc.fillStyle = g;
        sc.beginPath();
        sc.ellipse(0, -11, 8, 11, 0, 0, Math.PI * 2);
        sc.fill();
        sc.restore();
      }
      sc.shadowColor = 'transparent';
      const h = sc.createRadialGradient(-1.5, -1.5, 0.5, 0, 0, 5.5);
      h.addColorStop(0, '#fbe08a');
      h.addColorStop(1, '#c9922e');
      sc.fillStyle = h;
      sc.beginPath();
      sc.arc(0, 0, 5, 0, Math.PI * 2);
      sc.fill();
    }

    const COL = 4;            // px per column of the pile
    // three or four in the air within each screenful of the section (it is taller than
    // the screen), so the guest always sees a few on their way
    let AT_ONCE = 4, GAP_S = 3;
    let RW = 0, RH = 0, rcols = 0, pile = null, capPx = 0;
    let falling = [], landed = [], rainRunning = false, rainLast = 0, nextIn = 0, clock = 0;

    const rainSetup = function () {
      const r = rainHost.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      RW = Math.max(1, Math.round(r.width));
      RH = Math.max(1, Math.round(r.height));
      rainCanvas.width = RW * dpr;
      rainCanvas.height = RH * dpr;
      rainCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rcols = Math.ceil(RW / COL) + 1;
      pile = new Float32Array(rcols);
      capPx = Math.min(80, RH * 0.1);
      AT_ONCE = Math.max(4, Math.round(3.5 * RH / Math.max(300, window.innerHeight)));
      GAP_S = (RH / 34) / AT_ONCE;   // fall time (about 34 px/s) shared out between them
      falling = [];
      landed = [];
      nextIn = 0;
      // start with the section already sprinkled: one flower at each height on the way down
      for (let i = 0; i < AT_ONCE; i++) {
        spawn();
        falling[falling.length - 1].y = RH * (i + Math.random() * 0.6) / AT_ONCE;
      }
    };

    const spawn = function () {
      const size = 17 + Math.random() * 10;
      falling.push({
        bx: RW * (0.06 + Math.random() * 0.88),   // the line it sways around
        x: 0, y: -size,
        s: size,
        vy: 26 + Math.random() * 16,              // slow, but not too slow
        amp: 10 + Math.random() * 18,             // how far it sways
        w: 0.7 + Math.random() * 0.6,             // how fast it sways
        ph: Math.random() * Math.PI * 2,
        r0: Math.random() * Math.PI * 2,
        rot: 0
      });
    };

    // the top of the pile under a flower of size s at x
    const groundAt = function (x, s) {
      const c0 = Math.max(0, Math.floor((x - s * 0.4) / COL));
      const c1 = Math.min(rcols - 1, Math.floor((x + s * 0.4) / COL));
      let m = 0;
      for (let c = c0; c <= c1; c++) if (pile[c] > m) m = pile[c];
      return RH - m;
    };

    const stamp = function (f, alpha) {
      rainCtx.save();
      rainCtx.globalAlpha = alpha;
      rainCtx.translate(f.x, f.y);
      rainCtx.rotate(f.rot);
      rainCtx.drawImage(sprite, -f.s / 2, -f.s / 2, f.s, f.s);
      rainCtx.restore();
    };

    const rainStep = function (t) {
      if (!rainRunning) return;
      const dt = Math.min(0.05, rainLast ? (t - rainLast) / 1000 : 0.016);
      rainLast = t;
      clock += dt;
      // a new one now and then, so three or four are on their way at different heights
      nextIn -= dt;
      if (nextIn <= 0 && falling.length < AT_ONCE) {
        spawn();
        nextIn = GAP_S * (0.6 + Math.random() * 0.8);
      }
      const still = [];
      for (let i = 0; i < falling.length; i++) {
        const f = falling[i];
        f.y += f.vy * dt;
        const sway = Math.sin(clock * f.w + f.ph);
        f.x = f.bx + f.amp * sway;
        f.rot = f.r0 + 0.55 * Math.sin(clock * f.w + f.ph + 0.6);   // rocking as it swings
        const g = groundAt(f.x, f.s);
        if (f.y + f.s * 0.3 >= g) {
          f.y = g - f.s * 0.3;
          const full = RH - g >= capPx;
          landed.push({ x: f.x, y: f.y, s: f.s, rot: f.rot, fade: full ? 1 : 0 });
          if (!full) {
            const c0 = Math.max(0, Math.floor((f.x - f.s * 0.45) / COL));
            const c1 = Math.min(rcols - 1, Math.floor((f.x + f.s * 0.45) / COL));
            const top = RH - (f.y - f.s * 0.12);
            for (let c = c0; c <= c1; c++) if (pile[c] < top) pile[c] = top;
          }
        } else still.push(f);
      }
      falling = still;
      rainCtx.clearRect(0, 0, RW, RH);
      const kept = [];
      for (let i = 0; i < landed.length; i++) {
        const l = landed[i];
        if (l.fade) {
          l.fade += dt;                     // a flower that found the pile full fades in 2.5s
          if (l.fade > 3.5) continue;
          stamp(l, Math.max(0, 1 - (l.fade - 1) / 2.5));
        } else stamp(l, 1);
        kept.push(l);
      }
      landed = kept;
      for (let i = 0; i < falling.length; i++) stamp(falling[i], 1);
      requestAnimationFrame(rainStep);
    };

    const rainStart = function () {
      if (rainRunning) return;
      rainRunning = true;
      rainLast = 0;
      requestAnimationFrame(rainStep);
    };

    rainSetup();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) rainStart(); else rainRunning = false;
      }, { threshold: 0 }).observe(rainHost);
    } else rainStart();

    let rainResize = 0;
    const rainResized = function () {
      clearTimeout(rainResize);
      rainResize = setTimeout(function () {
        const r = rainHost.getBoundingClientRect();
        if (Math.round(r.width) === RW && Math.round(r.height) === RH) return;
        rainSetup();
      }, 200);
    };
    if ('ResizeObserver' in window) new ResizeObserver(rainResized).observe(rainHost);
    else window.addEventListener('resize', rainResized);
  };
  // «Dónde y cuándo» (add 'intro' here to have it in «Nuestra historia» too)
  const rainSections = ['locations'];
  rainSections.forEach(function (id) {
    const el = document.getElementById(id);
    if (el) flowerRain(el);
  });

  // --- 14. FAR SECTIONS REST ---
  // A section more than one screen away from the visible part gets .is-lejos: css/styles.css
  // stops its animations and hides its drawings and canvases (the texts stay, so links, find in
  // page and screen readers still reach them). Each animated piece is a layer of its own for the
  // browser, and whatever is painted over it becomes one too, so with every section awake a
  // phone held about 150 layers and ran out of graphics memory when the guest zoomed in.
  if ('IntersectionObserver' in window) {
    const restWatcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.target.classList.toggle('is-lejos', !e.isIntersecting); });
    }, { rootMargin: '100% 0px 100% 0px' });
    Array.prototype.forEach.call(document.querySelectorAll('#main-content > header, #main-content > section, #main-content > footer'), function (el) {
      restWatcher.observe(el);
    });
  }

})();
