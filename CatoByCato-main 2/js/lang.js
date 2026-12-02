// ---- Language switching and page translations ----
let currentLang = (() => {
  try {
    return localStorage.getItem('catobycato-lang') === 'en' ? 'en' : 'nl';
  } catch {
    return 'nl';
  }
})();
let translations = { nl: {}, en: {} };

function saveLanguage(lang) {
  try {
    localStorage.setItem('catobycato-lang', lang);
  } catch {
    // The language still works for this page if storage is unavailable.
  }
}

function applyTranslations(lang) {
  currentLang = lang === 'en' ? 'en' : 'nl';
  const t = translations[currentLang] || {};
  document.documentElement.lang = currentLang;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (Object.prototype.hasOwnProperty.call(t, key)) el.textContent = t[key];
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (Object.prototype.hasOwnProperty.call(t, key)) el.setAttribute('placeholder', t[key]);
  });

  document.querySelectorAll('.lang-toggle').forEach(btn => {
    const nextLang = currentLang === 'nl' ? 'en' : 'nl';
    btn.textContent = nextLang.toUpperCase();
    btn.setAttribute('aria-label', nextLang === 'en' ? 'Switch language to English' : 'Switch language to Dutch');
    btn.setAttribute('aria-pressed', String(currentLang === 'en'));
  });

  saveLanguage(currentLang);
}

async function loadTranslations() {
  const [nlResult, enResult] = await Promise.allSettled([
    fetch('content/nl.json').then(response => response.ok ? response.json() : {}),
    fetch('content/en.json').then(response => response.ok ? response.json() : {})
  ]);
  if (nlResult.status === 'fulfilled') translations.nl = nlResult.value;
  if (enResult.status === 'fulfilled') translations.en = enResult.value;
  applyTranslations(currentLang);
}

// Bind immediately so switching works even while translations are loading.
document.addEventListener('click', event => {
  const button = event.target.closest('.lang-toggle');
  if (!button) return;
  applyTranslations(currentLang === 'nl' ? 'en' : 'nl');
});

document.addEventListener('DOMContentLoaded', loadTranslations);
