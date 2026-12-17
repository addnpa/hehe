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

// ================= BOKEH BACKGROUND =================
(function initBackground() {
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  let w, h, particles = [];
  let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    const count = Math.min(65, Math.floor(w / 24));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 3 + 1,
        speedY: Math.random() * 0.35 + 0.1,
        drift: Math.random() * 0.3 - 0.15,
        alpha: Math.random() * 0.45 + 0.15,
        color: Math.random() > 0.5 ? '255, 214, 165' : '255, 158, 187'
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

      const dx = mouseX - p.x, dy = mouseY - p.y;
      if (dx * dx + dy * dy < 180 * 180) { p.x += dx * 0.002; p.y += dy * 0.002; }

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

  window.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; });
  window.addEventListener('resize', () => { resize(); createParticles(); });
  resize(); createParticles(); draw();
})();

// ================= AUDIO =================
let audioCtx = null;
function initAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function beep(freq = 660, duration = 0.18, volume = 0.14, type = 'sine') {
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

// ================= CONFETTI =================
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
  const end = Date.now() + 3000;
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

  if (name === VALID_NAME.toLowerCase() && day === VALID_DOB.day && month === VALID_DOB.month && year === VALID_DOB.year) {
    errEl.textContent = '';
    beep(523, 0.2, 0.12);
    setTimeout(() => beep(659, 0.22, 0.12), 140);
    setTimeout(goToCake, 260);
  } else {
    errEl.textContent = 'Data belum cocok, coba lagi ya...';
    beep(260, 0.25, 0.12, 'triangle');
  }
});

// ================= 3D TERMINAL ASCII CAKE =================
let cakeAnimId = null;
let weitssShown = false;
let songAudio = null;

function showWeitss() {
  if (weitssShown) return;
  weitssShown = true;
  $('#weitss-text').classList.remove('hidden');
  $('#cake-next').classList.remove('hidden');
}

function startCakeRenderer() {
  const canvas = $('#cake-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const COLS = 76, ROWS = 28;
  const CHAR_RAMP = ['.', ':', '-', '=', '+', '*', '#', '%', '@'];
  const zbuf = new Float32Array(COLS * ROWS);
  const cells = new Array(COLS * ROWS);

  const confetti = Array.from({ length: 35 }, () => ({
    angle: Math.random() * Math.PI * 2,
    radius: 0.95 + Math.random() * 0.85,
    y: 0.1 + Math.random() * 1.25,
    speed: (Math.random() * 0.6 + 0.2) * (Math.random() > 0.5 ? 1 : -1),
    char: ['*', '+', '~', '.', 'x', '✦'][Math.floor(Math.random() * 6)],
    color: ['#ffd6a5', '#ff9ebb', '#c8b6ff', '#b8e0d2', '#fff4e6'][Math.floor(Math.random() * 5)]
  }));

  let points = [];

  function addPoint(x, y, z, color, charIdx = 5) {
    points.push({ x, y, z, color, ch: CHAR_RAMP[charIdx] });
  }

  function addCylinder(r, y0, y1, segs, rings, colorFn, ch = 4) {
    for (let i = 0; i < rings; i++) {
      const y = y0 + (y1 - y0) * (i / Math.max(1, rings - 1));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        addPoint(Math.cos(a) * r, y, Math.sin(a) * r, colorFn(a, y, i, j), ch);
      }
    }
  }

  function addDisc(r, y, segs, colorFn, ch = 5) {
    for (let ring = 0.25; ring <= 1; ring += 0.25) {
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        addPoint(Math.cos(a) * r * ring, y, Math.sin(a) * r * ring, colorFn(a, ring), ch);
      }
    }
  }

  function buildScene(time) {
    points = [];
    const flicker = 0.97 + Math.sin(time * 14) * 0.03 + Math.cos(time * 23) * 0.02;

    // Piring / plate
    addDisc(1.28, -0.02, 56, (a, r) => (r > 0.85 ? '#ffd6a5' : '#8f7a5b'), 3);
    addCylinder(1.28, -0.06, 0.0, 56, 2, () => '#b89b72', 4);

    // Lapisan bawah
    addCylinder(0.88, 0.0, 0.34, 48, 9, (a, y) => (y > 0.3 ? '#fff0c2' : '#a86a3d'), 5);
    addDisc(0.88, 0.34, 48, () => '#ffe4b5', 5);

    // Lapisan tengah
    addCylinder(0.66, 0.34, 0.62, 44, 8, (a, y) => (y > 0.58 ? '#fff4e6' : '#d99b52'), 5);
    addDisc(0.66, 0.62, 44, () => '#ffe8c2', 5);

    // Lapisan atas
    addCylinder(0.45, 0.62, 0.84, 40, 7, (a, y) => (y > 0.8 ? '#ffffff' : '#e6b85c'), 5);
    addDisc(0.45, 0.84, 40, () => '#fff4e6', 6);

    // Krim menjuntai di tepi lapisan (sin wave seperti kode NumPy)
    for (let j = 0; j < 44; j++) {
      const a = (j / 44) * Math.PI * 2;
      const drip = 0.04 + 0.045 * Math.max(0, Math.sin(a * 9 + 1.2));
      addPoint(Math.cos(a) * 0.89, 0.34 - drip, Math.sin(a) * 0.89, '#fff7e6', 6);
      addPoint(Math.cos(a) * 0.67, 0.62 - drip * 0.8, Math.sin(a) * 0.67, '#fff7e6', 6);
    }

    // Lilin (merah-pink-putih bergaris)
    for (let i = 0; i < 26; i++) {
      const y = 0.84 + (i / 25) * 0.42;
      for (let j = 0; j < 12; j++) {
        const a = (j / 12) * Math.PI * 2;
        const stripe = Math.sin(y * 46) > 0.2;
        addPoint(Math.cos(a) * 0.042, y, Math.sin(a) * 0.042, stripe ? '#fff4e6' : '#ff5c7c', 7);
      }
    }

    // Api lilin (flicker + core terang)
    const flameBase = 1.28;
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      const fy = flameBase + t * 0.22;
      const rad = (0.065 * Math.sin((1 - t) * Math.PI) + 0.01) * flicker;
      for (let j = 0; j < 10; j++) {
        const a = (j / 10) * Math.PI * 2 + time * 4;
        const col = t < 0.45 ? '#fffbe6' : (t < 0.8 ? '#ffd166' : '#ff9f1c');
        addPoint(Math.cos(a) * rad, fy, Math.sin(a) * rad, col, t < 0.5 ? 8 : 6);
      }
    }

    // Flare bintang kecil di sekitar api
    if (Math.sin(time * 6) > -0.2) {
      addPoint(0, flameBase + 0.11, 0, '#ffffff', 8);
      addPoint(0.09 * flicker, flameBase + 0.09, 0, '#ffe8a3', 6);
      addPoint(-0.09 * flicker, flameBase + 0.09, 0, '#ffe8a3', 6);
    }

    // Confetti melayang
    confetti.forEach(c => {
      c.angle += 0.012 * c.speed;
      c.y += 0.0028 * Math.sin(time * 2 + c.angle);
      if (c.y > 1.45) c.y = 0.05;
      points.push({
        x: Math.cos(c.angle) * c.radius,
        y: c.y,
        z: Math.sin(c.angle) * c.radius,
        color: c.color,
        ch: c.char
      });
    });
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(300, Math.floor(rect.width * dpr));
    canvas.height = Math.max(180, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  let lastFpsUpdate = 0;
  let frames = 0;
  let fpsClock = performance.now();
  let lastFrame = 0;

  function render(now) {
    cakeAnimId = requestAnimationFrame(render);
    if (now - lastFrame < 33) return; // ~30 fps
    lastFrame = now;

    const time = now / 1000;
    const rect = canvas.getBoundingClientRect();
    const W = rect.width, H = rect.height;

    ctx.fillStyle = '#020203';
    ctx.fillRect(0, 0, W, H);

    buildScene(time);

    zbuf.fill(Infinity);
    cells.fill(null);

    const cw = W / COLS;
    const chHeight = H / ROWS;
    const rotY = time * 0.55;
    const tiltX = 0.26;
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    const cosX = Math.cos(tiltX), sinX = Math.sin(tiltX);

    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      // Rotasi Y
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;
      // Tilt X
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;

      const dist = 4.1 - z2;
      if (dist <= 0.4) continue;
      const persp = 2.15 / dist;

      const sx = COLS / 2 + x1 * persp * COLS * 0.44;
      const sy = ROWS * 0.55 - (y2 - 0.58) * persp * ROWS * 0.46;

      const col = Math.round(sx);
      const row = Math.round(sy);
      if (col < 0 || col >= COLS || row < 0 || row >= ROWS) continue;

      const idx = row * COLS + col;
      if (dist < zbuf[idx]) {
        zbuf[idx] = dist;
        cells[idx] = p;
      }
    }

    ctx.font = `700 ${Math.max(9, Math.floor(chHeight * 1.05))}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    let letterCount = 0;
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const cell = cells[row * COLS + col];
        if (!cell) continue;
        letterCount++;
        const px = (col + 0.5) * cw;
        const py = (row + 0.5) * chHeight;
        ctx.fillStyle = cell.color;
        ctx.fillText(cell.ch, px, py);
      }
    }

    $('#flare-val').textContent = (0.95 + Math.sin(time * 12) * 0.04).toFixed(2);
    $('#confetti-val').textContent = confetti.length;

    frames++;
    if (now - lastFpsUpdate > 350) {
      lastFpsUpdate = now;
      $('#letters-val').textContent = letterCount.toLocaleString('en-US');
      const fps = Math.min(60, Math.round((frames * 1000) / (now - fpsClock)));
      $('#fps-val').textContent = fps || 30;
      frames = 0;
      fpsClock = now;
    }
  }

  cakeAnimId = requestAnimationFrame(render);
}

function goToCake() {
  showScreen('screen-cake');
  weitssShown = false;
  $('#weitss-text').classList.add('hidden');
  $('#cake-next').classList.add('hidden');

  startCakeRenderer();

  initAudio();
  [523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, 0.22, 0.12), i * 110));

  if (songAudio) { try { songAudio.pause(); } catch (e) {} }
  songAudio = new Audio('assets/lagu.mp3');
  songAudio.volume = 0.6;
  songAudio.onended = showWeitss;
  songAudio.onerror = () => setTimeout(showWeitss, 800);
  songAudio.play().catch(() => setTimeout(showWeitss, 1200));
  setTimeout(showWeitss, 7000);
}

$('#cake-next').addEventListener('click', () => {
  if (songAudio) { try { songAudio.pause(); } catch (e) {} }
  if (cakeAnimId) cancelAnimationFrame(cakeAnimId);
  showScreen('screen-review');
  setupReview();
});

// ================= REVIEW =================
const displayMap = { 'q1': 'q1-val', 'q2': 'q2-val', 'q3-senang': 'q3s-val', 'q3-sedih': 'q3d-val' };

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

$('#review-next').addEventListener('click', () => showScreen('screen-pray'));

// ================= PRAY & CHILDHOOD =================
$('#pray-next').addEventListener('click', () => {
  showScreen('screen-childhood');
  setTimeout(() => $('#childhood-next').classList.remove('hidden'), 2500);
});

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

$('#video-next').addEventListener('click', () => {
  showScreen('screen-camera');
  $('#camera-permission-box').classList.remove('hidden');
  $('#camera-active').classList.add('hidden');
});

// ================= CAMERA + COUNTDOWN + GESTURE =================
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
    const vision = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
    try {
      gestureRecognizer = await GestureRecognizer.createFromOptions(vision, {
        baseOptions: { modelAssetPath: modelPath, delegate: "GPU" },
        runningMode: "VIDEO",
        numHands: 1
      });
    } catch {
      gestureRecognizer = await GestureRecognizer.createFromOptions(vision, {
        baseOptions: { modelAssetPath: modelPath, delegate: "CPU" },
        runningMode: "VIDEO",
        numHands: 1
      });
    }
    detectorReady = true;
    $('#camera-loading').classList.add('hidden');
  } catch (err) {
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
  if (webcam.readyState < 2) { requestAnimationFrame(startGestureDetection); return; }

  if (webcam.currentTime !== lastVideoTime) {
    lastVideoTime = webcam.currentTime;
    try {
      const results = gestureRecognizer.recognizeForVideo(webcam, performance.now());
      if (results.gestures && results.gestures.length > 0) {
        const gesture = results.gestures[0][0].categoryName;
        const score = results.gestures[0][0].score;
        if (score > 0.5) {
          $('#gesture-status').textContent = `Terdeteksi: ${gesture}`;
          if (gesture === 'Open_Palm' || gesture === 'Victory') {
            [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.25, 0.18), i * 100));
            revealGift();
            return;
          }
        }
      }
    } catch (e) {}
  }
  if (!giftRevealed) requestAnimationFrame(startGestureDetection);
}

function revealGift() {
  if (giftRevealed) return;
  giftRevealed = true;
  if (webcamStream) webcamStream.getTracks().forEach(t => t.stop());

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
