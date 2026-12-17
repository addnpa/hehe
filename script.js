import { FilesetResolver, GestureRecognizer } from "@mediapipe/tasks-vision";

// ================= KONFIGURASI (WAJIB DIUBAH) =================
const VALID_NAME = "Raja Ramadhan Putra Arsi";
const VALID_DOB  = { day: 17, month: 12, year: 2000 };
// ==============================================================

const $ = (sel) => document.querySelector(sel);

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ================= BOKEH & BINTANG LEMBUT =================
(function initBackground() {
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  let w, h, particles = [];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    const count = Math.min(70, Math.floor(w / 22));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 3 + 1,
        speedY: Math.random() * 0.35 + 0.1,
        drift: Math.random() * 0.3 - 0.15,
        alpha: Math.random() * 0.5 + 0.15,
        color: Math.random() > 0.5 ? '255, 214, 165' : (Math.random() > 0.5 ? '255, 158, 187' : '200, 182, 255')
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.y -= p.speedY;
      p.x += p.drift;
      if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;

      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      grad.addColorStop(0, `rgba(${p.color}, ${p.alpha})`);
      grad.addColorStop(1, `rgba(${p.color}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  window.addEventListener('resize', () => { resize(); createParticles(); });
  draw();
})();

// ================= AUDIO LEMBUT =================
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function beep(freq = 660, duration = 0.18, volume = 0.15, type = 'sine') {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.frequency.value = freq;
  osc.type = type;
  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

// ================= CONFETTI PASTEL =================
function confettiBurst(opts = {}) {
  if (typeof confetti !== 'function') return;
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#ffd6a5', '#ff9ebb', '#c8b6ff', '#b8e0d2', '#fff4e6'],
    ...opts
  });
}

function confettiRain() {
  if (typeof confetti !== 'function') return;
  const duration = 3000;
  const end = Date.now() + duration;
  (function frame() {
    confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#ffd6a5', '#ff9ebb', '#c8b6ff'] });
    confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#ffd6a5', '#ff9ebb', '#c8b6ff'] });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

// ================= LOGIN =================
$('#login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  initAudio();

  const name  = $('#name-input').value.trim().toLowerCase();
  const day   = parseInt($('#day-input').value, 10);
  const month = parseInt($('#month-input').value, 10);
  const year  = parseInt($('#year-input').value, 10);
  const errEl = $('#login-error');

  if (
    name === VALID_NAME.toLowerCase() &&
    day === VALID_DOB.day &&
    month === VALID_DOB.month &&
    year === VALID_DOB.year
  ) {
    errEl.textContent = '';
    beep(523, 0.2, 0.12);
    setTimeout(() => beep(659, 0.22, 0.12), 140);
    setTimeout(goToCake, 280);
  } else {
    errEl.textContent = 'Data belum cocok, coba lagi ya...';
    errEl.style.animation = 'none';
    void errEl.offsetWidth;
    errEl.style.animation = 'shake 0.4s';
    beep(260, 0.25, 0.12, 'triangle');
  }
});

// ================= CAKE =================
const ASCII_CAKE = `
          .  *  .  *  .
        .----------------.
        |   ~   ~   ~    |
        |    HAPPY       |
        |   BIRTHDAY     |
        |________________|
        |  o    o    o   |
        '----------------'
           \\__________/
`;

let weitssShown = false;

function showWeitss() {
  if (weitssShown) return;
  weitssShown = true;
  $('#weitss-text').classList.remove('hidden');
  $('#cake-next').classList.remove('hidden');
}

function goToCake() {
  showScreen('screen-cake');
  $('#ascii-cake').textContent = ASCII_CAKE;

  confettiBurst({ particleCount: 120 });

  const audio = new Audio('assets/lagu.mp3');
  audio.volume = 0.6;
  audio.onended = showWeitss;
  audio.onerror = () => setTimeout(showWeitss, 500);
  audio.play().catch(() => setTimeout(showWeitss, 500));
  setTimeout(showWeitss, 6000);
}

$('#cake-next').addEventListener('click', () => {
  showScreen('screen-review');
  setupReview();
});

// ================= REVIEW =================
const displayMap = {
  'q1': 'q1-val',
  'q2': 'q2-val',
  'q3-senang': 'q3s-val',
  'q3-sedih': 'q3d-val'
};

function setupReview() {
  const touched = new Set();
  const nextBtn = $('#review-next');
  nextBtn.disabled = true;

  Object.entries(displayMap).forEach(([id, displayId]) => {
    const el = document.getElementById(id);
    el.value = 0;
    el.style.setProperty('--val', '0%');
    const valEl = document.getElementById(displayId);
    valEl.textContent = '0%';

    el.addEventListener('input', () => {
      valEl.textContent = el.value + '%';
      el.style.setProperty('--val', el.value + '%');
      valEl.classList.remove('pop');
      void valEl.offsetWidth;
      valEl.classList.add('pop');
      beep(520 + el.value * 3, 0.05, 0.07);
      touched.add(id);
      nextBtn.disabled = touched.size < Object.keys(displayMap).length;
    });
  });
}

$('#review-next').addEventListener('click', () => {
  showScreen('screen-pray');
});

// ================= PRAY =================
$('#pray-next').addEventListener('click', () => {
  showScreen('screen-childhood');
  setTimeout(() => $('#childhood-next').classList.remove('hidden'), 2500);
});

// ================= CHILDHOOD =================
$('#childhood-next').addEventListener('click', () => {
  showScreen('screen-video');
  const video = $('#memory-video');
  const nextBtn = $('#video-next');
  let shown = false;
  const showNext = () => { if (!shown) { shown = true; nextBtn.classList.remove('hidden'); } };

  video.currentTime = 0;
  video.onended = showNext;
  video.onerror = showNext;
  video.play().catch(showNext);
  setTimeout(showNext, 15000);
});

// ================= VIDEO → CAMERA =================
$('#video-next').addEventListener('click', () => {
  showScreen('screen-camera');
  $('#camera-permission-box').classList.remove('hidden');
  $('#camera-active').classList.add('hidden');
});

// ================= CAMERA + COUNTDOWN =================
let webcamStream = null;
let gestureRecognizer = null;
let detectorReady = false;
let giftRevealed = false;
let lastVideoTime = -1;

$('#camera-permit-btn').addEventListener('click', async () => {
  try {
    initAudio();
    webcamStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
    const webcam = $('#webcam');
    webcam.srcObject = webcamStream;
    await webcam.play();

    $('#camera-permission-box').classList.add('hidden');
    $('#camera-active').classList.remove('hidden');
    $('#camera-loading').classList.remove('hidden');

    loadGestureRecognizer();
    await runCountdown();
  } catch (err) {
    $('#camera-error').textContent = 'Kamera ditolak / tidak tersedia: ' + err.message;
  }
});

async function runCountdown() {
  const numberEl = $('#countdown-number');
  const ring = $('#ring-progress');
  const CIRCUMFERENCE = 2 * Math.PI * 90;
  ring.style.strokeDasharray = CIRCUMFERENCE;

  for (let i = 10; i >= 1; i--) {
    numberEl.textContent = i;
    numberEl.classList.remove('tick');
    void numberEl.offsetWidth;
    numberEl.classList.add('tick');

    const progress = (10 - i + 1) / 10;
    ring.style.strokeDashoffset = CIRCUMFERENCE * (1 - progress);

    beep(440 + i * 18, 0.16, 0.12);
    await sleep(1000);
  }

  [523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, 0.28, 0.16), i * 100));
  await sleep(450);

  $('#countdown-overlay').classList.add('hidden');
  $('#gesture-overlay').classList.remove('hidden');

  if (!detectorReady) {
    $('#gesture-status').textContent = 'Menyiapkan deteksi gerakan...';
    while (!detectorReady) await sleep(200);
  }
  $('#gesture-status').textContent = 'Tunjukkan telapak tangan ✋ ke kamera...';
  startGestureDetection();
}

async function loadGestureRecognizer() {
  const modelPath = "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task";

  try {
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
    );

    try {
      gestureRecognizer = await GestureRecognizer.createFromOptions(vision, {
        baseOptions: { modelAssetPath: modelPath, delegate: "GPU" },
        runningMode: "VIDEO",
        numHands: 1
      });
    } catch (gpuErr) {
      gestureRecognizer = await GestureRecognizer.createFromOptions(vision, {
        baseOptions: { modelAssetPath: modelPath, delegate: "CPU" },
        runningMode: "VIDEO",
        numHands: 1
      });
    }

    detectorReady = true;
    $('#camera-loading').classList.add('hidden');
  } catch (err) {
    console.error('Gagal load gesture recognizer:', err);
    $('#gesture-status').textContent = 'Model gagal dimuat.';
    addSkipButton();
  }
}

function addSkipButton() {
  if ($('#skip-gesture')) return;
  const btn = document.createElement('button');
  btn.id = 'skip-gesture';
  btn.className = 'btn';
  btn.textContent = 'Buka Hadiah';
  btn.style.cssText = 'position:absolute; bottom:30px; z-index:100; pointer-events:auto;';
  btn.onclick = revealGift;
  $('#gesture-overlay').appendChild(btn);
}

function startGestureDetection() {
  if (giftRevealed || !detectorReady) return;
  const webcam = $('#webcam');

  if (webcam.readyState < 2) {
    requestAnimationFrame(startGestureDetection);
    return;
  }

  if (webcam.currentTime !== lastVideoTime) {
    lastVideoTime = webcam.currentTime;
    try {
      const results = gestureRecognizer.recognizeForVideo(webcam, performance.now());
      if (results.gestures && results.gestures.length > 0) {
        const gesture = results.gestures[0][0].categoryName;
        const score   = results.gestures[0][0].score;
        if (score > 0.5) {
          $('#gesture-status').textContent = `Terdeteksi: ${gesture}`;
          if (gesture === 'Open_Palm' || gesture === 'Victory') {
            [523, 659, 784, 1046].forEach((f, i) =>
              setTimeout(() => beep(f, 0.25, 0.18), i * 100)
            );
            revealGift();
            return;
          }
        }
      }
    } catch (e) {
      console.warn('Detection error:', e);
    }
  }

  if (!giftRevealed) requestAnimationFrame(startGestureDetection);
}

function revealGift() {
  if (giftRevealed) return;
  giftRevealed = true;

  if (webcamStream) {
    webcamStream.getTracks().forEach(t => t.stop());
  }

  showScreen('screen-gift');

  setTimeout(() => confettiBurst({ particleCount: 220, spread: 95 }), 200);
  setTimeout(() => confettiBurst({ particleCount: 160, spread: 70, origin: { x: 0.2, y: 0.5 } }), 650);
  setTimeout(() => confettiBurst({ particleCount: 160, spread: 70, origin: { x: 0.8, y: 0.5 } }), 950);
  setTimeout(confettiRain, 1200);
}

$('#gift-next').addEventListener('click', () => {
  showScreen('screen-final');
  confettiRain();
});
$('#final-restart').addEventListener('click', () => location.reload());
