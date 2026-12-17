import { FilesetResolver, GestureRecognizer } from "@mediapipe/tasks-vision";

// ================= KONFIGURASI (WAJIB DIUBAH) =================
const VALID_NAME = "Nama Lengkap Kakak";
const VALID_DOB  = { day: 15, month: 8, year: 2000 };
// ==============================================================

const $ = (sel) => document.querySelector(sel);

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ================= MATRIX RAIN BACKGROUND =================
(function initMatrix() {
  const canvas = document.getElementById('matrix-canvas');
  const ctx = canvas.getContext('2d');
  let w, h, columns, drops;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    columns = Math.floor(w / 16);
    drops = Array(columns).fill(1);
  }

  function draw() {
    ctx.fillStyle = 'rgba(10, 10, 15, 0.08)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#00ff88';
    ctx.font = '16px monospace';

    for (let i = 0; i < drops.length; i++) {
      const char = Math.random() > 0.5 ? '1' : '0';
      ctx.fillText(char, i * 16, drops[i] * 16);
      if (drops[i] * 16 > h && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    }
  }

  resize();
  window.addEventListener('resize', resize);
  setInterval(draw, 60);
})();

// ================= AUDIO =================
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function beep(freq = 880, duration = 0.15, volume = 0.25, type = 'sine') {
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

// ================= CONFETTI HELPERS =================
function confettiBurst(opts = {}) {
  if (typeof confetti !== 'function') return;
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#00ff88', '#ffcc00', '#ff88cc', '#00ffff'],
    ...opts
  });
}

function confettiRain() {
  if (typeof confetti !== 'function') return;
  const duration = 3000;
  const end = Date.now() + duration;
  (function frame() {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ['#00ff88', '#ffcc00', '#ff88cc']
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ['#00ff88', '#ffcc00', '#ff88cc']
    });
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
    beep(1320, 0.2);
    setTimeout(() => beep(1568, 0.2), 150);
    setTimeout(goToCake, 300);
  } else {
    errEl.textContent = '❌ Data tidak cocok. Coba lagi...';
    errEl.style.animation = 'none';
    void errEl.offsetWidth;
    errEl.style.animation = 'shake 0.4s';
    beep(220, 0.3, 0.3, 'sawtooth');
  }
});

// ================= CAKE =================
const ASCII_CAKE = `
          .-"""""""-.
         /           \\
        |  🕯️  🕯️  🕯️  |
        |             |
        |   HAPPY     |
        |  BIRTHDAY   |
        |_____________|
       |               |
       |  🎂  🎂  🎂   |
       |_______________|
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

  confettiBurst({ particleCount: 150 });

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
      beep(660 + el.value * 4, 0.05, 0.1);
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
    $('#camera-error').textContent = '❌ Kamera ditolak / tidak tersedia: ' + err.message;
  }
});

async function runCountdown() {
  const numberEl = $('#countdown-number');
  const ring = $('#ring-progress');
  const CIRCUMFERENCE = 2 * Math.PI * 90; // ~565
  ring.style.strokeDasharray = CIRCUMFERENCE;

  for (let i = 10; i >= 1; i--) {
    numberEl.textContent = i;
    numberEl.classList.remove('tick');
    void numberEl.offsetWidth;
    numberEl.classList.add('tick');

    // Ring progress
    const progress = (10 - i + 1) / 10;
    ring.style.strokeDashoffset = CIRCUMFERENCE * (1 - progress);

    beep(660 + i * 20, 0.15, 0.2);
    await sleep(1000);
  }

  // Final chime
  [880, 1046, 1318].forEach((f, i) => setTimeout(() => beep(f, 0.25, 0.3), i * 80));
  await sleep(400);

  $('#countdown-overlay').classList.add('hidden');
  $('#gesture-overlay').classList.remove('hidden');

  if (!detectorReady) {
    $('#gesture-status').textContent = 'Menunggu model deteksi...';
    while (!detectorReady) await sleep(200);
  }
  $('#gesture-status').textContent = 'Menunggu telapak tangan ✋...';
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
    $('#gesture-status').textContent = '⚠️ Model gagal dimuat.';
    addSkipButton();
  }
}

function addSkipButton() {
  if ($('#skip-gesture')) return;
  const btn = document.createElement('button');
  btn.id = 'skip-gesture';
  btn.className = 'btn';
  btn.textContent = 'Buka Hadiah (Skip)';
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
            [523, 659, 784, 1046, 1318].forEach((f, i) =>
              setTimeout(() => beep(f, 0.25, 0.35), i * 90)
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

  // MASSIVE CONFETTI
  setTimeout(() => confettiBurst({ particleCount: 250, spread: 100 }), 200);
  setTimeout(() => confettiBurst({ particleCount: 200, spread: 70, origin: { x: 0.2, y: 0.5 } }), 600);
  setTimeout(() => confettiBurst({ particleCount: 200, spread: 70, origin: { x: 0.8, y: 0.5 } }), 900);
  setTimeout(confettiRain, 1200);
}

// ================= GIFT → FINAL =================
$('#gift-next').addEventListener('click', () => {
  showScreen('screen-final');
  confettiRain();
});
$('#final-restart').addEventListener('click', () => location.reload());