

'use strict';


const QUESTIONS = [
  {
    question: "Quem é o protagonista de Jujutsu Kaisen?",
    options: ["Megumi Fushiguro", "Yuji Itadori"],
    correct: 1,
    explanation: "Yuji Itadori é o protagonista. Ele ingere um dedo amaldiçoado de Sukuna e entra para o mundo dos feiticeiros jujutsu."
  },
  {
    question: "Qual é o feiticeiro mais forte de Jujutsu Kaisen?",
    options: ["Toji Fushiguro", "Satoru Gojo"],
    correct: 1,
    explanation: "Satoru Gojo é amplamente reconhecido como o feiticeiro mais forte, possuindo os Seis Olhos e a técnica do Infinito."
  },
  {
    question: "Quem é Ryomen Sukuna?",
    options: ["Filho de Toji", "Rei das Maldições"],
    correct: 1,
    explanation: "Sukuna é o Rei das Maldições, uma entidade extremamente poderosa que passa a habitar o corpo de Yuji após ele engolir seus dedos amaldiçoados."
  },
  {
    question: "Qual personagem usa martelo e pregos em combate?",
    options: ["Maki Zenin", "Nobara Kugisaki"],
    correct: 1,
    explanation: "Nobara Kugisaki utiliza a técnica Método do Corpo Palha, que envolve pregos e um martelo para amaldiçoar alvos a distância."
  },
  {
    question: "Quem invoca shikigamis como técnica de maldição?",
    options: ["Yuji Itadori", "Megumi Fushiguro"],
    correct: 1,
    explanation: "Megumi Fushiguro usa a técnica Dez Sombras para invocar shikigamis — espíritos sobrenaturais que combatem por ele."
  },
  {
    question: "O que os feiticeiros de Jujutsu Kaisen combatem?",
    options: ["Robôs", "Maldições"],
    correct: 1,
    explanation: "Maldições são seres sobrenaturais nascidos da energia negativa humana. Os feiticeiros jujutsu existem para exorcizá-las e proteger a humanidade."
  }
];


let state = {
  index: 0,
  score: 0,
  answered: false,
  results: [],   // { correct: bool }[]
};


const $ = id => document.getElementById(id);

const screens = {
  start:  $('screen-start'),
  quiz:   $('screen-quiz'),
  result: $('screen-result'),
};


function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}


function startQuiz() {
  state = { index: 0, score: 0, answered: false, results: [] };
  showScreen('quiz');
  renderQuestion();
}

function renderQuestion() {
  const q = QUESTIONS[state.index];
  state.answered = false;

  
  const pct = (state.index / QUESTIONS.length) * 100;
  $('progress-bar').style.width = pct + '%';

  
  $('question-counter').textContent = `${state.index + 1} / ${QUESTIONS.length}`;
  $('score-live').textContent = `✦ ${state.score}`;

  
  const qEl = $('question-text');
  qEl.style.opacity = '0';
  qEl.textContent = q.question;
  requestAnimationFrame(() => {
    qEl.style.transition = 'opacity .3s';
    qEl.style.opacity = '1';
  });

  
  const grid = $('options-grid');
  grid.innerHTML = '';
  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = opt;
    btn.addEventListener('click', () => handleAnswer(i, btn));
    grid.appendChild(btn);
  });

  
  $('feedback').className = 'feedback hidden';
  $('feedback').textContent = '';
  $('explanation-box').className = 'explanation-box hidden';
  $('explanation-box').textContent = '';
  $('btn-next').classList.add('hidden');
  $('btn-explain').classList.remove('hidden');
}

function handleAnswer(chosen, btn) {
  if (state.answered) return;
  state.answered = true;

  const q = QUESTIONS[state.index];
  const correct = chosen === q.correct;

  if (correct) state.score++;
  state.results.push({ correct });

  
  const allBtns = $('options-grid').querySelectorAll('.option-btn');
  allBtns.forEach((b, i) => {
    b.disabled = true;
    if (i === q.correct) b.classList.add(chosen === i ? 'correct' : 'reveal-correct');
  });
  if (!correct) btn.classList.add('wrong');

  
  const fb = $('feedback');
  fb.classList.remove('hidden');
  if (correct) {
    fb.classList.add('correct-fb');
    fb.textContent = '✅ Correto! Muito bem!';
  } else {
    fb.classList.add('wrong-fb');
    fb.textContent = '❌ Errado! Veja a explicação abaixo.';
  }

  $('score-live').textContent = `✦ ${state.score}`;
  $('btn-next').classList.remove('hidden');
}


$('btn-explain').addEventListener('click', () => {
  const box = $('explanation-box');
  if (box.classList.contains('hidden')) {
    const q = QUESTIONS[state.index];
    box.textContent = '💡 ' + q.explanation;
    box.classList.remove('hidden');
    $('btn-explain').textContent = 'Ocultar';
  } else {
    box.classList.add('hidden');
    $('btn-explain').textContent = 'Ver explicação';
  }
});


$('btn-next').addEventListener('click', () => {
  state.index++;
  if (state.index < QUESTIONS.length) {
    renderQuestion();
  } else {
    showResult();
  }
});


function showResult() {
  const total = QUESTIONS.length;
  const score = state.score;
  const pct   = score / total;

  
  const prev = parseInt(localStorage.getItem('jjk-best') || '0');
  if (score > prev) localStorage.setItem('jjk-best', score);
  updateBestScore();

  
  const [icon, title, sub] = getResultCopy(score, total);
  $('result-icon').textContent  = icon;
  $('result-title').textContent = title;
  $('result-subtitle').textContent = sub;
  $('final-score').textContent  = score;

  
  const circumference = 314;
  const offset = circumference - pct * circumference;
  setTimeout(() => {
    $('ring-fill').style.strokeDashoffset = offset;
    
    $('ring-fill').style.stroke = pct >= .8 ? '#22c55e' : pct >= .5 ? '#f59e0b' : '#ef4444';
  }, 100);


  const review = $('answers-review');
  review.innerHTML = '';
  state.results.forEach((r, i) => {
    const item = document.createElement('div');
    item.className = 'review-item';
    item.innerHTML = `
      <span class="review-icon">${r.correct ? '✅' : '❌'}</span>
      <span class="review-q">${QUESTIONS[i].question}</span>
    `;
    review.appendChild(item);
  });

  showScreen('result');
}

function getResultCopy(score, total) {
  const pct = score / total;
  if (pct === 1)    return ['🏆', 'Perfeito!',          'Você é digno de ser um Feiticeiro Especial!'];
  if (pct >= 0.83)  return ['⭐', 'Excelente!',         'Quase lá! Seu conhecimento é de nível 1.'];
  if (pct >= 0.66)  return ['🔥', 'Muito Bom!',         'Você conhece bem o universo JJK.'];
  if (pct >= 0.5)   return ['💪', 'Bom Começo!',        'Ainda há maldições a aprender.'];
  if (pct >= 0.33)  return ['📖', 'Estude Mais!',       'O Gojo está desapontado... mas não é o fim.'];
  return              ['😅', 'Continue Tentando!',       'Sukuna achou engraçado. Tente de novo!'];
}


$('btn-start').addEventListener('click', startQuiz);

$('btn-restart').addEventListener('click', () => {
  $('ring-fill').style.strokeDashoffset = '314';
  startQuiz();
});

$('btn-share').addEventListener('click', () => {
  const text = `Acertei ${state.score}/${QUESTIONS.length} no Quiz de Jujutsu Kaisen! 🏆\nTeste seus conhecimentos também!`;
  if (navigator.share) {
    navigator.share({ title: 'JJK Quiz', text });
  } else {
    navigator.clipboard.writeText(text).then(() => {
      $('btn-share').textContent = '✅ Copiado!';
      setTimeout(() => ($('btn-share').textContent = 'Compartilhar'), 2000);
    });
  }
});


function updateBestScore() {
  const best = localStorage.getItem('jjk-best');
  $('best-score').textContent = best !== null ? `${best}/${QUESTIONS.length}` : '—';
}
updateBestScore();


(function initParticles() {
  const canvas = $('particles');
  const ctx    = canvas.getContext('2d');
  let W, H, particles;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function mkParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.8 + .4,
      vx: (Math.random() - .5) * .4,
      vy: (Math.random() - .5) * .4,
      alpha: Math.random() * .5 + .1,
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: 90 }, mkParticle);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(192,132,252,${p.alpha})`;
      ctx.fill();

      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    });
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  init();
  draw();
})();
