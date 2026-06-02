const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQLINYa4yyB-e96AZ1Fo-w27jIvy8jXkGbBgF8NiRYOnFX6vGNjZqGU8HYk2_4yC1tz4OMCrgSoMgsd/pub?gid=0&single=true&output=csv';
const CMS_DATA = {};

function createPlaceholderImage(label) {
  const safeLabel = String(label).replace(/[<>&'"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="#d9ddcf"/><text x="600" y="400" fill="#243627" font-family="Arial, sans-serif" font-size="64" text-anchor="middle" dominant-baseline="middle">${safeLabel}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function parseCSV(csvText) {
  const rows = [];
  let row = [];
  let value = '';
  let inQuotes = false;

  for (let index = 0; index < csvText.length; index += 1) {
    const char = csvText[index];
    const nextChar = csvText[index + 1];

    if (char === '"' && inQuotes && nextChar === '"') {
      value += '"';
      index += 1;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      row.push(value);
      value = '';
    } else if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') index += 1;
      row.push(value);
      if (row.some((cell) => cell.trim() !== '')) rows.push(row);
      row = [];
      value = '';
    } else {
      value += char;
    }
  }

  if (value || row.length) {
    row.push(value);
    if (row.some((cell) => cell.trim() !== '')) rows.push(row);
  }

  const headers = rows.shift()?.map((header) => header.trim()) || [];
  const keyIndex = headers.findIndex((header) => header.toLowerCase() === 'key');
  const slIndex = headers.findIndex((header) => header.toLowerCase() === 'sl');
  const enIndex = headers.findIndex((header) => header.toLowerCase() === 'en');
  const data = {};

  if (keyIndex === -1) {
    console.error('CMS CSV does not contain a Key column.');
    return data;
  }

  rows.forEach((cells) => {
    const key = (cells[keyIndex] || '').trim();
    if (!key) return;
    data[key] = {
      Sl: slIndex === -1 ? '' : (cells[slIndex] || '').trim(),
      En: enIndex === -1 ? '' : (cells[enIndex] || '').trim(),
    };
  });

  return data;
}

function getCurrentLanguage() {
  return document.documentElement.lang.toLowerCase().startsWith('sl') ? 'Sl' : 'En';
}

function getCMSValue(key, language = getCurrentLanguage()) {
  const translation = CMS_DATA[key];
  return translation ? translation[language] : '';
}

function getLanguagePage(language) {
  return language === 'En' ? 'index.html' : 'sl.html';
}

function redirectToLanguagePage(language) {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const languagePage = getLanguagePage(language);

  if (currentPage === languagePage) return false;
  window.location.replace(languagePage);
  return true;
}

function redirectFirstVisitToSlovenianPage() {
  const hasStoredLanguage = localStorage.getItem('language');
  if (!hasStoredLanguage && getCurrentLanguage() === 'En') {
    localStorage.setItem('language', 'Sl');
    redirectToLanguagePage('Sl');
  }
}

function applyCMS() {
  const language = getCurrentLanguage();
  document.documentElement.lang = language.toLowerCase();

  document.querySelectorAll('[data-cms]').forEach((element) => {
    const key = element.dataset.cms;
    const value = getCMSValue(key, language);
    if (!value) return;

    const output = `${element.dataset.cmsPrefix || ''}${value}`;
    if (element.dataset.cmsAttr) {
      element.setAttribute(element.dataset.cmsAttr, output);
    } else {
      element.textContent = output;
    }
  });

  document.querySelectorAll('[data-language]').forEach((element) => {
    element.classList.toggle('active', element.dataset.language === language);
  });
}

function setLanguage(lang) {
  const language = String(lang).toLowerCase() === 'en' ? 'En' : 'Sl';
  localStorage.setItem('language', language);
  if (redirectToLanguagePage(language)) return;
  applyCMS();
}

async function loadCMS() {
  try {
    const separator = SHEET_CSV_URL.includes('?') ? '&' : '?';
    const url = `${SHEET_CSV_URL}${separator}cacheBust=${Date.now()}`;
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    Object.assign(CMS_DATA, parseCSV(await response.text()));
    applyCMS();
  } catch (error) {
    console.error('CMS CSV could not be loaded:', error);
  }
}

window.CMS_DATA = CMS_DATA;
window.loadCMS = loadCMS;
window.parseCSV = parseCSV;
window.applyCMS = applyCMS;
window.setLanguage = setLanguage;
window.getCurrentLanguage = getCurrentLanguage;

redirectFirstVisitToSlovenianPage();

const TRANSLATIONS = {
  en: {
    gallery: [
      { cmsKey: 'slika1', cls: 't1' },
      { cmsKey: 'slika2', cls: 't2' },
      { cmsKey: 'slika3', cls: 't3' },
      { cmsKey: 'slika4', cls: 't4' },
      { cmsKey: 'slika5', cls: 't5' },
      { cmsKey: 'slika6', cls: 't6' },
      { cmsKey: 'slika7', cls: 't7' },
      { cmsKey: 'slika8', cls: 't8' },
    ],
    reviews: [
      { name: 'Guest 1', loc: 'Location', date: 'Review source', stars: '★★★★★', text: 'rating.ocena_gosta1' },
      { name: 'Guest 2', loc: 'Location', date: 'Review source', stars: '★★★★★', text: 'rating.ocena_gosta2' },
      { name: 'Guest 3', loc: 'Location', date: 'Review source', stars: '★★★★★', text: 'rating.ocena_gosta3' },
      { name: 'Guest 4', loc: 'Location', date: 'Review source', stars: '★★★★★', text: 'rating.ocena_gosta4' },
    ],
    requestReceived: 'Inquiry ready.',
    formHeading: 'Send inquiry',
    verifiedStay: 'Verified stay',
    inquirySubject: 'Booking inquiry',
    inquiryBody: 'Hello, I would like to check availability.',
    arrivalLabel: 'Arrival',
    departureLabel: 'Departure',
    guestsLabel: 'Guests',
    phoneLabel: 'Phone',
    emailLabel: 'Email',
    messageLabel: 'Message',
    invalidEmail: 'Please enter a valid email address with @.',
    invalidPhone: 'Please enter a valid phone number.',
  },
  sl: {
    gallery: [
      { cmsKey: 'slika1', cls: 't1' },
      { cmsKey: 'slika2', cls: 't2' },
      { cmsKey: 'slika3', cls: 't3' },
      { cmsKey: 'slika4', cls: 't4' },
      { cmsKey: 'slika5', cls: 't5' },
      { cmsKey: 'slika6', cls: 't6' },
      { cmsKey: 'slika7', cls: 't7' },
      { cmsKey: 'slika8', cls: 't8' },
    ],
    reviews: [
      { name: 'Gost 1', loc: 'Lokacija', date: 'Vir ocene', stars: '★★★★★', text: 'rating.ocena_gosta1' },
      { name: 'Gost 2', loc: 'Lokacija', date: 'Vir ocene', stars: '★★★★★', text: 'rating.ocena_gosta2' },
      { name: 'Gost 3', loc: 'Lokacija', date: 'Vir ocene', stars: '★★★★★', text: 'rating.ocena_gosta3' },
      { name: 'Gost 4', loc: 'Lokacija', date: 'Vir ocene', stars: '★★★★★', text: 'rating.ocena_gosta4' },
    ],
    requestReceived: 'Povpraševanje je pripravljeno.',
    formHeading: 'Pošlji povpraševanje',
    verifiedStay: 'Preverjeno bivanje',
    inquirySubject: 'Povpraševanje za rezervacijo',
    inquiryBody: 'Pozdravljeni, zanima me razpoložljivost.',
    arrivalLabel: 'Prihod',
    departureLabel: 'Odhod',
    guestsLabel: 'Gosti',
    phoneLabel: 'Telefon',
    emailLabel: 'E-pošta',
    messageLabel: 'Sporočilo',
    invalidEmail: 'Vnesite veljaven e-poštni naslov z @.',
    invalidPhone: 'Vnesite veljavno telefonsko številko.',
  },
};

const lang = getCurrentLanguage().toLowerCase();
const messages = TRANSLATIONS[lang];

const grid = document.getElementById('grid');
messages.gallery.forEach((item, index) => {
  const tile = document.createElement('div');
  tile.className = `tile ${item.cls}`;
  tile.dataset.idx = index;
  tile.innerHTML = `
    <img src="${createPlaceholderImage(item.cmsKey)}" alt="${item.cmsKey}" loading="lazy" data-cms="${item.cmsKey}" data-cms-attr="src" />
    <span class="plus"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg></span>
  `;
  tile.addEventListener('click', () => openLB(index));
  grid.appendChild(tile);
});

const reviewCards = document.getElementById('reviewCards');
messages.reviews.forEach((review, index) => {
  const card = document.createElement('div');
  card.className = 'rcard';
  card.style.transitionDelay = `${index * 120}ms`;
  const initials = review.name.split(' ').map((part) => part[0]).slice(0, 2).join('');
  card.innerHTML = `
    <div class="top">
      <div class="who">
        <div class="avatar">${initials}</div>
        <div>
          <div class="name">${review.name}</div>
          <div class="loc">${review.loc}</div>
        </div>
      </div>
      <div class="stars">${typeof review.stars === 'number' ? '★'.repeat(review.stars) : review.stars}</div>
    </div>
    <q data-cms="rating.ocena_gosta${index + 1}">${review.text}</q>
    <div class="date">${review.date} · ${messages.verifiedStay}</div>
  `;
  reviewCards.appendChild(card);
});

const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal,.tile,.rcard').forEach((el) => io.observe(el));

const lb = document.getElementById('lb');
const lbImg = document.getElementById('lbImg');
const lbCounter = document.getElementById('lbCounter');
let lbIdx = 0;

function updateLightbox() {
  const item = messages.gallery[lbIdx];
  lbImg.src = getCMSValue(item.cmsKey) || createPlaceholderImage(item.cmsKey);
  lbCounter.textContent = `${String(lbIdx + 1).padStart(2, '0')} / ${String(messages.gallery.length).padStart(2, '0')}`;
}

function openLB(index) {
  lbIdx = index;
  updateLightbox();
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLB() {
  lb.classList.remove('open');
  document.body.style.overflow = '';
}

function nav(direction) {
  lbIdx = (lbIdx + direction + messages.gallery.length) % messages.gallery.length;
  lbImg.style.opacity = 0;
  window.setTimeout(() => {
    updateLightbox();
    lbImg.style.opacity = 1;
  }, 150);
}

lbImg.style.transition = 'opacity .2s';
lb.querySelector('.lb-close').addEventListener('click', closeLB);
lb.querySelector('.lb-nav.prev').addEventListener('click', () => nav(-1));
lb.querySelector('.lb-nav.next').addEventListener('click', () => nav(1));
lb.addEventListener('click', (event) => {
  if (event.target === lb) closeLB();
});
document.addEventListener('keydown', (event) => {
  if (!lb.classList.contains('open')) return;
  if (event.key === 'Escape') closeLB();
  if (event.key === 'ArrowRight') nav(1);
  if (event.key === 'ArrowLeft') nav(-1);
});

const reservationForm = document.querySelector('.res-form');
if (reservationForm) {
  reservationForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(reservationForm);
    const email = String(data.get('email') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const phoneDigits = phone.replace(/\D/g, '');
    const phoneHasValidChars = /^[+\d\s().-]+$/.test(phone);

    if (!email.includes('@')) {
      window.alert(messages.invalidEmail);
      reservationForm.querySelector('[name="email"]')?.focus();
      return;
    }

    if (!phone || !phoneHasValidChars || phoneDigits.length < 6 || phoneDigits.length > 15) {
      window.alert(messages.invalidPhone);
      reservationForm.querySelector('[name="phone"]')?.focus();
      return;
    }

    const body = [
      messages.inquiryBody,
      '',
      `${messages.arrivalLabel}: ${data.get('arrival') || ''}`,
      `${messages.departureLabel}: ${data.get('departure') || ''}`,
      `${messages.guestsLabel}: ${data.get('guests') || ''}`,
      `${messages.phoneLabel}: ${phone}`,
      `${messages.emailLabel}: ${email}`,
      '',
      `${messages.messageLabel}: ${data.get('message') || ''}`,
    ].join('\n');
    const recipient = getCMSValue('page.email') || 'info@example.com';
    const mailto = `mailto:${recipient}?subject=${encodeURIComponent(messages.inquirySubject)}&body=${encodeURIComponent(body)}`;
    window.open(mailto, '_blank');
  });
}

applyCMS();
loadCMS();
