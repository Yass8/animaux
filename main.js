// script.js
document.addEventListener('DOMContentLoaded', () => {
  const animals = Array.from(document.querySelectorAll('.animal'));
  const modal = document.getElementById('modal');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalAudio = document.getElementById('modalAudio');
  const quizModal = document.getElementById('quizModal');
  const toggleTheme = document.getElementById('toggleTheme');
  const openQuiz = document.getElementById('openQuiz');

  // Load counters from localStorage
  animals.forEach(a => {
    const countEl = a.querySelector('.count');
    const key = 'count_' + a.dataset.name;
    const saved = parseInt(localStorage.getItem(key) || '0', 10);
    countEl.textContent = saved;
  });

  // Play button logic: lazy-load audio, play, increment counter
  animals.forEach(a => {
    const play = a.querySelector('.play');
    const more = a.querySelector('.more');
    const countEl = a.querySelector('.count');
    let audio = null;
    play.addEventListener('click', async () => {
      if (!audio) {
        audio = new Audio(a.dataset.audio);
        audio.preload = 'none';
        audio.addEventListener('ended', () => play.textContent = '▶️');
      }
      if (audio.paused) {
        // pause other audios
        document.querySelectorAll('audio, .playing-audio').forEach(x => {
          if (x !== audio && x.pause) x.pause();
        });
        audio.play();
        play.textContent = '⏸';
        // increment counter once per play
        const key = 'count_' + a.dataset.name;
        const newCount = parseInt(localStorage.getItem(key) || '0', 10) + 1;
        localStorage.setItem(key, newCount);
        countEl.textContent = newCount;
      } else {
        audio.pause();
        play.textContent = '▶️';
      }
    });

    more.addEventListener('click', () => {
      modalTitle.textContent = a.dataset.name;
      modalDesc.textContent = a.dataset.desc;
      modalAudio.src = a.dataset.audio;
      modal.classList.remove('hidden');
      modalAudio.load();
    });
  });

  // Modal close
  document.querySelectorAll('.modal .close').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.modal').classList.add('hidden');
      const audio = document.getElementById('modalAudio');
      if (audio) { audio.pause(); audio.currentTime = 0; }
    });
  });

  // Theme toggle
  toggleTheme.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const pressed = document.body.classList.contains('dark');
    toggleTheme.textContent = pressed ? 'Mode clair' : 'Mode sombre';
    toggleTheme.setAttribute('aria-pressed', pressed);
  });

  // Quiz open
  openQuiz.addEventListener('click', () => {
    quizModal.classList.remove('hidden');
  });

  // Quiz submit
  document.getElementById('quizForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const q1 = form.get('q1');
    let result = 'Inconnu';
    if (q1 === 'forêt') result = 'Loup';
    if (q1 === 'ville') result = 'Chat';
    if (q1 === 'savane') result = 'Lion';
    document.getElementById('quizResult').textContent = `Tu es plutôt : ${result} 🐾`;
  });

  // Mini-game: Devine l'animal
  const startGame = document.getElementById('startGame');
  const gameChoices = document.getElementById('gameChoices');
  const gameResult = document.getElementById('gameResult');
  const animalsData = animals.map(a => ({name: a.dataset.name, audio: a.dataset.audio}));

  startGame && startGame.addEventListener('click', async () => {
    gameResult.textContent = '';
    // pick random animal
    const idx = Math.floor(Math.random() * animalsData.length);
    const chosen = animalsData[idx];
    // create audio and play short clip
    const audio = new Audio(chosen.audio);
    audio.currentTime = 0;
    audio.play();
    // show choices
    gameChoices.innerHTML = '';
    const shuffled = animalsData.slice().sort(() => Math.random() - 0.5).slice(0,3);
    shuffled.forEach(s => {
      const btn = document.createElement('button');
      btn.textContent = s.name;
      btn.addEventListener('click', () => {
        if (s.name === chosen.name) {
          gameResult.textContent = 'Bravo ! C\'était bien ' + chosen.name + ' 🎉';
        } else {
          gameResult.textContent = 'Raté — c\'était ' + chosen.name + ' 😅';
        }
      });
      gameChoices.appendChild(btn);
    });
  });

  // Accessibility: close modal on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
    }
  });
});
