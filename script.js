// --- VARIÁVEIS GLOBAIS ---
let score = 0;
let gameInterval;
let isPlaying = false;
let currentSlide = 0;
let carouselTimer;

// --- NAVEGAÇÃO DE TELAS ---
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.remove('active');
  });
  document.getElementById(screenId).classList.add('active');
}

// --- LÓGICA DO PLAYER E CARROSSEL ---
const audio = document.getElementById('audio');
const playBtn = document.getElementById('play-btn');
const playIcon = document.getElementById('play-icon');
const progressBar = document.getElementById('progress-bar');
const progressDot = document.getElementById('progress-dot');
const progressContainer = document.getElementById('progress-container');
const currentTimeEl = document.getElementById('current-time');
const totalTimeEl = document.getElementById('total-time');
const nextToQuizBtn = document.getElementById('next-to-quiz');
const carousel = document.getElementById('carousel');
const arcadeAudio = document.getElementById('arcade-audio');

// SVGs para os botões de Play e Pause
const svgPlay = '<path d="M8 5v14l11-7z"/>';
const svgPause = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>';

// 1. CARROSSEL
const mediaFiles = [
  { type: 'image', src: 'data/3.jpeg' },
  { type: 'image', src: 'data/2.jpeg' },
  { type: 'video', src: 'data/video.mp4'},
  { type: 'image', src: 'data/4.jpeg' },
  { type: 'image', src: 'data/5.jpeg' },
  { type: 'image', src: 'data/6.jpeg' },
  { type: 'image', src: 'data/7.jpeg' },
  { type: 'image', src: 'data/8.jpeg' },
  { type: 'image', src: 'data/9.jpeg' },
  { type: 'image', src: 'data/10.jpeg' },
  { type: 'image', src: 'data/11.jpeg' },
  { type: 'image', src: 'data/1.jpeg' },
  { type: 'image', src: 'data/1.jpeg' }, // Nota: Imagem repetida propositalmente?
  { type: 'image', src: 'data/15.jpeg' },
  { type: 'image', src: 'data/14.jpeg' },
  { type: 'image', src: 'data/16.jpeg' },
  { type: 'image', src: 'data/17.jpeg' },
  { type: 'image', src: 'data/18.jpeg' },
  { type: 'image', src: 'data/19.jpeg' },
  { type: 'image', src: 'data/20.jpeg' },
  { type: 'image', src: 'data/12.jpeg' }
];

mediaFiles.forEach((media, index) => {
  let el = media.type === 'image' ? document.createElement('img') : document.createElement('video');
  if (media.type === 'video') {
    el.muted = true; el.loop = true; el.setAttribute('playsinline', '');
  }
  el.src = media.src;
  el.className = `carousel-item ${index === 0 ? 'active' : ''}`;
  carousel.appendChild(el);
});

function startCarousel() {
  const items = document.querySelectorAll('.carousel-item');
  if(items[currentSlide] && items[currentSlide].tagName === 'VIDEO') items[currentSlide].play();
  
  carouselTimer = setInterval(() => {
    items[currentSlide].classList.remove('active');
    currentSlide = (currentSlide + 1) % items.length;
    items[currentSlide].classList.add('active');
    if (items[currentSlide].tagName === 'VIDEO') items[currentSlide].play();
  }, 4000);
}

function stopCarousel() {
  clearInterval(carouselTimer);
}

// 2. FUNÇÃO FORMATAR TEMPO (00:00)
function formatTime(seconds) {
  if (isNaN(seconds)) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

// 3. EVENTO DO BOTÃO PLAY/PAUSE
playBtn.addEventListener('click', () => {
  if (isPlaying) {
    audio.pause();
    playIcon.innerHTML = svgPlay;
    progressContainer.classList.remove('playing');
    stopCarousel();
  } else {
    audio.play();
    playIcon.innerHTML = svgPause;
    progressContainer.classList.add('playing');
    startCarousel();
  }
  isPlaying = !isPlaying;
});

// 4. ATUALIZAR BARRA DE PROGRESSO E TEMPOS
audio.addEventListener('loadedmetadata', () => {
  totalTimeEl.textContent = formatTime(audio.duration);
});

audio.addEventListener('timeupdate', () => {
  const progressPercent = (audio.currentTime / audio.duration) * 100;
  progressBar.style.width = `${progressPercent}%`;
  progressDot.style.left = `${progressPercent}%`;
  currentTimeEl.textContent = formatTime(audio.currentTime);
});

// 5. QUANDO A MÚSICA ACABAR
audio.addEventListener('ended', () => {
  isPlaying = false;
  playIcon.innerHTML = svgPlay;
  progressContainer.classList.remove('playing');
  stopCarousel();
});

// 6. AVANÇAR PARA O QUIZ (Botão "Next" da música)
nextToQuizBtn.addEventListener('click', () => {
  audio.pause();
  stopCarousel();
  showScreen('quiz-section');
  loadQuestion();
});

// --- LÓGICA DO QUIZ ---
let currentQuestionIndex = 0;
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const errorMsg = document.getElementById('error-msg');
const questionCounter = document.getElementById('question-counter');

// DADOS DAS PERGUNTAS 
const questions = [
  {
    question: "Onde foi o nosso primeiro beijo?",
    options: ["No cinema", "No banco da Ponte Estaiada", "No carro", "Na festa"],
    answer: "No banco da Ponte Estaiada"
  },
  {
    question: "Qual o animal preferido dos dois?",
    options: ["Gatinhos", "Tatu", "Cachorro", "Pinguim"],
    answer: "Gatinhos"
  },
  {
    question: "o que eles sempre pedem pra beber no cineminha?",
    options: ["Pitu", "Chá Gelado", "Agua", "Coquinha Zero"],
    answer: "Coquinha Zero"
  }
];

function loadQuestion() {
  const q = questions[currentQuestionIndex];
  questionCounter.textContent = `Pergunta ${currentQuestionIndex + 1} de ${questions.length}`;
  questionText.textContent = q.question;
  optionsContainer.innerHTML = '';
  errorMsg.textContent = '';

  q.options.forEach(option => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = option;
    btn.onclick = () => checkAnswer(option, btn);
    optionsContainer.appendChild(btn);
  });
}

function checkAnswer(selectedOption, btnElement) {
  const q = questions[currentQuestionIndex];
  const allBtns = optionsContainer.querySelectorAll('.option-btn');
  allBtns.forEach(b => b.style.pointerEvents = 'none');

  if (selectedOption === q.answer) {
    btnElement.classList.add('correct');
    
    // Efeito de confetes ao acertar cada pergunta
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });

    setTimeout(() => {
      const card = document.querySelector('#quiz-section .card');
      card.classList.add('slide-out'); // Efeito de sair

      setTimeout(() => {
        currentQuestionIndex++;
        if (currentQuestionIndex < questions.length) {
          loadQuestion();
          card.classList.remove('slide-out');
          card.classList.add('slide-in'); // Efeito de entrar
          setTimeout(() => card.classList.remove('slide-in'), 500);
        } else {
          showScreen('game-section');
          startHeartGame(); // Inicia o jogo
        }
      }, 500);
    }, 800);

  } else {
    btnElement.classList.add('wrong');
    errorMsg.textContent = "Tenta de novo, amor ❤️";
    setTimeout(() => {
      btnElement.classList.remove('wrong');
      errorMsg.textContent = '';
      allBtns.forEach(b => b.style.pointerEvents = 'auto');
    }, 1200);
  }
}

// --- LÓGICA DO JOGO: CAPTURAR AS FOTOS ---
function startHeartGame() {
  score = 0;
  updateScore();
  
  // Toca a música de fliperama logo no início do jogo
  if (arcadeAudio) {
    arcadeAudio.currentTime = 0; // Reseta a música para o início
    arcadeAudio.play().catch(err => console.log("Aguardando interação para tocar o áudio do jogo:", err));
  }

  gameInterval = setInterval(spawnFace, 700); 
}

function spawnFace() {
  const canvas = document.getElementById('game-canvas');
  
  // Decide aleatoriamente se é vilão ou foto normal (30% de chance)
  const isVillain = Math.random() < 0.3;
  const face = document.createElement('img');
  
  face.src = isVillain ? 'data/gatinho.png' : 'data/leo.png'; 
  face.className = 'floating-face';
  
  const x = Math.random() * (window.innerWidth - 150);
  face.style.left = x + 'px';

  const catchFace = (e) => {
    e.preventDefault(); 
    
    if(face.classList.contains('caught')) return;
    face.classList.add('caught'); 

    if (isVillain) {
      // Vilão: reduz pontuação
      score = Math.max(0, score - 1);
      confetti({ 
        particleCount: 15, 
        spread: 40,
        origin: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight },
        colors: ['#ff0000', '#ff6666'] // Confete vermelho
      });
    } else {
      // Foto normal: aumenta pontuação
      score++;
      confetti({ 
        particleCount: 15, 
        spread: 40,
        origin: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight } 
      });
    }
    
    updateScore();
    face.remove();

    if (score >= 10) {
      clearInterval(gameInterval);
      if (arcadeAudio) arcadeAudio.pause();
      setTimeout(() => {
        showScreen('proposal-section');
        confetti({ particleCount: 200, spread: 100 });
      }, 600);
    }
  };

  face.addEventListener('touchstart', catchFace, {passive: false});
  face.addEventListener('mousedown', catchFace);

  canvas.appendChild(face);

  setTimeout(() => { 
    if(face.parentNode) face.remove(); 
  }, 3500);
}

function updateScore() {
  document.getElementById('score-text').textContent = `Fotos: ${score} / 10`;
  document.getElementById('score-fill').style.width = (score * 10) + '%';
}

// --- LÓGICA DO PEDIDO FINAL ---
const noBtn = document.getElementById('no-btn');
const yesBtn = document.getElementById('yes-btn');
const buttonsContainer = document.getElementById('buttons-container');
const finalTitle = document.getElementById('final-title');
const successMsg = document.getElementById('success-msg');

function moveNoButton() {
  const x = Math.random() * (window.innerWidth - 100) - (window.innerWidth / 2);
  const y = Math.random() * (window.innerHeight - 100) - (window.innerHeight / 2);
  noBtn.style.transform = `translate(${x}px, ${y}px)`;
}

noBtn.addEventListener('mouseover', moveNoButton);
noBtn.addEventListener('touchstart', (e) => {
  e.preventDefault(); 
  moveNoButton();
});

yesBtn.addEventListener('click', () => {
  buttonsContainer.classList.add('hidden');
  finalTitle.classList.add('hidden');
  successMsg.classList.remove('hidden');

  confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
  setTimeout(() => {
    confetti({ particleCount: 150, spread: 100, origin: { y: 0.6 } });
  }, 1000);
});