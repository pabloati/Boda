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

  function openEnvelope() {
    // 1. Play background music on user gesture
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

  function needsReturnStop() {
    return !!(busSelect && busSelect.value.startsWith('Si') &&
      busTypeSelect && busTypeSelect.value !== 'Ida');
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

    const statusEl = document.querySelector('input[name="attendanceStatus"]:checked');
    const status = statusEl ? statusEl.value : 'asistire';

    const attending = status === 'asistire';
    const bus = attending ? readValue('guest-bus', 'No, voy por mi cuenta') : '';
    const busType = attending && bus.startsWith('Si') ? readValue('guest-bus-type', 'Ida y vuelta') : '';

    const returnStopEl = document.querySelector('input[name="returnStop"]:checked');
    const returnStop = attending && needsReturnStop() && returnStopEl ? returnStopEl.value : '';

    const diet = attending ? readValue('guest-diet', 'Ninguna') : '';
    const menu = attending ? readValue('guest-menu', 'Ninguno') : '';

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

  // Back to a blank form: reset() restores the defaults in the HTML, but the
  // fields shown or hidden by section 6 have to be put back by hand.
  function resetRsvpForm() {
    rsvpForm.reset();
    if (rsvpAttendanceDetails) rsvpAttendanceDetails.style.display = 'block';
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

      if (data.status === 'asistire' && needsReturnStop() && !data.returnStop) {
        alert(t('rsvp.alertReturnStop'));
        if (returnStopGroup) returnStopGroup.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      sending = true;
      if (submitButton) submitButton.disabled = true;
      const spinner = '<i class="fa-solid fa-spinner fa-spin"></i> ';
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

  if (btnCopyIban && ibanValue) {
    btnCopyIban.addEventListener('click', function () {
      const iban = ibanValue.textContent.trim();
      copyToClipboard(iban, function () {
        btnCopyIban.classList.add('copied');
        btnCopyIban.innerHTML = '<i class="fa-solid fa-check"></i> ' + t('copy.done');

        setTimeout(() => {
          btnCopyIban.classList.remove('copied');
          btnCopyIban.innerHTML = '<span id="copy-text" data-i18n="gifts.copy">' + t('gifts.copy') + '</span>';
        }, 2500);
      });
    });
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

  // --- 10c. OUR STORY: the three prints turn over ---
  // Each .hfoto-card has the photo on the front and its text on the back. A tap moves the card to
  // a fixed layer over the page (so no section can clip it or paint over it), where it flies to
  // the middle of the screen, grows and turns over. There, each tap on the card turns it again
  // (text, photo, text…); a tap outside, Esc or scrolling away sends it back to its slot. Until the guest opens one, the prints take turns to swing
  // round and show their back for a moment, as the hint that there is something behind.
  const album = document.getElementById('historia-album');
  const albumCards = album ? Array.prototype.slice.call(album.querySelectorAll('.hfoto-card')) : [];
  if (album && albumCards.length) {
    const FLIGHT_MS = lessMotion ? 0 : 850;
    let stage = null, stageHint = null, openTurn = 0, openCard = null, openSlot = null, openScrollY = 0, busy = false;
    let everOpened = false, peekTimer = null, peekTurn = 0, albumInView = false;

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

    const closeAlbumCard = function () {
      if (!openCard || busy) return;
      busy = true;
      const card = openCard, slot = openSlot;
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
        stage.addEventListener('click', closeAlbumCard);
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
      stage.insertBefore(card, stageHint);
      void card.offsetWidth;
      card.style.transition = '';
      openTurn = 180;
      card.style.transform = 'translate(0px, 0px) scale(1) rotateY(180deg) rotate(0deg)';
      stage.classList.add('is-on');
      card.setAttribute('aria-expanded', 'true');
      card.focus({ preventScroll: true });
      openCard = card;
      openSlot = slot;
      openScrollY = window.scrollY;
      setTimeout(function () { busy = false; }, FLIGHT_MS);
    };

    // on the stage: half a turn more, always the same way round
    const turnAlbumCard = function () {
      if (!openCard || busy) return;
      openTurn += 180;
      openCard.style.transform = 'translate(0px, 0px) scale(1) rotateY(' + openTurn + 'deg) rotate(0deg)';
    };

    albumCards.forEach(function (card) {
      card.addEventListener('click', function (e) {
        e.stopPropagation();                                         // on the stage, only a tap outside the card closes it
        if (card.querySelector('[contenteditable="true"]')) return;   // a text being edited in the site editor: the card stays as it is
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
      if (openCard && Math.abs(window.scrollY - openScrollY) > 70) closeAlbumCard();
    }, { passive: true });
    window.addEventListener('resize', closeAlbumCard);

    if ('IntersectionObserver' in window && !lessMotion) {
      new IntersectionObserver(function (entries) {
        albumInView = entries[0].isIntersecting;
        if (albumInView && !everOpened && !peekTimer) peekTimer = setTimeout(peekNext, 350);
        if (!albumInView) stopPeeks();
      }, { threshold: 0, rootMargin: '0px 0px -22% 0px' }).observe(album);   // as soon as the top of the prints is well in view
    }
  }

  // --- 11. HERO VEIL ---
  // The hero stage is sticky inside a section 1.25 screens tall. Over the first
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

  // --- 13. COUNTDOWN: FALLING SAND ---
  // A thin stream of sand falls from the top of the countdown, in the middle (behind the
  // title, the numbers and the calendar link), and piles up at the bottom into a little
  // mound. The mound is a height per column of 2px; a grain that lands slides down to a
  // lower neighbour while there is one more than a cell lower, which makes a cone. Once the
  // mound reaches its height the stream goes on and the new grains just sink into it.
  // Drawn on a <canvas> behind the text (css/styles.css); it only runs while the section
  // is on screen.
  const sandHost = document.getElementById('countdown');
  const sandCanvas = sandHost ? document.createElement('canvas') : null;
  const sandCtx = sandCanvas && sandCanvas.getContext ? sandCanvas.getContext('2d') : null;
  if (sandHost && sandCtx) {
    sandCanvas.className = 'arena-canvas';
    sandCanvas.setAttribute('aria-hidden', 'true');
    sandHost.insertBefore(sandCanvas, sandHost.firstChild);

    const CELL = 2;                       // px per column of the mound
    const SAND_RATE = 140;                // grains a second in the stream
    const GRAIN_COLOURS = ['#c98a48', '#dba05f', '#b9783a', '#e6b877'];
    let W = 0, H = 0, cols = 0, heights = null, capCells = 0, srcX = 0;
    let grains = [], running = false, lastT = 0, spawnAcc = 0;

    const setup = function () {
      const r = sandHost.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      sandCanvas.width = W * dpr;
      sandCanvas.height = H * dpr;
      sandCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / CELL);
      heights = new Float32Array(cols);
      capCells = Math.max(6, Math.round(Math.min(H * 0.22, 110) / CELL));   // the mound's top
      srcX = Math.round(W / 2);   // in the middle, behind the numbers and the texts
      grains = [];
      measureCouple();
      // the mound starts already a little made: the sand of about 15 seconds of stream on
      // phones, 22 on desktop (wider screens, wider mound)
      const preSeconds = window.matchMedia && window.matchMedia('(min-width: 769px)').matches ? 22 : 15;
      for (let i = 0; i < preSeconds * SAND_RATE; i++) {
        addGrainToMound(Math.max(0, Math.min(cols - 1, Math.floor((srcX + (Math.random() - 0.5) * 5) / CELL))));
      }
    };

    // where a grain landing on column c comes to rest: it rolls down while a neighbour is
    // lower by more than `slip` (a little random, so the slopes are not perfectly straight;
    // under one cell, so the mound is lower and wider than a 45° cone)
    const settle = function (c) {
      const slip = 0.62 + Math.random() * 0.3;
      for (let guard = 0; guard < cols; guard++) {
        const l = c > 0 ? heights[c - 1] : Infinity;
        const rr = c < cols - 1 ? heights[c + 1] : Infinity;
        const here = heights[c];
        const canL = here - l > slip, canR = here - rr > slip;
        if (canL && canR) c += Math.random() < 0.5 ? -1 : 1;
        else if (canL) c -= 1;
        else if (canR) c += 1;
        else break;
      }
      return c;
    };

    const addGrainToMound = function (c) {
      c = settle(c);
      if (heights[c] < capCells) heights[c] += 0.5;   // half a cell a grain: smoother slopes
    };

    const drawMound = function () {
      const top = H - capCells * CELL;
      const grad = sandCtx.createLinearGradient(0, top, 0, H);
      grad.addColorStop(0, '#e2b06a');
      grad.addColorStop(1, '#c98d4c');
      sandCtx.fillStyle = grad;
      sandCtx.beginPath();
      sandCtx.moveTo(0, H);
      for (let c = 0; c < cols; c++) sandCtx.lineTo(c * CELL + CELL / 2, H - heights[c] * CELL);
      sandCtx.lineTo(W, H);
      sandCtx.closePath();
      sandCtx.fill();
    };

    // --- the couple: two plain dark-brown silhouettes, drawn round and soft (cartoon-like,
    // with shoes) that walk in from the sides, he from the left and she from the right,
    // meet in the middle and kiss, then stay so. As tall as from the bottom of the section
    // to the top of the calendar link. Measured in setup(); `walkT` counts from the first
    // frame on screen.
    const calBtn = document.getElementById('btn-add-calendar');
    const ink = '#3b2416';  // dark brown
    let figH = 60, walkT = -1;
    let WALK_S = 7.6;       // seconds to reach the middle (4.6 on phones, set in measureCouple)
    const LEAN_S = 0.8;     // seconds to lean into the kiss

    const measureCouple = function () {
      const hostTop = sandHost.getBoundingClientRect().top;
      figH = calBtn ? H - (calBtn.getBoundingClientRect().top - hostTop) : H * 0.2;
      figH = Math.max(40, Math.min(figH, H * 0.6));
      // phones: a narrower stage, so they get there 3 seconds sooner
      WALK_S = window.matchMedia && window.matchMedia('(max-width: 768px)').matches ? 4.6 : 7.6;
    };

    // a limb in two pieces (thigh and shin, or upper arm and forearm) as one thick stroke
    // with round ends and a round joint: start point, then each piece's angle from straight
    // down (positive = towards where the figure faces)
    const limb = function (c, dir, x0, y0, a1, l1, a2, l2, w) {
      const x1 = x0 + dir * Math.sin(a1) * l1, y1 = y0 + Math.cos(a1) * l1;
      const x2 = x1 + dir * Math.sin(a2) * l2, y2 = y1 + Math.cos(a2) * l2;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);   // through the knee or elbow itself, so the bend shows;
      c.lineTo(x2, y2);   // the thick line with round joins keeps it soft
      c.stroke();
      return { x: x2, y: y2, a: a2 };
    };

    // one figure, feet at (x, H): dir 1 faces right, -1 left; phase drives the walk
    // (one stride per 2π), amp how far the legs and arms swing (0 standing), lean tilts
    // it forward from the feet, hug brings the front arm round the other one
    // d (dancing): dance 0..1 how much of a dance, beat the music's count (one per beat),
    // spin the width while turning round (1 facing, -1 the other way), flare how much the
    // skirt opens in a turn
    const drawFigure = function (x, dir, phase, amp, lean, hug, woman, d) {
      const h = woman ? figH * 0.93 : figH;
      const c = sandCtx;
      const walk = amp > 0 ? amp / 0.5 : 0;   // 0..1, how much of a walk
      const dance = d ? d.dance : 0;
      const beat = d ? d.beat : 0;
      c.save();
      c.translate(x, H);
      if (d && d.spin !== 1) c.scale(d.spin, 1);   // a turn on the spot
      // a little forward when walking, more in the kiss; dancing, the body sways to the
      // beat; up and down with the steps (and a bounce on each beat when dancing)
      c.rotate((lean + 0.035 * walk * (1 - dance)) * dir + dance * 0.09 * Math.sin(beat * Math.PI));
      c.translate(0, -h * (0.014 * walk * (1 - dance) * (0.5 + 0.5 * Math.cos(phase * 2)) + 0.045 * dance * Math.abs(Math.sin(beat * Math.PI))));
      c.fillStyle = ink;
      c.strokeStyle = ink;
      c.lineCap = 'round';
      c.lineJoin = 'round';

      const hipY = woman ? h * 0.46 : h * 0.48;
      const shY = woman ? h * 0.75 : h * 0.77;
      const X = function (v) { return dir * v * h; };   // x in heights, towards where the figure faces
      const Y = function (v) { return -v * h; };        // y in heights above the feet

      if (!woman) {
        // trousers: the thigh swings, the knee bends as the leg comes forward, a round shoe at the end
        const half = hipY * 0.52;
        [0, Math.PI].forEach(function (off) {
          const p = phase + off;
          // a human step: the thigh swings a little further forward than back; the knee
          // folds well up while the leg swings through (most just after it leaves the
          // ground) and gives a little as the foot takes the weight
          const thigh = amp * (0.9 * Math.sin(p) + 0.1);
          const knee = walk * (1.05 * Math.pow(Math.max(0, Math.cos(p + 0.35)), 1.3) + 0.18 * Math.max(0, Math.sin(p)));
          const foot = limb(c, dir, 0, -hipY, thigh, half, thigh - knee, half, h * 0.09);
          c.beginPath();
          c.ellipse(foot.x + X(0.035), Math.min(foot.y, 0) - h * 0.022, h * 0.062, h * 0.032, dir * (foot.a * 0.4), 0, Math.PI * 2);
          c.fill();
        });
        // the seat, joining the legs to the coat
        c.beginPath();
        c.ellipse(0, Y(0.47), h * 0.1, h * 0.06, 0, 0, Math.PI * 2);
        c.fill();
        // a morning coat (semichaqué): round shoulders, closed at the waist, cut away
        // towards the back into a short rounded tail
        c.beginPath();
        c.moveTo(X(0.04), Y(0.785));
        c.bezierCurveTo(X(0.13), Y(0.79), X(0.15), Y(0.74), X(0.14), Y(0.66));
        c.bezierCurveTo(X(0.13), Y(0.58), X(0.12), Y(0.55), X(0.1), Y(0.52));
        c.bezierCurveTo(X(0.06), Y(0.47), X(0.0), Y(0.44), X(-0.05), Y(0.37));
        c.bezierCurveTo(X(-0.08), Y(0.32), X(-0.13), Y(0.3), X(-0.14), Y(0.36));
        c.bezierCurveTo(X(-0.15), Y(0.47), X(-0.15), Y(0.6), X(-0.14), Y(0.66));
        c.bezierCurveTo(X(-0.15), Y(0.74), X(-0.13), Y(0.79), X(-0.04), Y(0.785));
        c.closePath();
        c.fill();
      } else {
        // her feet, under the dress: small shoes that slide forward with each step, so the
        // toe of the one in front peeps out under the hem
        [0, Math.PI].forEach(function (off) {
          const fx = 0.1 + 0.16 * walk * Math.max(0, Math.sin(phase + off)) + (walk ? 0 : 0.06);
          c.beginPath();
          c.ellipse(X(fx), -h * 0.02, h * 0.05, h * 0.024, 0, 0, Math.PI * 2);
          c.fill();
        });
        // a wedding dress down to the floor: fitted to the waist, then a full skirt with a
        // short train behind; the front of the hem moves with each step
        const kick = 0.035 * walk * Math.sin(phase) + (d ? d.flare : 0);
        c.beginPath();
        c.moveTo(X(0.035), Y(0.765));
        c.bezierCurveTo(X(0.1), Y(0.77), X(0.115), Y(0.72), X(0.1), Y(0.67));
        c.bezierCurveTo(X(0.085), Y(0.62), X(0.065), Y(0.6), X(0.07), Y(0.56));
        c.bezierCurveTo(X(0.12), Y(0.45), X(0.2 + kick), Y(0.2), X(0.22 + kick), Y(0.0));
        c.bezierCurveTo(X(0.1), Y(-0.012), X(-0.2), Y(-0.012), X(-0.34), Y(0.0));
        c.bezierCurveTo(X(-0.25), Y(0.08), X(-0.12), Y(0.35), X(-0.07), Y(0.56));
        c.bezierCurveTo(X(-0.065), Y(0.6), X(-0.085), Y(0.62), X(-0.1), Y(0.67));
        c.bezierCurveTo(X(-0.115), Y(0.72), X(-0.1), Y(0.77), X(-0.035), Y(0.765));
        c.closePath();
        c.fill();
      }

      // arms: swinging against the legs with a soft elbow; in the kiss the front one goes
      // forward round the other's waist
      const armW = h * (woman ? 0.055 : 0.07);
      const up = h * 0.15, fore = h * 0.15;
      [0, Math.PI].forEach(function (off, i) {
        // loose arms: a wide swing against the legs, trailing them a little, and the
        // forearm bending more as the arm comes forward, then hanging as it goes back
        const p = phase + off - 0.3;
        let a1 = -amp * 0.95 * Math.sin(p);
        let a2 = a1 + 0.3 + walk * (0.15 + 0.5 * Math.max(0, -Math.sin(p)));
        if (dance) {
          // dancing: arms up, waving to the beat, one up while the other comes down
          const da1 = 2.45 + 0.4 * Math.sin(beat * Math.PI + off);
          const da2 = da1 + 0.55 + 0.25 * Math.sin(beat * Math.PI * 2 + off);
          a1 = a1 * (1 - dance) + da1 * dance;
          a2 = a2 * (1 - dance) + da2 * dance;
        }
        if (i === 0) { a1 = a1 * (1 - hug) + 0.95 * hug; a2 = a2 * (1 - hug) + 1.7 * hug; }
        const hand = limb(c, dir, dir * h * 0.01, -shY + h * 0.035, a1, up, a2, fore, armW);
        // the hand: a little oval along the forearm, just wider than the wrist
        c.beginPath();
        c.ellipse(hand.x + dir * Math.sin(a2) * h * 0.018, hand.y + Math.cos(a2) * h * 0.018,
          h * (woman ? 0.03 : 0.036), h * (woman ? 0.04 : 0.048), -dir * a2, 0, Math.PI * 2);
        c.fill();
      });

      // neck and a big round head (cartoon proportions): a little hair for him; for her,
      // a bun at the back and a veil falling from it down her back, half see-through
      const headY = woman ? -h * 0.86 : -h * 0.88;
      const r = h * (woman ? 0.09 : 0.095);
      c.lineWidth = h * 0.06;
      c.beginPath();
      c.moveTo(0, -shY);
      c.lineTo(X(0.008), headY + r * 0.5);
      c.stroke();
      c.beginPath();
      c.ellipse(X(0.006), headY, r * 0.96, r, 0, 0, Math.PI * 2);
      c.fill();
      if (woman) {
        c.beginPath();
        c.arc(X(-0.075), headY - r * 0.35, r * 0.48, 0, Math.PI * 2);   // the bun
        c.fill();
        const flow = 0.02 * walk * Math.sin(phase * 0.5) + 0.04 * dance * Math.abs(Math.sin(beat * Math.PI)) + (d ? d.flare * 0.6 : 0);
        c.save();
        c.globalAlpha = 0.5;
        c.beginPath();
        c.moveTo(X(-0.06), headY - r * 0.75);
        c.bezierCurveTo(X(-0.2 - flow), headY + h * 0.05, X(-0.24 - flow), headY + h * 0.3, X(-0.2 - flow), headY + h * 0.46);
        c.bezierCurveTo(X(-0.14), headY + h * 0.42, X(-0.1), headY + h * 0.2, X(-0.05), headY + r * 0.2);
        c.closePath();
        c.fill();
        c.restore();
      } else {
        c.beginPath();
        c.ellipse(X(-0.008), headY - r * 0.3, r * 1.02, r * 0.75, -dir * 0.15, Math.PI, Math.PI * 2);
        c.fill();
      }
      c.restore();
    };

    const drawCouple = function (dt) {
      if (walkT < 0) return;
      walkT += dt;
      const meetGap = figH * 0.19;                       // each one's distance from the middle when they meet
      const k = Math.min(1, walkT / WALK_S);
      const walking = k < 1;
      // they come in dancing, to a beat of half a second: a step on each beat (they move
      // in little pushes, gliding at the start of the beat and settling at its end), the
      // body bouncing and swaying, the arms up; each one turns round on the spot once
      // on the way. The last steps slow down, the dance fades and they kiss.
      const BEAT = 0.5;
      const bt = Math.min(walkT, WALK_S) / BEAT;
      const nb = WALK_S / BEAT;
      const fr = bt - Math.floor(bt);
      const stepped = (Math.floor(bt) + fr * fr * (3 - 2 * fr)) / nb;
      const ease = k >= 1 ? 1 : (stepped < 0.85 ? stepped / 0.85 * 0.92 : 0.92 + 0.08 * (1 - Math.pow(1 - Math.min(1, (stepped - 0.85) / 0.15), 2)));
      const startOff = W / 2 + figH * 0.4;                // they start just off the edges
      const off = startOff + (meetGap - startOff) * ease;
      const phase = bt * Math.PI;                          // one leg per beat
      const amp = walking ? 0.45 * Math.min(1, (1 - k) / 0.1) : 0;
      const dance = walking ? Math.min(1, (1 - k) / 0.08, walkT / 0.4) : 0;
      const kiss = walking ? 0 : Math.min(1, (walkT - WALK_S) / LEAN_S);
      const lean = kiss * 0.13;
      // a turn: over three beats from `from`, a full turn round on the spot: the figure's
      // width goes 1 → 0 → -1 (seen from the back) → 0 → 1, eased so it speeds up and
      // slows down like a real twirl; the skirt and the veil fly out while it lasts
      const TURN_BEATS = 3;
      const turn = function (from) {
        const u = (bt - from) / TURN_BEATS;
        if (!walking || u <= 0 || u >= 1) return { spin: 1, flare: 0, on: 0 };
        const e = u * u * (3 - 2 * u);
        return { spin: Math.cos(e * Math.PI * 2), flare: 0.15 * Math.sin(u * Math.PI), on: Math.sin(u * Math.PI) };
      };
      const herTurn = turn(nb * 0.22), hisTurn = turn(nb * 0.5);
      drawFigure(W / 2 - off, 1, phase, amp, lean, kiss, false, { dance: dance, beat: bt, spin: hisTurn.spin, flare: 0 });
      drawFigure(W / 2 + off, -1, phase + 1.9, amp, lean, kiss, true, { dance: dance, beat: bt + 0.5, spin: herTurn.spin, flare: herTurn.flare });
    };

    let lastDt = 0;
    const draw = function () {
      sandCtx.clearRect(0, 0, W, H);
      drawMound();
      for (let i = 0; i < grains.length; i++) {
        const g = grains[i];
        sandCtx.fillStyle = g.col;
        sandCtx.fillRect(g.x, g.y, 1.6, 1.6);
      }
      drawCouple(lastDt);
      lastDt = 0;
    };

    const step = function (t) {
      if (!running) return;
      const dt = Math.min(0.05, lastT ? (t - lastT) / 1000 : 0.016);
      lastT = t;
      // a thin stream: about 140 grains a second, a few px wide
      spawnAcc += dt * SAND_RATE;
      while (spawnAcc >= 1) {
        spawnAcc -= 1;
        grains.push({
          x: srcX + (Math.random() - 0.5) * 5,
          y: -2 - Math.random() * 6,
          vy: 30 + Math.random() * 40,
          col: GRAIN_COLOURS[(Math.random() * GRAIN_COLOURS.length) | 0]
        });
      }
      const keep = [];
      for (let i = 0; i < grains.length; i++) {
        const g = grains[i];
        g.vy = Math.min(g.vy + 900 * dt, 520);
        g.y += g.vy * dt;
        g.x += (Math.random() - 0.5) * 0.6;
        const c = Math.max(0, Math.min(cols - 1, Math.floor(g.x / CELL)));
        if (g.y >= H - heights[c] * CELL - 1) addGrainToMound(c);
        else keep.push(g);
      }
      grains = keep;
      lastDt = dt;
      draw();
      requestAnimationFrame(step);
    };

    const start = function () {
      if (running) return;
      running = true;
      lastT = 0;
      if (walkT < 0) walkT = 0;   // the couple sets off the first time the section is seen
      requestAnimationFrame(step);
    };
    const stop = function () { running = false; };

    // it runs for everyone, also with reduced motion (the couple's choice: a slow, small
    // movement in one corner)
    setup();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) start(); else stop();
      }, { threshold: 0 }).observe(sandHost);
    } else start();

    // a new size (rotation, fonts arriving, texts edited): start again on the new box
    let sandResize = 0;
    const resized = function () {
      clearTimeout(sandResize);
      sandResize = setTimeout(function () {
        const r = sandHost.getBoundingClientRect();
        if (Math.round(r.width) === W && Math.round(r.height) === H) return;   // phones fire resize on scroll
        setup();
        draw();
      }, 200);
    };
    if ('ResizeObserver' in window) new ResizeObserver(resized).observe(sandHost);
    else window.addEventListener('resize', resized);
  }

  // --- 14. «NUESTRA HISTORIA»: FALLING FLOWERS ---
  // Small white flowers (like the ones on the vine) drift down the section, three or four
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

})();
