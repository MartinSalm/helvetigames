// The pages are written in French. Other languages replace the text of every element marked data-i18n.
// The key "language" is the one the games use on the same domain, so one choice applies everywhere.
const LANGUAGES = ['fr', 'de', 'it', 'en'];
const DEFAULT_LANGUAGE = 'fr';
const STORAGE_KEY = 'language';

const translatedElements = [...document.querySelectorAll('[data-i18n]')];
const frenchTexts = new Map(translatedElements.map((element) => [element, element.innerHTML]));

function savedLanguage() {
  try {
    const language = localStorage.getItem(STORAGE_KEY);
    return LANGUAGES.includes(language) ? language : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

function saveLanguage(language) {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Storage unavailable (private mode): the choice lasts until the next page.
  }
}

async function showLanguage(language) {
  const texts = language === DEFAULT_LANGUAGE ? {} : (await import(`./texts/${language}.js`)).default;
  for (const [element, frenchText] of frenchTexts) {
    element.innerHTML = texts[element.dataset.i18n] ?? frenchText;
  }
  document.documentElement.lang = language;
}

const languageMenu = document.getElementById('language');
const language = savedLanguage();
languageMenu.value = language;
languageMenu.addEventListener('change', () => {
  saveLanguage(languageMenu.value);
  showLanguage(languageMenu.value);
});
if (language !== DEFAULT_LANGUAGE) {
  showLanguage(language);
}
