// Bahasa diambil dari atribut data-lang di section #fitur
const lang = document.querySelector('#fitur').dataset.lang;
export const L = (a, b) => (lang === 'en' ? b : a);

