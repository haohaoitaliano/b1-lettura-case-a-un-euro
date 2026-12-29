(() => {
  'use strict';

  const STORAGE_KEY = 'haohao-borghi-one-euro-v2';
  const readingHelpEntries = [
    ['si stanno spopolando', 'stanno perdendo abitanti'],
    ['è partita', 'è iniziata'],
    ['ripopolare', 'far tornare gli abitanti'],
    ['attirando', 'richiamando'],
    ['far rivivere', 'dare nuova vita a'],
    ['hanno aderito', 'hanno partecipato'],
    ['me ne sono innamorata', 'mi è piaciuta moltissimo'],
    ['ristrutturata', 'rinnovata'],
    ['insoddisfatti', 'non contenti'],
    ['di corsa', 'di fretta'],
    ['colto l’occasione', 'approfittato dell’opportunità'],
    ['ricominciare da capo', 'iniziare di nuovo'],
    ['degustazione', 'assaggio'],
    ['finanziando', 'dare soldi per'],
    ['disabitati', 'senza abitanti'],
    ['valorizzare', 'dare più valore a']
  ];
  const questions = [
    ['I borghi si spopolano perché', 'sono isolati e non c’è lavoro.', 'sono piccoli e non c’è internet.', 'a', 'Nel testo: «a causa dell’isolamento e della mancanza di lavoro».'],
    ['Vendere le case a 1 euro serve a', 'dare una casa a giovani famiglie.', 'ripopolare i piccoli centri.', 'b', 'L’iniziativa serve «per ripopolare i borghi».'],
    ['Chi decide di andare a vivere nei borghi cerca', 'l’isolamento e il contatto con la natura.', 'uno stile di vita più a misura d’uomo.', 'b', 'Il testo parla di qualità della vita, relazioni sociali e ritmi più tranquilli.'],
    ['Alyse ha deciso di trasferirsi perché', 'ama lo stile di vita italiano.', 'ha comprato casa a 1 euro.', 'b', 'Alyse dice: «Quando ho scoperto che offrivano case al costo simbolico di 1 euro, ho subito deciso di trasferirmi qui».'],
    ['Giulia e Francesco hanno scelto di spostarsi in un borgo perché', 'volevano aprire una nuova attività.', 'erano stressati dalla vita in città.', 'b', 'Erano «stanchi e insoddisfatti», sempre di corsa e in coda nel traffico.'],
    ['Per Giulia e Francesco è stata importante', 'la possibilità di lavorare a distanza.', 'la bellezza di Dozza con i suoi murales.', 'a', 'Il telelavoro ha reso possibile il cambiamento.']
  ];
  const words = [
    ['spopolarsi', 'perdere abitanti'],
    ['ripopolare', 'far tornare le persone a vivere in un luogo'],
    ['attirare', 'suscitare interesse'],
    ['aderire a', 'partecipare a un progetto'],
    ['trasferirsi', 'andare a vivere in un altro luogo'],
    ['ristrutturare', 'rinnovare un edificio'],
    ['finanziare', 'fornire denaro per un progetto'],
    ['valorizzare', 'dare maggiore valore a qualcosa'],
    ['sostenibile', "che rispetta l'ambiente e le risorse"]
  ];
  const expressions = [
    ['a causa di', '由于；因为', 'A causa della pioggia, oggi restiamo a casa.', '因为下雨，我们今天待在家里。'],
    ['la mancanza di', '缺少；缺乏', 'La mancanza di autobus rende difficile andare al lavoro.', '缺少公交车让上班变得困难。'],
    ['la qualità della vita', '生活质量', 'Qui la qualità della vita è buona: c’è poco traffico.', '这里生活质量不错：交通不拥堵。'],
    ['partecipare alla vita sociale', '参与社交生活', 'Da quando vivo qui, partecipo di più alla vita sociale.', '自从住在这里，我更常参与社交生活。'],
    ['essere alla ricerca di', '正在寻找', 'Siamo alla ricerca di una casa vicino alla scuola.', '我们正在寻找学校附近的房子。'],
    ['essere insoddisfatto di', '对……不满意', 'Marco è insoddisfatto del suo lavoro attuale.', '马尔科对目前的工作不满意。'],
    ['essere sempre di corsa', '总是匆匆忙忙', 'La mattina sono sempre di corsa per prendere il treno.', '早上为了赶火车，我总是匆匆忙忙。'],
    ['essere in coda nel traffico', '在车流中排队堵车', 'Alle otto siamo spesso in coda nel traffico.', '八点时我们经常堵在车流里。'],
    ["cogliere l'occasione", '抓住机会', 'Ho colto l’occasione per visitare i miei amici a Roma.', '我趁这个机会去罗马看望朋友。'],
    ['ricominciare da capo', '从头开始', 'Dopo il trasloco, abbiamo ricominciato da capo.', '搬家后，我们重新开始。'],
    ['avere intenzione di', '打算……', 'Ho intenzione di ristrutturare la cucina quest’estate.', '我打算今年夏天翻修厨房。'],
    ['uno stile di vita sostenibile', '可持续的生活方式', 'Andare al lavoro in bicicletta fa parte di uno stile di vita sostenibile.', '骑自行车上班是可持续生活方式的一部分。']
  ];

  const defaultState = () => ({ page: 1, quiz: Array(6).fill(null), firstTry: Array(6).fill(null), matches: {}, order: [], matchPassed: false, readingHelp: true });
  let state = loadState();
  let selectedWord = null;
  let checkedMatches = false;
  let spokenUtterance = null;

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!saved || !Array.isArray(saved.quiz) || saved.quiz.length !== questions.length || !Array.isArray(saved.firstTry) || !saved.matches) return defaultState();
      return { ...defaultState(), ...saved };
    } catch { return defaultState(); }
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* Il corso funziona anche senza memoria locale. */ }
  }
  function initReadingHelpers(container, toggle, entries) {
    const paragraphs = [...container.querySelectorAll('p')];
    entries.forEach(([word, gloss]) => {
      let found = false;
      for (const paragraph of paragraphs) {
        const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          if (node.parentElement.closest('.reading-help')) continue;
          const index = node.textContent.indexOf(word);
          if (index < 0) continue;
          const matched = node.splitText(index);
          const following = matched.splitText(word.length);
          const punctuation = /^[,.;:!?]/.exec(following.textContent)?.[0] || '';
          if (punctuation) following.textContent = following.textContent.slice(1);
          const help = document.createElement('span');
          help.className = 'reading-help';
          if (punctuation === '.') help.classList.add('reading-sentence-end');
          const label = document.createElement('span');
          label.className = 'reading-gloss';
          label.textContent = gloss;
          const brace = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          brace.setAttribute('class', 'reading-brace');
          brace.setAttribute('viewBox', '0 0 100 12');
          brace.setAttribute('preserveAspectRatio', 'none');
          brace.setAttribute('aria-hidden', 'true');
          const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          path.setAttribute('d', 'M0 11 C0 5 5 4 11 4 L42 4 C46 4 48 3 50 0 C52 3 54 4 58 4 L89 4 C95 4 100 5 100 11');
          brace.append(path);
          const original = document.createElement('span');
          original.className = 'reading-original';
          original.textContent = word + punctuation;
          const target = document.createElement('span');
          target.className = 'reading-target';
          if (punctuation) target.classList.add('has-punctuation');
          target.append(brace, original);
          help.append(label, target);
          matched.replaceWith(help);
          found = true;
          break;
        }
        if (found) break;
      }
      if (!found) console.warn('Lettura facilitata: espressione non trovata:', word);
    });
    const alignGlosses = () => {
      container.querySelectorAll('.reading-help').forEach(help => {
        const label = help.querySelector('.reading-gloss');
        label.style.removeProperty('--gloss-shift');
        const bounds = help.closest('p').getBoundingClientRect();
        const rect = label.getBoundingClientRect();
        const shift = Math.max(bounds.left - rect.left, Math.min(0, bounds.right - rect.right));
        if (shift) label.style.setProperty('--gloss-shift', `${shift}px`);
      });
    };
    const setEnabled = enabled => {
      container.classList.toggle('helps-on', enabled);
      toggle.setAttribute('aria-pressed', String(enabled));
      toggle.textContent = enabled ? 'Nascondi gli aiuti alla lettura' : 'Mostra gli aiuti alla lettura';
      state.readingHelp = enabled;
      saveState();
      if (enabled) requestAnimationFrame(alignGlosses);
    };
    toggle.addEventListener('click', () => setEnabled(!container.classList.contains('helps-on')));
    window.addEventListener('resize', () => {
      if (container.classList.contains('helps-on')) requestAnimationFrame(alignGlosses);
    });
    setEnabled(state.readingHelp !== false);
  }
  function shuffledIndexes(length) {
    const result = Array.from({ length }, (_, index) => index);
    for (let index = result.length - 1; index > 0; index--) {
      const random = Math.floor(Math.random() * (index + 1));
      [result[index], result[random]] = [result[random], result[index]];
    }
    if (result.every((value, index) => value === index)) [result[0], result[1]] = [result[1], result[0]];
    return result;
  }
  if (!Array.isArray(state.order) || state.order.length !== words.length) {
    state.order = shuffledIndexes(words.length);
    saveState();
  }

  function quizComplete() { return state.quiz.every((answer, index) => answer === questions[index][3]); }

  function renderQuiz() {
    const list = document.getElementById('question-list');
    list.replaceChildren();
    questions.forEach(([sentence, optionA, optionB, correct, explanation], index) => {
      const card = document.createElement('fieldset');
      card.className = 'question-card';
      const legend = document.createElement('legend');
      const number = document.createElement('span');
      number.className = 'question-number';
      number.textContent = String(index + 1);
      legend.append(number, document.createTextNode(sentence));
      card.append(legend);
      const feedback = document.createElement('p');
      feedback.className = 'explanation';
      feedback.setAttribute('role', 'status');
      feedback.setAttribute('aria-live', 'polite');
      feedback.hidden = true;
      [['a', optionA], ['b', optionB]].forEach(([answer, option]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'answer-button';
        button.textContent = answer + '. ' + option;
        button.setAttribute('aria-label', (index + 1) + '. ' + sentence + ' ' + answer + '. ' + option);
        button.addEventListener('click', () => {
          if (state.quiz[index] === correct) return;
          if (state.firstTry[index] === null) state.firstTry[index] = answer === correct;
          state.quiz[index] = answer;
          saveState();
          card.querySelectorAll('.answer-button').forEach(item => item.classList.remove('is-wrong', 'is-correct'));
          if (answer === correct) {
            button.classList.add('is-correct');
            card.querySelectorAll('.answer-button').forEach(item => { item.disabled = true; });
            feedback.textContent = 'Ottimo lavoro! ' + explanation;
          } else {
            button.classList.add('is-wrong');
            feedback.textContent = 'Riprova. Rileggi il passaggio nel testo.｜再试一次，请回看原文。';
          }
          feedback.hidden = false;
          updateQuizStatus();
        });
        if (state.quiz[index] === correct) {
          button.disabled = true;
          if (answer === correct) button.classList.add('is-correct');
        } else if (state.quiz[index] === answer) {
          button.classList.add('is-wrong');
        }
        card.append(button);
      });
      if (state.quiz[index] !== null) {
        feedback.textContent = state.quiz[index] === correct ? 'Ottimo lavoro! ' + explanation : 'Riprova. Rileggi il passaggio nel testo.｜再试一次，请回看原文。';
        feedback.hidden = false;
      }
      card.append(feedback);
      list.append(card);
    });
    updateQuizStatus();
  }
  function updateQuizStatus() {
    const attempted = state.firstTry.filter(value => value !== null).length;
    const correct = state.firstTry.filter(Boolean).length;
    document.getElementById('quiz-status').textContent = attempted === questions.length
      ? 'Risultato del primo tentativo: ' + correct + '/6. ' + (quizComplete() ? 'Ottimo lavoro! Hai corretto tutte le risposte.｜已完成订正，可以继续。' : 'Correggi le risposte evidenziate per continuare.｜请订正标出的题目后继续。')
      : attempted + '/6 domande svolte.｜已作答 ' + attempted + '/6 题。';
    document.getElementById('restart-quiz').hidden = attempted === 0;
    document.getElementById('to-part-3').hidden = !quizComplete();
  }

  function renderMatching() {
    const wordList = document.getElementById('word-list');
    const definitionList = document.getElementById('definition-list');
    wordList.replaceChildren();
    definitionList.replaceChildren();
    words.forEach(([word], index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'match-item word-item';
      button.dataset.index = String(index);
      button.addEventListener('click', () => {
        if (checkedMatches || state.matchPassed) return;
        selectedWord = selectedWord === index ? null : index;
        updateMatching();
      });
      wordList.append(button);
    });
    state.order.forEach(index => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'match-item definition-item';
      button.dataset.index = String(index);
      button.addEventListener('click', () => {
        if (checkedMatches || state.matchPassed) return;
        if (selectedWord === null) {
          document.getElementById('match-status').textContent = 'Seleziona prima una parola italiana.｜请先选择一个意大利语词汇。';
          return;
        }
        Object.keys(state.matches).forEach(key => {
          if (state.matches[key] === index) delete state.matches[key];
        });
        state.matches[selectedWord] = index;
        selectedWord = null;
        saveState();
        updateMatching();
      });
      definitionList.append(button);
    });
    updateMatching();
    if (state.matchPassed) showMatchingSuccess();
  }
  function updateMatching() {
    const matches = state.matches;
    document.querySelectorAll('.word-item').forEach(button => {
      const index = Number(button.dataset.index);
      const paired = Object.prototype.hasOwnProperty.call(matches, index);
      button.textContent = (paired ? (index + 1) + ' · ' : '') + words[index][0];
      button.classList.toggle('selected', selectedWord === index);
      button.classList.toggle('matched', paired);
      button.setAttribute('aria-pressed', String(selectedWord === index));
    });
    document.querySelectorAll('.definition-item').forEach(button => {
      const index = Number(button.dataset.index);
      const wordIndex = Object.keys(matches).find(key => matches[key] === index);
      button.textContent = (wordIndex === undefined ? '' : (Number(wordIndex) + 1) + ' · ') + words[index][1];
      button.classList.toggle('matched', wordIndex !== undefined);
    });
    const count = Object.keys(matches).length;
    document.getElementById('match-status').textContent = count + '/9 abbinamenti completati.｜已完成 ' + count + '/9 组配对。';
    document.getElementById('check-matches').disabled = count !== words.length;
  }
  function checkMatches() {
    if (Object.keys(state.matches).length !== words.length) return;
    checkedMatches = true;
    let correctCount = 0;
    document.querySelectorAll('.word-item').forEach(button => {
      const index = Number(button.dataset.index);
      const correct = state.matches[index] === index;
      if (correct) correctCount++;
      button.classList.add(correct ? 'is-correct' : 'is-wrong');
    });
    document.querySelectorAll('.definition-item').forEach(button => {
      const index = Number(button.dataset.index);
      const pairedWord = Object.keys(state.matches).find(key => state.matches[key] === index);
      button.classList.add(Number(pairedWord) === index ? 'is-correct' : 'is-wrong');
    });
    if (correctCount === words.length) {
      state.matchPassed = true;
      saveState();
      showMatchingSuccess();
    } else {
      const result = document.getElementById('match-result');
      result.hidden = false;
      result.textContent = correctCount + '/9 corrette. Correggi gli abbinamenti evidenziati e riprova.｜请修改标出的配对，再检查。';
      document.getElementById('check-matches').hidden = true;
      document.getElementById('retry-matches').hidden = false;
    }
  }
  function showMatchingSuccess() {
    const result = document.getElementById('match-result');
    result.hidden = false;
    result.textContent = 'Ottimo lavoro! Tutti gli abbinamenti sono corretti.｜词汇配对全部正确。';
    document.getElementById('check-matches').hidden = true;
    document.getElementById('retry-matches').hidden = true;
    document.getElementById('expressions-section').hidden = false;
  }
  function retryMatches() {
    checkedMatches = false;
    document.querySelectorAll('.match-item').forEach(button => button.classList.remove('is-correct', 'is-wrong'));
    document.getElementById('match-result').hidden = true;
    document.getElementById('check-matches').hidden = false;
    document.getElementById('retry-matches').hidden = true;
    updateMatching();
  }

  function speak(text, button) {
    const status = document.getElementById('speech-status');
    status.textContent = '';
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      status.textContent = '此设备暂不支持语音朗读。';
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    spokenUtterance = utterance;
    utterance.lang = 'it-IT';
    utterance.rate = 0.88;
    const voice = window.speechSynthesis.getVoices().find(item => /^it([-_]|$)/i.test(item.lang));
    if (voice) utterance.voice = voice;
    utterance.onstart = () => { button.classList.add('speaking'); status.textContent = 'Ascolta: ' + text; };
    utterance.onend = () => { button.classList.remove('speaking'); if (spokenUtterance === utterance) spokenUtterance = null; };
    utterance.onerror = () => { button.classList.remove('speaking'); if (spokenUtterance === utterance) { status.textContent = 'La pronuncia non è disponibile.｜当前设备无法播放发音。'; spokenUtterance = null; } };
    window.speechSynthesis.speak(utterance);
  }
  function renderExpressions() {
    const list = document.getElementById('expression-list');
    list.replaceChildren();
    expressions.forEach(([phrase, meaning, example, translation], index) => {
      const card = document.createElement('article');
      card.className = 'vocab-card expression-card';
      const number = document.createElement('span');
      number.className = 'vocab-index';
      number.textContent = String(index + 1).padStart(2, '0');
      const title = document.createElement('h4');
      title.textContent = phrase;
      const speaker = document.createElement('button');
      speaker.type = 'button';
      speaker.className = 'speaker';
      speaker.textContent = '🔊';
      speaker.setAttribute('aria-label', 'Ascolta: ' + phrase);
      speaker.addEventListener('click', () => speak(phrase, speaker));
      const heading = document.createElement('div');
      heading.className = 'expression-heading';
      heading.append(number, title, speaker);
      const meaningLine = document.createElement('p');
      meaningLine.className = 'expression-meaning';
      meaningLine.textContent = meaning;
      const exampleLine = document.createElement('p');
      exampleLine.className = 'example';
      exampleLine.textContent = example;
      const translationLine = document.createElement('p');
      translationLine.className = 'translation';
      translationLine.textContent = translation;
      card.append(heading, meaningLine, exampleLine, translationLine);
      list.append(card);
    });
  }

  function showPage(page) {
    page = Math.max(1, Math.min(3, Number(page) || 1));
    if (page === 3 && !quizComplete()) page = 2;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    document.querySelectorAll('.page').forEach(section => {
      const visible = Number(section.dataset.page) === page;
      section.hidden = !visible;
      section.classList.toggle('is-visible', visible);
    });
    document.querySelectorAll('.progress li').forEach(item => {
      const step = Number(item.dataset.step);
      item.classList.toggle('is-active', step === page);
      item.classList.toggle('is-complete', step < page);
    });
    document.getElementById('progress-fill').style.width = ((page - 1) * 50) + '%';
    document.getElementById('progress-text').textContent = 'Parte ' + page + ' di 3';
    state.page = page;
    saveState();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.querySelector('#parte-' + page + ' h2').focus({ preventScroll: true });
  }
  async function checkAudio() {
    const audio = document.getElementById('lesson-audio');
    const source = audio.querySelector('source');
    try {
      const response = await fetch(source.dataset.src, { method: 'HEAD', cache: 'no-store' });
      if (!response.ok) return;
      source.src = source.dataset.src;
      audio.hidden = false;
      document.getElementById('audio-message').textContent = 'Segui il testo mentre ascolti.｜边听边读。';
      audio.load();
    } catch { /* Il segnaposto resta visibile finché non arriva il file. */ }
  }

  document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => showPage(button.dataset.go)));
  document.getElementById('restart-quiz').addEventListener('click', () => {
    state.quiz = Array(questions.length).fill(null);
    state.firstTry = Array(questions.length).fill(null);
    saveState();
    renderQuiz();
  });
  document.getElementById('check-matches').addEventListener('click', checkMatches);
  document.getElementById('retry-matches').addEventListener('click', retryMatches);
  document.getElementById('restart-all').addEventListener('click', () => {
    state = defaultState();
    state.order = shuffledIndexes(words.length);
    selectedWord = null;
    checkedMatches = false;
    saveState();
    renderQuiz();
    renderMatching();
    document.getElementById('expressions-section').hidden = true;
    document.getElementById('match-result').hidden = true;
    document.getElementById('check-matches').hidden = false;
    showPage(1);
  });
  renderQuiz();
  renderMatching();
  renderExpressions();
  initReadingHelpers(document.getElementById('reading-text'), document.getElementById('reading-help-toggle'), readingHelpEntries);
  showPage(state.page);
  checkAudio();
})();
