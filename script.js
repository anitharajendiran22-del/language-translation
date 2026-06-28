const inputText = document.getElementById('inputText');
const outputText = document.getElementById('outputText');
const sourceLang = document.getElementById('sourceLang');
const targetLang = document.getElementById('targetLang');
const translateBtn = document.getElementById('translateBtn');
const copyBtn = document.getElementById('copyBtn');
const ttsBtn = document.getElementById('ttsBtn');
const clearBtn = document.getElementById('clearBtn');
const swapBtn = document.getElementById('swapBtn');
const spinner = document.getElementById('spinner');
const notification = document.getElementById('notification');
const charCount = document.getElementById('charCount');
const themeToggle = document.getElementById('themeToggle');

const MAX_CHARS = 1200;

function setNotification(message, type = 'success') {
  notification.textContent = message;
  notification.className = `notification ${type}`;
  notification.classList.remove('hidden');
  clearTimeout(notification.timeout);
  notification.timeout = setTimeout(() => notification.classList.add('hidden'), 4200);
}

function updateCharCount() {
  const length = inputText.value.length;
  charCount.textContent = `${length} / ${MAX_CHARS} characters`;
  if (length > MAX_CHARS) {
    charCount.style.color = '#f97316';
  } else {
    charCount.style.color = '';
  }
}

async function translateText() {
  const text = inputText.value.trim();
  const source = sourceLang.value;
  const target = targetLang.value;

  if (!text) {
    setNotification('Please enter text to translate.', 'error');
    return;
  }
  if (text.length > MAX_CHARS) {
    setNotification(`Text must be ${MAX_CHARS} characters or fewer.`, 'error');
    return;
  }
  if (source === target) {
    setNotification('Source and target languages are the same.', 'error');
    return;
  }

  translateBtn.disabled = true;
  spinner.classList.remove('hidden');
  outputText.value = '';
  notification.classList.add('hidden');

  const endpoint = 'https://translate.googleapis.com/translate_a/single';
  const params = new URLSearchParams({
    client: 'gtx',
    sl: source,
    tl: target,
    dt: 't',
    q: text,
  });

  try {
    const response = await fetch(`${endpoint}?${params}`);
    if (!response.ok) {
      throw new Error('Translation service unavailable.');
    }
    const data = await response.json();
    const translation = data[0].map((item) => item[0]).join('');
    outputText.value = translation || '';
    if (!translation) {
      throw new Error('No translation returned.');
    }
    setNotification('Translation completed successfully.', 'success');
  } catch (error) {
    console.error(error);
    setNotification('Translation failed. Please try again.', 'error');
  } finally {
    spinner.classList.add('hidden');
    translateBtn.disabled = false;
  }
}

function copyTranslation() {
  const text = outputText.value.trim();
  if (!text) {
    setNotification('No translated text available to copy.', 'error');
    return;
  }
  navigator.clipboard.writeText(text)
    .then(() => setNotification('Translation copied to clipboard.', 'success'))
    .catch(() => setNotification('Unable to copy to clipboard.', 'error'));
}

function speakTranslation() {
  const text = outputText.value.trim();
  if (!text) {
    setNotification('No translated text to speak.', 'error');
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = targetLang.value;
  const voices = speechSynthesis.getVoices();
  const match = voices.find((voice) =>
    voice.lang.toLowerCase().startsWith(targetLang.value.toLowerCase())
  );
  if (match) {
    utterance.voice = match;
  }
  speechSynthesis.speak(utterance);
}

function clearFields() {
  inputText.value = '';
  outputText.value = '';
  sourceLang.value = 'auto';
  targetLang.value = 'en';
  updateCharCount();
  notification.classList.add('hidden');
}

function swapLanguages() {
  const sourceValue = sourceLang.value;
  const targetValue = targetLang.value;
  sourceLang.value = targetValue === 'auto' ? 'auto' : targetValue;
  targetLang.value = sourceValue === 'auto' ? 'en' : sourceValue;
}

function toggleTheme() {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  themeToggle.textContent = isDark ? 'Light Mode' : 'Dark Mode';
  document.documentElement.style.setProperty(
    '--bg',
    isDark ? '#020617' : '#0f172a'
  );
}

inputText.addEventListener('input', updateCharCount);
translateBtn.addEventListener('click', translateText);
copyBtn.addEventListener('click', copyTranslation);
ttsBtn.addEventListener('click', speakTranslation);
clearBtn.addEventListener('click', clearFields);
swapBtn.addEventListener('click', swapLanguages);
themeToggle.addEventListener('click', toggleTheme);

window.addEventListener('DOMContentLoaded', updateCharCount);