// Ustaw aktualny rok w stopce
document.getElementById('year').textContent = new Date().getFullYear();

// ===== Elementy formularza =====
const form = document.getElementById('quote-form');
if (form) {

const status = document.getElementById('form-status');
const phoneInput = document.getElementById('phone');
const phoneWarning = document.getElementById('phone-warning');

// Rodzaj sprzątania (akordeon — rozwija tylko opis, wybór jednej opcji)
const cleaningAccordion = document.getElementById('cleaning-accordion');
const cleaningItems = Array.from(cleaningAccordion.querySelectorAll('.accordion-item'));
const cleaningTypeInput = document.getElementById('cleaning-type-input');
const cleaningTypeWarning = document.getElementById('cleaning-type-warning');

// Rodzaj obiektu (kafelki, wybór jednej opcji) — widoczne od razu
const objectTypeTiles = document.getElementById('object-type-tiles');
const objectTypeButtons = Array.from(objectTypeTiles.querySelectorAll('.tile-option'));
const objectTypeInput = document.getElementById('object-type-input');
const objectTypeWarning = document.getElementById('object-type-warning');

// Metraż — tylko dodatnie liczby całkowite
const areaInput = document.getElementById('area');

// Polski numer telefonu: dokładnie 9 cyfr (bez +48)
const PHONE_PATTERN = /^[0-9]{9}$/;

// ===== Telefon: tylko cyfry, dynamiczny komunikat ostrzegawczy =====
phoneInput.addEventListener('input', function () {
  phoneInput.value = phoneInput.value.replace(/[^0-9]/g, '').slice(0, 9);
  updatePhoneWarning();
});

phoneInput.addEventListener('blur', updatePhoneWarning);

function updatePhoneWarning() {
  const value = phoneInput.value.trim();
  const showWarning = value.length > 0 && !PHONE_PATTERN.test(value);
  phoneWarning.hidden = !showWarning;
  phoneInput.classList.toggle('invalid', showWarning);
}

// ===== Metraż: tylko dodatnie liczby całkowite =====
areaInput.addEventListener('input', function () {
  areaInput.value = areaInput.value.replace(/[^0-9]/g, '');
});

// ===== Akordeon: Rodzaj sprzątania — klik rozwija/zwija TYLKO opis danej karty =====
cleaningItems.forEach((item) => {
  const header = item.querySelector('.accordion-header');
  const panel = item.querySelector('.accordion-panel');

  header.addEventListener('click', function () {
    const isActive = item.classList.contains('active');

    // Zwiń wszystkie karty i wyczyść zaznaczenie — wybór jest jeden na raz
    cleaningItems.forEach((other) => {
      other.classList.remove('active');
      other.querySelector('.accordion-panel').style.maxHeight = '0px';
    });

    if (isActive) {
      // Kliknięcie ponownie zwija kartę i usuwa wybór
      cleaningTypeInput.value = '';
      return;
    }

    // Rozwiń opis wybranej karty i zaznacz ją jako wybrany wariant
    item.classList.add('active');
    panel.style.maxHeight = panel.querySelector('.accordion-panel-inner').scrollHeight + 'px';
    cleaningTypeInput.value = item.dataset.value;
    cleaningTypeWarning.hidden = true;
  });
});

// ===== Kafelki: Rodzaj obiektu (jedna opcja) =====
objectTypeButtons.forEach((btn) => {
  btn.addEventListener('click', function () {
    const isActive = btn.classList.contains('active');
    objectTypeButtons.forEach((b) => b.classList.remove('active'));

    if (isActive) {
      objectTypeInput.value = '';
      return;
    }

    btn.classList.add('active');
    objectTypeInput.value = btn.dataset.value;
    objectTypeWarning.hidden = true;
  });
});

// Po zmianie rozmiaru okna — przelicz wysokość rozwiniętej karty opisu (żeby nie "obcinało" treści)
window.addEventListener('resize', function () {
  cleaningItems.forEach((item) => {
    if (item.classList.contains('active')) {
      const panel = item.querySelector('.accordion-panel');
      panel.style.maxHeight = panel.querySelector('.accordion-panel-inner').scrollHeight + 'px';
    }
  });
});

// ===== Wysyłka formularza (Formspree) =====
form.addEventListener('submit', function (e) {
  e.preventDefault();

  const name = form.name.value.trim();
  const phone = phoneInput.value.trim();
  const cleaningType = cleaningTypeInput.value;
  const objectType = objectTypeInput.value;

  if (!name || !phone) {
    status.textContent = 'Proszę wypełnić wszystkie wymagane pola (*).';
    status.className = 'form-status error';
    return;
  }

  if (!cleaningType) {
    cleaningTypeWarning.hidden = false;
    status.textContent = 'Wybierz rodzaj sprzątania.';
    status.className = 'form-status error';
    cleaningAccordion.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  cleaningTypeWarning.hidden = true;

  if (!objectType) {
    objectTypeWarning.hidden = false;
    status.textContent = 'Wybierz rodzaj obiektu.';
    status.className = 'form-status error';
    objectTypeTiles.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  objectTypeWarning.hidden = true;

  updatePhoneWarning();
  if (!PHONE_PATTERN.test(phone)) {
    status.textContent = 'Podaj poprawny numer telefonu (9 cyfr, bez +48).';
    status.className = 'form-status error';
    phoneInput.focus();
    return;
  }

  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = 'Wysyłanie...';

  const formData = new FormData(form);

  fetch(form.action, {
    method: 'POST',
    body: formData,
    headers: {
      'Accept': 'application/json'
    }
  })
    .then((response) => {
      if (response.ok) {
        status.textContent = 'Dziękujemy! Twoje zapytanie zostało wysłane. Skontaktujemy się wkrótce.';
        status.className = 'form-status success';
        form.reset();
        phoneWarning.hidden = true;
        cleaningTypeWarning.hidden = true;
        objectTypeWarning.hidden = true;
        cleaningItems.forEach((item) => {
          item.classList.remove('active');
          item.querySelector('.accordion-panel').style.maxHeight = '0px';
        });
        objectTypeButtons.forEach((b) => b.classList.remove('active'));
      } else {
        return response.json().then((data) => {
          throw new Error(
            data && data.errors
              ? data.errors.map((err) => err.message).join(', ')
              : 'Wystąpił błąd podczas wysyłania.'
          );
        });
      }
    })
    .catch(() => {
      status.textContent = 'Ups! Coś poszło nie tak. Spróbuj ponownie lub zadzwoń: 516 377 014.';
      status.className = 'form-status error';
    })
    .finally(() => {
      submitButton.disabled = false;
      submitButton.textContent = 'Wyślij zapytanie';
    });
});

}

// ===== Umiarkowane animacje pojawiania się sekcji przy przewijaniu =====
// Lekki IntersectionObserver — bez zewnętrznych bibliotek, nie obciąża strony.
// Zasada bezpieczeństwa: treść NIGDY nie może zostać trwale ukryta. Jeśli cokolwiek
// zawiedzie (brak wsparcia, błąd, element poza obserwacją) — pokazujemy wszystko.
(function () {
  const revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (!revealEls.length) return;

  function markVisible(el) {
    el.classList.add('is-visible');
  }
  function showAll() {
    revealEls.forEach(markVisible);
  }

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Bez wsparcia observera lub przy preferencji ograniczonego ruchu — NIE włączamy
  // trybu ukrywania; treść pozostaje normalnie widoczna (bez animacji).
  if (prefersReduced || !('IntersectionObserver' in window)) {
    return;
  }

  // Od tego momentu elementy .reveal startują ukryte (klasa na <html>).
  const root = document.documentElement;
  root.classList.add('reveal-on');

  function reveal(el, obs) {
    markVisible(el);
    if (obs) obs.unobserve(el);
  }

  try {
    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) reveal(entry.target, obs);
        });
      },
      { threshold: 0, rootMargin: '0px 0px -8% 0px' }
    );

    const vh = window.innerHeight || document.documentElement.clientHeight;
    revealEls.forEach(function (el) {
      // Elementy, które już są w polu widzenia (lub nad nim) przy starcie,
      // pokaż natychmiast — nie czekaj na zdarzenie przewijania.
      const top = el.getBoundingClientRect().top;
      if (top < vh * 0.95) {
        markVisible(el);
      } else {
        observer.observe(el);
      }
    });
  } catch (err) {
    // Gdyby cokolwiek poszło nie tak — pokaż wszystko, nie zostawiaj pustej strony.
    showAll();
    return;
  }

  // Siatka bezpieczeństwa: gdyby observer z jakiegoś powodu nie zadziałał,
  // najpóźniej po 3 s cała treść jest widoczna.
  window.setTimeout(showAll, 3000);
})();

// ===== Karuzela opinii — przewijanie w lewo/prawo =====
(function () {
  const track = document.getElementById('reviews-carousel');
  if (!track) return;

  const prevBtn = document.getElementById('reviews-prev');
  const nextBtn = document.getElementById('reviews-next');
  const dotsWrap = document.getElementById('reviews-dots');
  const cards = Array.from(track.children);
  if (!cards.length) return;

  // Punkty nawigacji — jeden na kartę
  if (dotsWrap) {
    cards.forEach(function (_, i) {
      const dot = document.createElement('span');
      dot.className = 'carousel-nav-dot';
      if (i === 0) dot.classList.add('is-active');
      dot.addEventListener('click', function () {
        cards[i].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
      });
      dotsWrap.appendChild(dot);
    });
  }
  const dots = dotsWrap ? Array.from(dotsWrap.children) : [];

  function cardStep() {
    const first = cards[0];
    const style = window.getComputedStyle(track);
    const gap = parseFloat(style.gap || style.columnGap || '26') || 26;
    return first.getBoundingClientRect().width + gap;
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      track.scrollBy({ left: -cardStep(), behavior: 'smooth' });
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      track.scrollBy({ left: cardStep(), behavior: 'smooth' });
    });
  }

  // Aktualizacja aktywnego punktu podczas przewijania (gestem lub przyciskiem)
  let scrollTimeout;
  track.addEventListener('scroll', function () {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(function () {
      if (!dots.length) return;
      const trackLeft = track.getBoundingClientRect().left;
      let closestIndex = 0;
      let closestDistance = Infinity;
      cards.forEach(function (card, i) {
        const distance = Math.abs(card.getBoundingClientRect().left - trackLeft);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = i;
        }
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === closestIndex);
      });
    }, 120);
  });
})();

// ===== Slider realizacji — duże zdjęcie + strzałki na fotografii + miniaturki =====
// Rozbudowa w przyszłości: wystarczy dodać kolejny .gallery-slide w HTML —
// miniaturki i liczba slajdów generują się tutaj automatycznie, bez zmian w JS.
(function () {
  const track = document.getElementById('gallery-slider-track');
  if (!track) return;

  const prevBtn = document.getElementById('gallery-prev');
  const nextBtn = document.getElementById('gallery-next');
  const thumbsWrap = document.getElementById('gallery-thumbs');
  const slides = Array.from(track.children);
  if (!slides.length) return;

  if (thumbsWrap) {
    slides.forEach(function (slide, i) {
      const img = slide.querySelector('img');
      if (!img) return;
      const thumb = document.createElement('button');
      thumb.type = 'button';
      thumb.className = 'gallery-thumb';
      if (i === 0) thumb.classList.add('is-active');
      thumb.setAttribute('aria-label', 'Zdjęcie ' + (i + 1) + ' z ' + slides.length);
      const thumbImg = document.createElement('img');
      thumbImg.src = img.src;
      thumbImg.alt = '';
      thumbImg.loading = 'lazy';
      thumb.appendChild(thumbImg);
      thumb.addEventListener('click', function () {
        slide.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
      });
      thumbsWrap.appendChild(thumb);
    });
  }
  const thumbs = thumbsWrap ? Array.from(thumbsWrap.children) : [];

  function slideWidth() {
    return slides[0].getBoundingClientRect().width;
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      track.scrollBy({ left: -slideWidth(), behavior: 'smooth' });
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      track.scrollBy({ left: slideWidth(), behavior: 'smooth' });
    });
  }

  let scrollTimeout;
  track.addEventListener('scroll', function () {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(function () {
      if (!thumbs.length) return;
      const trackLeft = track.getBoundingClientRect().left;
      let closestIndex = 0;
      let closestDistance = Infinity;
      slides.forEach(function (slide, i) {
        const distance = Math.abs(slide.getBoundingClientRect().left - trackLeft);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = i;
        }
      });
      thumbs.forEach(function (thumb, i) {
        thumb.classList.toggle('is-active', i === closestIndex);
      });
      const activeThumb = thumbs[closestIndex];
      if (activeThumb && activeThumb.scrollIntoView) {
        activeThumb.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }, 120);
  });
})();

// ===== Modal: "Poproś o kontakt" — zostaw numer telefonu, wysyłka przez Formspree =====
(function () {
  const openBtns = Array.prototype.slice.call(document.querySelectorAll('[data-callback-modal-open], #open-callback-modal'));
  const overlay = document.getElementById('callback-modal-overlay');
  if (!openBtns.length || !overlay) return;

  const closeBtn = document.getElementById('callback-modal-close');
  const form = document.getElementById('callback-form');
  const phoneInput = document.getElementById('callback-phone');
  const phoneWarning = document.getElementById('callback-phone-warning');
  const status = document.getElementById('callback-status');
  const PHONE_PATTERN = /^[0-9]{9}$/;

  function openModal() {
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    window.setTimeout(function () {
      if (phoneInput) phoneInput.focus();
    }, 60);
  }

  function closeModal() {
    overlay.hidden = true;
    document.body.style.overflow = '';
  }

  openBtns.forEach(function (button) { button.addEventListener('click', openModal); });
  if (new URLSearchParams(window.location.search).get('kontakt') === '1') openModal();
  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) closeModal();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !overlay.hidden) closeModal();
  });

  if (phoneInput) {
    phoneInput.addEventListener('input', function () {
      phoneInput.value = phoneInput.value.replace(/[^0-9]/g, '').slice(0, 9);
      const value = phoneInput.value.trim();
      const showWarning = value.length > 0 && !PHONE_PATTERN.test(value);
      if (phoneWarning) phoneWarning.hidden = !showWarning;
      phoneInput.classList.toggle('invalid', showWarning);
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const phone = phoneInput.value.trim();

      if (!PHONE_PATTERN.test(phone)) {
        if (phoneWarning) phoneWarning.hidden = false;
        phoneInput.classList.add('invalid');
        status.textContent = 'Podaj poprawny numer telefonu (9 cyfr).';
        status.className = 'form-status error';
        phoneInput.focus();
        return;
      }

      const submitButton = form.querySelector('button[type="submit"]');
      submitButton.disabled = true;
      submitButton.textContent = 'Wysyłanie...';

      const formData = new FormData(form);

      fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      })
        .then(function (response) {
          if (response.ok) {
            status.textContent = 'Dziękujemy! Oddzwonimy wkrótce.';
            status.className = 'form-status success';
            form.reset();
            if (phoneWarning) phoneWarning.hidden = true;
            window.setTimeout(closeModal, 1800);
          } else {
            return response.json().then(function (data) {
              throw new Error(
                data && data.errors
                  ? data.errors.map(function (err) { return err.message; }).join(', ')
                  : 'Wystąpił błąd podczas wysyłania.'
              );
            });
          }
        })
        .catch(function () {
          status.textContent = 'Ups! Coś poszło nie tak. Spróbuj ponownie lub zadzwoń: 516 377 014.';
          status.className = 'form-status error';
        })
        .finally(function () {
          submitButton.disabled = false;
          submitButton.textContent = 'Wyślij numer';
        });
    });
  }
})();


// ===== Nawigacja sekcyjna (snav) — wykrywanie aktualnej sekcji =====
// IntersectionObserver jest tylko wyzwalaczem (cienki pas na ok. 40% wysokości
// ekranu). O aktywnym punkcie decyduje jedna, stała linia odniesienia: aktywna
// jest ostatnia sekcja, której górna krawędź jest nad tą linią. Dzięki temu na
// granicy sekcji nie ma skakania między punktami.
(function () {
  const nav = document.getElementById('snav');
  if (!nav) return;

  const dots = Array.prototype.slice.call(nav.querySelectorAll('[data-snav-target]'));
  const items = dots
    .map(function (dot) {
      const id = dot.getAttribute('data-snav-target');
      return { id: id, dot: dot, el: document.getElementById(id) };
    })
    .filter(function (item) { return item.el; });

  const PROBE = 0.4; // linia odniesienia: 40% wysokości ekranu od góry
  let current = null;
  let locked = false;
  let lockTimer = null;

  function setActive(id) {
    if (id === current) return;
    current = id;
    items.forEach(function (item) {
      if (item.id === id) {
        item.dot.setAttribute('aria-current', 'true');
      } else {
        item.dot.removeAttribute('aria-current');
      }
    });
  }

  function update() {
    if (locked) return;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const probeY = vh * PROBE;
    let activeId = items[0].id;
    items.forEach(function (item) {
      if (item.el.getBoundingClientRect().top <= probeY) activeId = item.id;
    });
    // Koniec strony: zawsze ostatni punkt (formularz wyceny)
    const atBottom = window.scrollY + vh >= document.documentElement.scrollHeight - 2;
    if (atBottom) activeId = items[items.length - 1].id;
    setActive(activeId);
  }

  // Po kliknięciu: punkt zmienia się od razu, a obserwator jest wstrzymany do faktycznego
  // końca przewijania (wykrywanego po ustaniu zmian pozycji — niezależnie od długości
  // trasy i od tego, czy przeglądarka obsługuje zdarzenie scrollend).
  const reduceMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let watchId = 0;

  function unlock() {
    locked = false;
    watchId++;
    update();
  }

  function watchScrollEnd() {
    const myId = ++watchId;
    const start = performance.now();
    let lastY = window.scrollY;
    let lastChange = start;
    function tick(now) {
      if (myId !== watchId || !locked) return;
      const y = window.scrollY;
      if (y !== lastY) {
        lastY = y;
        lastChange = now;
      }
      const stable = now - lastChange > 160 && now - start > 120;
      if (stable || now - start > 6000) {
        unlock();
        return;
      }
      window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }

  const tipTimers = new WeakMap();
  function showTip(dot) {
    dot.classList.add('is-tip');
    window.clearTimeout(tipTimers.get(dot));
    tipTimers.set(dot, window.setTimeout(function () {
      dot.classList.remove('is-tip');
    }, 1400));
  }

  items.forEach(function (item) {
    item.dot.addEventListener('click', function (e) {
      e.preventDefault();
      showTip(item.dot);
      locked = true;
      setActive(item.id);
      item.el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      watchScrollEnd();
    });
  });

  // Użytkownik przejmuje kontrolę palcem/kółkiem — kończymy blokadę
  ['touchstart', 'wheel'].forEach(function (evt) {
    window.addEventListener(evt, function () { if (locked) unlock(); }, { passive: true });
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(update, {
      rootMargin: '-40% 0px -59% 0px',
      threshold: 0
    });
    items.forEach(function (item) { observer.observe(item.el); });
  } else {
    window.addEventListener('scroll', update, { passive: true });
  }
  window.addEventListener('resize', update, { passive: true });
  window.addEventListener('pageshow', update);
  update();

  // Gdy użytkownik wpisuje dane w polach (klawiatura ekranowa), chowamy nawigację
  document.addEventListener('focusin', function (e) {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) {
      nav.classList.add('is-hidden');
    }
  });
  document.addEventListener('focusout', function (e) {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) {
      nav.classList.remove('is-hidden');
    }
  });
})();
