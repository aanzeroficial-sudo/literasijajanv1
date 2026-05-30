// FinKita Core Application JavaScript
// Handles state management, UI rendering, mini-games, audio synthesis, charts, and exports.

/* ==========================================================================
   1. GLOBAL STATE & CONFIGURATION
   ========================================================================== */
const STATE = {
  db: null, // Loaded from localStorage or INITIAL_DATABASE
  currentStudentId: null,
  activeRole: "gateway", // Starts on the login gateway
  currentView: "home",
  subviews: {
    kenalUang: "learn",
    belanjaPintar: "sort",
    kelolaUang: "saving"
  },
  activeGuruTab: "overview",
  activeTxType: "income",
  
  // Games runtime states
  quiz: {
    currentQ: 0,
    score: 0,
    timer: 15,
    interval: null,
    answers: []
  },
  sortingGame: {
    currentIndex: 0,
    score: 0,
    items: []
  },
  cashier: {
    item: "",
    price: 0,
    buyerCash: 0,
    change: 0
  },
  selectedPresetImage: "",
  badgeInQueue: null
};

// Preset catalog items for student photo uploading simulation
const PRESET_ITEMS = [
  { name: "Buku Menggambar Hewan", price: 25000, imgUrl: "./IMG-20260519-WA0013.jpg", category: "kebutuhan" },
  { name: "Mainan LEGO Blok", price: 65000, imgUrl: "./IMG-20260519-WA0014.jpg", category: "keinginan" },
  { name: "Pensil Karakter Lucu", price: 8000, imgUrl: "./IMG-20260519-WA0015.jpg", category: "keinginan" },
  { name: "Kotak Pensil Tingkat", price: 32000, imgUrl: "./IMG-20260519-WA0016.jpg", category: "kebutuhan" },
  { name: "Buku Dongeng Cerita", price: 45000, imgUrl: "./IMG-20260519-WA0044.jpg", category: "keinginan" },
  { name: "Sepatu Bola Keren", price: 180000, imgUrl: "./IMG-20260519-WA0067.jpg", category: "keinginan" },
  { name: "Buku Mewarnai Istana", price: 15000, imgUrl: "./IMG-20260519-WA0068.jpg", category: "kebutuhan" },
  { name: "Es Krim McD Dingin", price: 9000, imgUrl: "./IMG-20260519-WA0069.jpg", category: "keinginan" },
  { name: "Tas Ransel Sekolah", price: 110000, imgUrl: "./IMG-20260519-WA0070.jpg", category: "kebutuhan" },
  { name: "Botol Minum Karakter", price: 28000, imgUrl: "./IMG-20260519-WA0071.jpg", category: "kebutuhan" },
  { name: "Papan Catur Cerdas", price: 42000, imgUrl: "./IMG-20260519-WA0072.jpg", category: "keinginan" },
  { name: "Sepeda Mini Ceria", price: 450000, imgUrl: "./IMG-20260520-WA0058.jpg", category: "keinginan" }
];

// Badge Metadata definition
const BADGES_METADATA = {
  "badge-rupiah": { name: "Master Rupiah 🪙", desc: "Menjawab kuis mengenal uang dengan nilai sempurna 100/100!", icon: "🎖️" },
  "badge-belanja": { name: "Detektif Belanja 🛍️", desc: "Mengelompokkan semua barang kebutuhan vs keinginan dengan benar!", icon: "🎒" },
  "badge-kasir": { name: "Kasir Cilik 🧮", desc: "Menyelesaikan transaksi pembayaran dan menghitung kembalian dengan tepat!", icon: "🛒" },
  "badge-celengan": { name: "Penyelamat Uang 🐷", desc: "Menabung uang saku pertama kali ke dalam celengan babi!", icon: "🪙" },
  "badge-hemat": { name: "Bintang Finansial 🏆", desc: "Berhasil mencapai target tabungan dan membeli barang impian!", icon: "💖" }
};

/* ==========================================================================
   2. INITIALIZATION & STORAGE ENGINE
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  initDatabase();
  setupEventListeners();
  
  // Start mobile simulated clock
  setInterval(updateSimulatedTime, 60000);
  updateSimulatedTime();

  // Run live classroom action simulation to animate Teacher Dashboard
  startClassroomSimulation();

  // Show Gateway Entry (not a role portal yet)
  showGateway();
});

function initDatabase() {
  const stored = localStorage.getItem("FINKITA_DATABASE");
  if (stored) {
    STATE.db = JSON.parse(stored);
  } else {
    // Clone initial mock database
    STATE.db = JSON.parse(JSON.stringify(window.INITIAL_DATABASE));
    saveDB();
  }
}

function saveDB() {
  localStorage.setItem("FINKITA_DATABASE", JSON.stringify(STATE.db));
  
  // Real-time synchronization back to charts and UI lists
  if (STATE.activeRole === "guru") {
    renderGuruPortal();
  }
}

function getStudents() {
  return STATE.db.students;
}

function getCurrentStudent() {
  return getStudents().find(s => s.id === STATE.currentStudentId);
}

/* ==========================================================================
   3. WEB AUDIO & SPEECH SYNTHESIS ENGINE
   ========================================================================== */
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// 1. Synthesize coin clink sound
function playCoinSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, now); // A5
    osc.frequency.exponentialRampToValueAtTime(1500, now + 0.08); // Chime up
    
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  } catch (e) { console.log("Audio error", e); }
}

// 2. Synthesize correct success chime
function playSuccessSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = "triangle";
    osc.frequency.setValueAtTime(523.25, now); // C5
    osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
    osc.frequency.setValueAtTime(783.99, now + 0.2); // G5
    osc.frequency.setValueAtTime(1046.50, now + 0.3); // C6
    
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.6);
  } catch (e) { console.log("Audio error", e); }
}

// 3. Synthesize wrong answer buzzer
function playErrorSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.linearRampToValueAtTime(120, now + 0.3); // Drop pitch
    
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  } catch (e) { console.log("Audio error", e); }
}

// 4. Bubble click tap sound
function playClickSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.05);
    
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  } catch (e) { console.log("Audio error", e); }
}

// 5. Speech synthesis reading Nominal Rupiah in Indonesian
function speakRupiah(valueText) {
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Terminate pending reads
      const speech = new SpeechSynthesisUtterance(valueText);
      speech.lang = 'id-ID';
      speech.rate = 0.95;
      
      // Try to bind Indonesian voice specifically if loaded
      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find(v => v.lang.includes('id') || v.lang.includes('ID'));
      if (idVoice) {
        speech.voice = idVoice;
      }
      
      window.speechSynthesis.speak(speech);
    }
  } catch (e) { console.log("Speech synthesis error", e); }
}

/* ==========================================================================
   4. CANVAS CONFETTI PARTICLE ENGINE
   ========================================================================== */
let confettiParticles = [];
let confettiAnimationId = null;

function triggerConfetti() {
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  confettiParticles = [];
  const colors = ["#ffde59", "#ff914d", "#7ed957", "#ff5757", "#5ce1e6", "#cb6ce6"];
  
  for (let i = 0; i < 150; i++) {
    confettiParticles.push({
      x: canvas.width / 2 + (Math.random() - 0.5) * 80,
      y: canvas.height + 20,
      radius: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 12,
      vy: -Math.random() * 15 - 10,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10
    });
  }
  
  if (confettiAnimationId) {
    cancelAnimationFrame(confettiAnimationId);
  }
  animateConfetti(ctx, canvas);
}

function animateConfetti(ctx, canvas) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  let active = false;
  confettiParticles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.35; // gravity
    p.vx *= 0.99; // drag
    p.rotation += p.rotationSpeed;
    
    if (p.y < canvas.height + 20) {
      active = true;
    }
    
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation * Math.PI / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.radius, -p.radius, p.radius * 2, p.radius * 2);
    ctx.restore();
  });
  
  if (active) {
    confettiAnimationId = requestAnimationFrame(() => animateConfetti(ctx, canvas));
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

/* ==========================================================================
   5. ROUTING & CONTROLLERS (Siswa & Guru views)
   ========================================================================== */
/* ==========================================================================
   GATEWAY HUB FUNCTIONS — Login sebagai Siswa / Guru
   ========================================================================== */

// Show the gateway entry screen (called on load)
function showGateway() {
  STATE.activeRole = "gateway";
  
  const gatewaySec = document.getElementById("gateway-section");
  const siswaSec   = document.getElementById("siswa-section");
  const guruSec    = document.getElementById("guru-section");
  const header     = document.getElementById("global-web-header");

  gatewaySec.classList.add("active");
  siswaSec.classList.remove("active");
  guruSec.classList.remove("active");
  if (header) header.style.display = "none";
}

// Open the student picker modal from gateway
function openStudentPicker() {
  playClickSound();
  const modal = document.getElementById("modal-student-picker");
  if (!modal) return;
  populateStudentPickerGrid();
  modal.classList.add("active");
}

// Close/cancel the student picker modal
function closeStudentPicker() {
  playClickSound();
  document.getElementById("modal-student-picker").classList.remove("active");
}

// Populate the student avatar grid inside the picker modal
function populateStudentPickerGrid() {
  const grid = document.getElementById("student-picker-grid");
  if (!grid) return;
  const students = getStudents();

  if (students.length === 0) {
    grid.innerHTML = `<p style="text-align:center; color:#94a3b8; font-size:12px; padding:14px;">Belum ada siswa. Daftarkan siswa baru di bawah! 👇</p>`;
    return;
  }

  grid.innerHTML = students.map(s => {
    const totalXP = s.points.toLocaleString();
    const avgProgress = Math.round((s.progress.kenalUang + s.progress.belanjaPintar + s.progress.kelolaUang) / 3);
    const isActive = STATE.currentStudentId === s.id;
    return `
      <div class="student-picker-card ${isActive ? 'picker-card-active' : ''}" onclick="selectStudentAndEnter('${s.id}')">
        <div class="picker-avatar">${s.avatar}</div>
        <div class="picker-name">${s.name}</div>
        <div class="picker-stats">
          <span>⭐ ${totalXP} XP</span>
          <span>📊 ${avgProgress}%</span>
        </div>
        ${isActive ? '<div class="picker-active-tag">✓ Aktif</div>' : ''}
      </div>
    `;
  }).join('');
}

// Select a student profile and enter the siswa portal
function selectStudentAndEnter(studentId) {
  playClickSound();
  STATE.currentStudentId = studentId;
  STATE.currentView = "home";
  
  // Close modal first
  document.getElementById("modal-student-picker").classList.remove("active");

  // Now enter siswa portal
  _enterSiswaPortal();
}

// Register a brand new student from the picker form
function registerNewStudent() {
  const nameInput = document.getElementById("reg-student-name");
  const avatarInput = document.getElementById("reg-student-avatar");
  
  const name = nameInput.value.trim();
  const avatar = avatarInput.value;
  
  if (!name) {
    nameInput.style.borderColor = "#ef4444";
    nameInput.placeholder = "Nama tidak boleh kosong!";
    setTimeout(() => {
      nameInput.style.borderColor = "";
      nameInput.placeholder = "Nama siswa baru...";
    }, 1500);
    return;
  }
  
  // Check for duplicate names
  const existing = getStudents().find(s => s.name.toLowerCase() === name.toLowerCase());
  if (existing) {
    nameInput.style.borderColor = "#ef4444";
    nameInput.value = "";
    nameInput.placeholder = `'${name}' sudah ada!`;
    setTimeout(() => {
      nameInput.style.borderColor = "";
      nameInput.placeholder = "Nama siswa baru...";
    }, 2000);
    return;
  }
  
  // Generate new unique ID
  const newId = "std-" + Date.now();
  
  const newStudent = {
    id: newId,
    name: name,
    avatar: avatar,
    points: 0,
    badges: [],
    progress: { kenalUang: 0, belanjaPintar: 0, kelolaUang: 0 },
    quizzes: [],
    wantsAndNeeds: [],
    simulations: [],
    savingsGoal: null,
    ledger: [],
    uploads: []
  };
  
  STATE.db.students.push(newStudent);
  saveDB();
  
  // Log the registration
  logClassActivity(newId, `${name} baru saja bergabung ke kelas FinKita! 🎉`);
  
  // Clear form
  nameInput.value = "";
  
  // Auto-select and enter
  playSuccessSound();
  selectStudentAndEnter(newId);
}

// Enter the teacher portal directly from gateway
function enterTeacherPortal() {
  playClickSound();
  STATE.activeRole = "guru";
  
  const gatewaySec = document.getElementById("gateway-section");
  const guruSec    = document.getElementById("guru-section");
  const siswaSec   = document.getElementById("siswa-section");

  gatewaySec.classList.remove("active");
  siswaSec.classList.remove("active");
  guruSec.classList.add("active");
  
  // Update header role buttons
  const header = document.getElementById("global-web-header");
  if (header) {
    header.style.display = "flex";
    // Highlight guru button
    document.getElementById("btn-role-siswa").classList.remove("active");
    document.getElementById("btn-role-guru").classList.add("active");
  }
  
  // Populate teacher dropdown
  populateStudentSwitcher();
  
  renderGuruPortal();
}

// Internal: enter the student portal after selection
function _enterSiswaPortal() {
  STATE.activeRole = "siswa";
  STATE.currentView = "home";
  
  const gatewaySec = document.getElementById("gateway-section");
  const siswaSec   = document.getElementById("siswa-section");
  const guruSec    = document.getElementById("guru-section");

  gatewaySec.classList.remove("active");
  guruSec.classList.remove("active");
  siswaSec.classList.add("active");
  
  // Show header for role switching
  const header = document.getElementById("global-web-header");
  if (header) {
    header.style.display = "flex";
    document.getElementById("btn-role-siswa").classList.add("active");
    document.getElementById("btn-role-guru").classList.remove("active");
  }
  
  // Populate the header student switcher
  populateStudentSwitcher();
  
  renderStudentPortal();
  playSuccessSound();
}

// Back to gateway from any portal
function backToGateway() {
  playClickSound();
  closeAllModals();
  showGateway();
}

function switchRole(role) {
  playClickSound();
  STATE.activeRole = role;
  
  const siswaSec = document.getElementById("siswa-section");
  const guruSec = document.getElementById("guru-section");
  const btnSiswa = document.getElementById("btn-role-siswa");
  const btnGuru = document.getElementById("btn-role-guru");
  
  if (role === 'siswa') {
    siswaSec.classList.add("active");
    guruSec.classList.remove("active");
    if (btnSiswa) btnSiswa.classList.add("active");
    if (btnGuru) btnGuru.classList.remove("active");
    // If no student selected yet, open picker
    if (!STATE.currentStudentId) {
      openStudentPicker();
    } else {
      renderStudentPortal();
    }
  } else {
    siswaSec.classList.remove("active");
    guruSec.classList.add("active");
    if (btnSiswa) btnSiswa.classList.remove("active");
    if (btnGuru) btnGuru.classList.add("active");
    renderGuruPortal();
  }
}

function renderApp() {
  if (STATE.activeRole === 'siswa') {
    renderStudentPortal();
  } else if (STATE.activeRole === 'guru') {
    renderGuruPortal();
  } else {
    showGateway();
  }
}

function updateSimulatedTime() {
  const now = new Date();
  let hrs = now.getHours().toString().padStart(2, '0');
  let mins = now.getMinutes().toString().padStart(2, '0');
  const clock = document.getElementById("simulated-time");
  if (clock) clock.textContent = `${hrs}:${mins}`;
}

// Student dynamic navigation
function goHome() {
  playClickSound();
  STATE.currentView = "home";
  renderStudentPortal();
}

function openModule(moduleKey) {
  playClickSound();
  STATE.currentView = moduleKey;
  
  // Show respective subview
  const subview = STATE.subviews[moduleKey];
  switchSubTab(moduleKey, subview);
  
  renderStudentPortal();
  
  // Context-specific actions
  if (moduleKey === 'kenalUang' && subview === 'learn') {
    renderMoneyCards();
  } else if (moduleKey === 'belanjaPintar' && subview === 'sort') {
    initSortingGame();
  }
}

function openStudentTab(tabKey) {
  playClickSound();
  STATE.currentView = tabKey;
  renderStudentPortal();
}

function switchSubTab(moduleKey, subviewKey) {
  playClickSound();
  STATE.subviews[moduleKey] = subviewKey;
  
  // Hide all subviews inside this module
  document.querySelectorAll(`#view-${moduleKey} .sub-view`).forEach(sv => sv.classList.remove("active"));
  document.querySelectorAll(`#view-${moduleKey} .tab-btn`).forEach(tb => tb.classList.remove("active"));
  
  // Show target
  const targetSub = document.getElementById(`subview-${moduleKey}-${subviewKey}`);
  const targetBtn = document.getElementById(`tab-${subviewKey === 'learn' || subviewKey === 'sort' || subviewKey === 'saving' ? 'learn' : subviewKey === 'quiz' || subviewKey === 'checkout' || subviewKey === 'ledger' ? 'quiz' : 'wishlist'}-${moduleKey}`);
  
  // Match buttons IDs based on actual HTML
  let btnId = `tab-${subviewKey}-${moduleKey}`;
  const btnElement = document.getElementById(btnId);
  
  if (targetSub) targetSub.classList.add("active");
  if (btnElement) btnElement.classList.add("active");
  
  // Action load handlers
  if (moduleKey === 'kenalUang' && subviewKey === 'learn') {
    renderMoneyCards();
  } else if (moduleKey === 'belanjaPintar' && subviewKey === 'sort') {
    initSortingGame();
  } else if (moduleKey === 'belanjaPintar' && subviewKey === 'checkout') {
    resetCashierGameUI();
  } else if (moduleKey === 'belanjaPintar' && subviewKey === 'wishlist') {
    renderStudentWishlist();
    renderPresetUploads();
  } else if (moduleKey === 'kelolaUang' && subviewKey === 'saving') {
    renderSavingsGoalUI();
  } else if (moduleKey === 'kelolaUang' && subviewKey === 'ledger') {
    renderStudentLedger();
  }
}

/* ==========================================================================
   6. PORTAL SISWA: RENDERING & GAMIFICATION
   ========================================================================== */
function renderStudentPortal() {
  const student = getCurrentStudent();
  if (!student) return;

  // 1. Populate top summaries
  document.getElementById("app-student-avatar").textContent = student.avatar;
  document.getElementById("app-student-name").textContent = student.name;
  document.getElementById("app-student-xp").textContent = student.points.toLocaleString();

  // 2. Populate main progress bars on home card
  document.getElementById("bar-progress-kenal").style.width = `${student.progress.kenalUang}%`;
  document.getElementById("bar-progress-belanja").style.width = `${student.progress.belanjaPintar}%`;
  document.getElementById("bar-progress-kelola").style.width = `${student.progress.kelolaUang}%`;

  // 3. Switch active view panel
  document.querySelectorAll(".app-body .app-view").forEach(v => v.classList.remove("active"));
  const activeViewEl = document.getElementById(`view-${STATE.currentView}`);
  if (activeViewEl) activeViewEl.classList.add("active");

  // 4. Render specific pages
  if (STATE.currentView === 'badges') {
    renderBadgesRoom();
  } else if (STATE.currentView === 'leaderboard') {
    renderLeaderboard();
  } else if (STATE.currentView === 'profile') {
    renderStudentProfile();
  }
}

function addXP(amount, actionMessage) {
  const student = getCurrentStudent();
  student.points += amount;
  
  // Auto log to activity
  logClassActivity(student.id, `${student.name} ${actionMessage || `mendapatkan +${amount} XP!`}`);
  
  // Auto check level thresholds
  saveDB();
  renderStudentPortal();
}

function logClassActivity(studentId, message) {
  const now = new Date();
  let hrs = now.getHours().toString().padStart(2, '0');
  let mins = now.getMinutes().toString().padStart(2, '0');
  STATE.db.activityLog.unshift({
    time: `${hrs}:${mins}`,
    studentId: studentId,
    message: message
  });
  // Cap feed size
  if (STATE.db.activityLog.length > 20) {
    STATE.db.activityLog.pop();
  }
}

// Badge Unlocking Routine
function checkAndUnlockBadge(badgeId, badgeName, badgeDesc) {
  const student = getCurrentStudent();
  if (!student.badges.includes(badgeId)) {
    student.badges.push(badgeId);
    
    // Auto award points
    student.points += 150;
    
    logClassActivity(student.id, `${student.name} membuka lencana '${badgeName}'! 🎉`);
    saveDB();
    
    // Spawn reward Modal celebration!
    STATE.badgeInQueue = { id: badgeId, name: badgeName, desc: badgeDesc };
    setTimeout(showBadgeCelebrationOverlay, 700);
  }
}

function showBadgeCelebrationOverlay() {
  if (!STATE.badgeInQueue) return;
  const badge = STATE.badgeInQueue;
  
  document.getElementById("award-badge-icon").textContent = BADGES_METADATA[badge.id].icon;
  document.getElementById("award-badge-title").textContent = badge.name;
  document.getElementById("award-badge-desc").textContent = badge.desc;
  
  const modal = document.getElementById("modal-badge-unlocked");
  modal.classList.add("active");
  
  playSuccessSound();
  triggerConfetti();
  
  STATE.badgeInQueue = null;
}

function closeBadgeModalCelebration() {
  playClickSound();
  document.getElementById("modal-badge-unlocked").classList.remove("active");
}

/* ==========================================================================
   7. MODULE 1 CORE: TEBAK UANG (CARDS & QUIZ GAME)
   ========================================================================== */
function renderMoneyCards() {
  const paperMoney = [
    { nominal: "Rp1.000", figure: "Cut Nyak Meutia", colorCode: "1000", type: "Kertas", features: "Hijau, Gambar Pahlawan Wanita" },
    { nominal: "Rp2.000", figure: "Mohammad Hoesni Thamrin", colorCode: "2000", type: "Kertas", features: "Abu-abu, Gambar Pahlawan Betawi" },
    { nominal: "Rp5.000", figure: "Dr. K.H. Idham Chalid", colorCode: "5000", type: "Kertas", features: "Oranye Cokelat, Tokoh Nahdlatul Ulama" },
    { nominal: "Rp10.000", figure: "Frans Kaisiepo", colorCode: "10000", type: "Kertas", features: "Ungu Cerah, Gambar Pahlawan Papua" },
    { nominal: "Rp20.000", figure: "Dr. G.S.S.J. Ratulangi", colorCode: "20000", type: "Kertas", features: "Hijau Toska, Gambar Pahlawan Sulawesi Utara" },
    { nominal: "Rp50.000", figure: "Ir. H. Djuanda Kartawidjaja", colorCode: "50000", type: "Kertas", features: "Biru Pekat, Perancang Deklarasi Djuanda" },
    { nominal: "Rp100.000", figure: "Soekarno-Hatta", colorCode: "100000", type: "Kertas", features: "Merah Jambu, Tokoh Proklamator Indonesia" }
  ];

  const coinMoney = [
    { nominal: "Rp100", figure: "Burung Kakaktua Raja", colorCode: "100", type: "Logam (Koin)", features: "Logam Putih Aluminium Kecil" },
    { nominal: "Rp200", figure: "Burung Jalak Bali", colorCode: "200", type: "Logam (Koin)", features: "Logam Putih Sedang" },
    { nominal: "Rp500", figure: "Bunga Melati / Burung Melati", colorCode: "500", type: "Logam (Koin)", features: "Kuning Kuningan / Aluminium Tebal" },
    { nominal: "Rp1.000", figure: "Alat Musik Angklung", colorCode: "1000", type: "Logam (Koin)", features: "Koin Aluminium Ringan Terbaru" }
  ];

  const paperGrid = document.getElementById("paper-money-grid");
  const coinGrid = document.getElementById("coin-money-grid");
  
  paperGrid.innerHTML = "";
  coinGrid.innerHTML = "";

  // Helper build
  const buildCard = (data) => {
    return `
      <div class="mcard-wrapper" onclick="handleMoneyCardFlip(this, '${data.nominal} ${data.type}')">
        <div class="money-card-inner">
          <div class="money-card-front front-${data.type === 'Kertas' ? 'paper' : 'coin'}-${data.colorCode}">
            <div class="mcard-lines"></div>
            <div class="mcard-pic-placeholder">
              ${data.type === 'Kertas' ? '💵' : '🪙'}
            </div>
            <div class="mcard-val-label">${data.nominal}</div>
            <button class="mcard-speech-btn">🔊 Baca</button>
          </div>
          <div class="money-card-back">
            <h6>${data.nominal}</h6>
            <p><strong>Pahlawan:</strong><br>${data.figure}</p>
            <span class="mcard-back-badge">${data.features}</span>
          </div>
        </div>
      </div>
    `;
  };

  paperMoney.forEach(m => paperGrid.innerHTML += buildCard(m));
  coinMoney.forEach(m => coinGrid.innerHTML += buildCard(m));
}

function handleMoneyCardFlip(element, text) {
  playClickSound();
  element.classList.toggle("flipped");
  if (element.classList.contains("flipped")) {
    speakRupiah(text);
  }
}

// 5-Question child quiz database
const QUIZ_QUESTIONS = [
  {
    q: "Uang kertas Rp5.000 memiliki warna khas apa?",
    opts: ["Hijau", "Oranye Cokelat", "Ungu", "Biru"],
    correct: 1
  },
  {
    q: "Siapakah tokoh proklamator Indonesia yang gambarnya menghiasi uang kertas Rp100.000?",
    opts: ["Frans Kaisiepo", "Mohammad Hatta & Soekarno", "Cut Nyak Meutia", "Ki Hajar Dewantara"],
    correct: 1
  },
  {
    q: "Ibu membelikan pensil seharga Rp2.000. Jika kamu membayar dengan uang Rp5.000, berapa uang kembalianmu?",
    opts: ["Rp1.000", "Rp2.000", "Rp3.000", "Rp4.000"],
    correct: 2
  },
  {
    q: "Manakah di bawah ini yang merupakan pecahan uang logam rupiah terkecil yang masih sering dipakai saat ini?",
    opts: ["Rp100", "Rp200", "Rp500", "Rp1.000"],
    correct: 0
  },
  {
    q: "Jika kamu menggabungkan 1 lembar Rp2.000 dan 3 koin Rp1.000, berapakah jumlah uangmu seluruhnya?",
    opts: ["Rp3.000", "Rp4.000", "Rp5.000", "Rp6.000"],
    correct: 2
  }
];

function startQuiz() {
  playClickSound();
  STATE.quiz.currentQ = 0;
  STATE.quiz.score = 0;
  
  document.getElementById("quiz-start-screen").style.display = "none";
  document.getElementById("quiz-active-screen").style.display = "block";
  document.getElementById("quiz-result-screen").style.display = "none";
  
  loadQuizQuestion();
}

function loadQuizQuestion() {
  const index = STATE.quiz.currentQ;
  const question = QUIZ_QUESTIONS[index];
  
  document.getElementById("quiz-question-number").textContent = `Soal ${index + 1} dari 5`;
  document.getElementById("quiz-progress-bar-fill").style.width = `${(index + 1) * 20}%`;
  document.getElementById("quiz-question-box").textContent = question.q;
  
  const optionsBox = document.getElementById("quiz-options-box");
  optionsBox.innerHTML = "";
  
  question.opts.forEach((opt, idx) => {
    optionsBox.innerHTML += `
      <button class="quiz-opt-btn" onclick="submitQuizAnswer(${idx})">
        ${idx + 1}. &nbsp;${opt}
      </button>
    `;
  });
  
  // Timer setup
  STATE.quiz.timer = 15;
  document.getElementById("quiz-timer-count").textContent = STATE.quiz.timer;
  
  if (STATE.quiz.interval) clearInterval(STATE.quiz.interval);
  STATE.quiz.interval = setInterval(() => {
    STATE.quiz.timer--;
    document.getElementById("quiz-timer-count").textContent = STATE.quiz.timer;
    
    if (STATE.quiz.timer <= 0) {
      clearInterval(STATE.quiz.interval);
      submitQuizAnswer(-1); // Timeout yields wrong
    }
  }, 1000);
}

function submitQuizAnswer(selectedIdx) {
  clearInterval(STATE.quiz.interval);
  
  const index = STATE.quiz.currentQ;
  const question = QUIZ_QUESTIONS[index];
  const buttons = document.querySelectorAll("#quiz-options-box .quiz-opt-btn");
  
  // Disable clicks
  buttons.forEach(btn => btn.removeAttribute("onclick"));
  
  if (selectedIdx === question.correct) {
    playCoinSound();
    if (selectedIdx !== -1) buttons[selectedIdx].classList.add("correct");
    STATE.quiz.score += 20;
  } else {
    playErrorSound();
    if (selectedIdx !== -1) buttons[selectedIdx].classList.add("wrong");
    buttons[question.correct].classList.add("correct");
  }
  
  STATE.quiz.currentQ++;
  
  // Time gap to see results then load next
  setTimeout(() => {
    if (STATE.quiz.currentQ < QUIZ_QUESTIONS.length) {
      loadQuizQuestion();
    } else {
      showQuizResult();
    }
  }, 1600);
}

function showQuizResult() {
  document.getElementById("quiz-active-screen").style.display = "none";
  const resultScreen = document.getElementById("quiz-result-screen");
  resultScreen.style.display = "block";
  
  const score = STATE.quiz.score;
  const emoji = document.getElementById("quiz-result-emoji");
  const title = document.getElementById("quiz-result-title");
  const text = document.getElementById("quiz-result-text");
  const xpBox = document.getElementById("quiz-xp-gain");
  const badgeReward = document.getElementById("quiz-badge-reward");
  
  text.textContent = `Kamu mendapatkan nilai ${score} dari 100!`;
  
  // Awarding rewards based on scores
  const student = getCurrentStudent();
  const xpReward = score; // 1 XP = 1 point of score
  
  if (score >= 80) {
    emoji.textContent = "🎉";
    title.textContent = "Hebat Sekali!";
    playSuccessSound();
    triggerConfetti();
  } else {
    emoji.textContent = "👍";
    title.textContent = "Bagus! Coba Lagi!";
    playCoinSound();
  }
  
  xpBox.textContent = `+${xpReward} XP`;
  
  // Track quiz score in db
  student.quizzes.push({ date: new Date().toISOString().split('T')[0], score: score });
  
  // Update progress
  if (score > student.progress.kenalUang) {
    student.progress.kenalUang = score;
  }
  
  // Unlock badge on perfect score
  if (score === 100) {
    badgeReward.style.display = "flex";
    checkAndUnlockBadge("badge-rupiah", "Master Rupiah", "Menjawab kuis mengenal uang dengan nilai sempurna 100/100!");
  } else {
    badgeReward.style.display = "none";
  }
  
  addXP(xpReward, `menyelesaikan Kuis Kenal Uang dengan nilai ${score}!`);
  saveDB();
}

function resetQuiz() {
  playClickSound();
  document.getElementById("quiz-result-screen").style.display = "none";
  document.getElementById("quiz-start-screen").style.display = "block";
}

/* ==========================================================================
   8. MODULE 2 CORE: BELANJA PINTAR (SORTING & CASHIER & WISHLIST)
   ========================================================================== */

// 1. sorting game Needs vs Wants
const SORTING_GAME_POOL = [
  { name: "Buku Pelajaran Sekolah", emoji: "📚", desc: "Dipakai untuk belajar sehari-hari", category: "kebutuhan" },
  { name: "Mobil Robot Mainan", emoji: "🤖", desc: "Seru dimainkan saat akhir pekan", category: "keinginan" },
  { name: "Sayur Wortel & Bayam", emoji: "🥕", desc: "Makanan sehat untuk pertumbuhan", category: "kebutuhan" },
  { name: "Es Krim Cokelat Manis", emoji: "🍦", desc: "Enak dimakan saat cuaca panas", category: "keinginan" },
  { name: "Sepasang Sepatu Sekolah", emoji: "👟", desc: "Dipakai agar kaki terlindung di kelas", category: "kebutuhan" },
  { name: "Konsol Game PlayStation", emoji: "🎮", desc: "Main game seru di layar televisi", category: "keinginan" },
  { name: "Air Putih Bersih", emoji: "💧", desc: "Menghilangkan haus dan menjaga hidup", category: "kebutuhan" },
  { name: "Permen Karet Balon", emoji: "🍬", desc: "Manis tapi tidak mengenyangkan", category: "keinginan" }
];

function initSortingGame() {
  STATE.sortingGame.currentIndex = 0;
  STATE.sortingGame.score = 0;
  // Suffle game array
  STATE.sortingGame.items = [...SORTING_GAME_POOL].sort(() => Math.random() - 0.5);
  
  document.getElementById("sorting-item-card").style.display = "block";
  document.getElementById("sorting-game-results").style.display = "none";
  
  // Reset basket tallies
  document.getElementById("basket-kebutuhan-score").textContent = "0 Barang";
  document.getElementById("basket-keinginan-score").textContent = "0 Barang";
  
  loadSortingItem();
}

function loadSortingItem() {
  const index = STATE.sortingGame.currentIndex;
  if (index >= STATE.sortingGame.items.length) {
    finishSortingGame();
    return;
  }
  
  const item = STATE.sortingGame.items[index];
  
  // Smooth re-pop animation
  const card = document.getElementById("sorting-item-card");
  card.style.display = "none";
  setTimeout(() => {
    document.getElementById("sorting-emoji").textContent = item.emoji;
    document.getElementById("sorting-name").textContent = item.name;
    document.getElementById("sorting-desc").textContent = item.desc;
    card.style.display = "block";
  }, 50);
}

function submitSort(basketCategory) {
  const index = STATE.sortingGame.currentIndex;
  const item = STATE.sortingGame.items[index];
  const student = getCurrentStudent();
  
  const isCorrect = item.category === basketCategory;
  
  if (isCorrect) {
    playCoinSound();
    STATE.sortingGame.score++;
  } else {
    playErrorSound();
  }
  
  // Record choice to wantsAndNeeds history
  student.wantsAndNeeds.push({
    name: item.name,
    category: basketCategory,
    isCorrect: isCorrect
  });
  
  STATE.sortingGame.currentIndex++;
  
  // Update tally scores visual
  const kebCount = student.wantsAndNeeds.filter(w => w.category === 'kebutuhan').length;
  const keiCount = student.wantsAndNeeds.filter(w => w.category === 'keinginan').length;
  document.getElementById("basket-kebutuhan-score").textContent = `${kebCount} Barang`;
  document.getElementById("basket-keinginan-score").textContent = `${keiCount} Barang`;
  
  loadSortingItem();
}

function finishSortingGame() {
  document.getElementById("sorting-item-card").style.display = "none";
  const resultsCard = document.getElementById("sorting-game-results");
  resultsCard.style.display = "block";
  
  const score = STATE.sortingGame.score;
  const total = STATE.sortingGame.items.length;
  const pct = Math.round((score / total) * 100);
  
  resultsCard.querySelector("h3").textContent = `Hebat! ${score} dari ${total} Benar!`;
  resultsCard.querySelector("p").textContent = `Skor sortir kebutuhan vs keinginanmu adalah ${pct}%.`;
  
  const xpReward = score * 10; // 10 XP per correct sort
  resultsCard.querySelector(".xp-gain-value").textContent = `+${xpReward} XP`;
  
  // Update student progress
  const student = getCurrentStudent();
  if (pct > student.progress.belanjaPintar) {
    student.progress.belanjaPintar = pct;
  }
  
  // Unlock badge
  if (score === total) {
    checkAndUnlockBadge("badge-belanja", "Detektif Belanja", "Mengelompokkan semua barang kebutuhan vs keinginan dengan benar!");
  }
  
  addXP(xpReward, `menyelesaikan Game Sortir Barang dengan skor ${pct}%!`);
  saveDB();
}

function resetSortingGame() {
  playClickSound();
  initSortingGame();
}

// 2. Kasir Cilik Game
const CASHIER_SCENARIOS = [
  {
    items: [
      { name: "Susu Kotak", price: 6000 },
      { name: "Roti Cokelat", price: 6500 }
    ],
    buyerBills: [10000, 5000], // Rp15.000 paid
    exactChange: 2500
  },
  {
    items: [
      { name: "Buku Tulis Lucu", price: 7500 },
      { name: "Pensil Karakter", price: 3000 },
      { name: "Penghapus Karet", price: 2000 }
    ],
    buyerBills: [20000], // Rp20.000 paid, bill total 12.500
    exactChange: 7500
  },
  {
    items: [
      { name: "Paket Penggaris", price: 8000 },
      { name: "Crayon 12 Warna", price: 16500 }
    ],
    buyerBills: [50000], // Rp50.000 paid, bill total 24.500
    exactChange: 25500
  }
];

function startCashierGame() {
  playClickSound();
  document.getElementById("cashier-intro-screen").style.display = "none";
  document.getElementById("cashier-result-screen").style.display = "none";
  document.getElementById("cashier-active-screen").style.display = "block";
  
  // Load random scenario
  const scene = CASHIER_SCENARIOS[Math.floor(Math.random() * CASHIER_SCENARIOS.length)];
  
  // Setup state
  const total = scene.items.reduce((sum, item) => sum + item.price, 0);
  const paidTotal = scene.buyerBills.reduce((sum, b) => sum + b, 0);
  
  STATE.cashier.item = scene.items.map(i => i.name).join(" & ");
  STATE.cashier.price = total;
  STATE.cashier.buyerCash = paidTotal;
  STATE.cashier.change = scene.exactChange;
  
  // Populate UI bill list
  const listEl = document.getElementById("cashier-items-list");
  listEl.innerHTML = "";
  scene.items.forEach(i => {
    listEl.innerHTML += `
      <div class="cashier-item-row">
        <span>${i.name}</span>
        <span>Rp${i.price.toLocaleString()}</span>
      </div>
    `;
  });
  
  document.getElementById("cashier-total-price").textContent = `Rp${total.toLocaleString()}`;
  
  // Populate buyer bills visual
  const billsEl = document.getElementById("cashier-buyer-money");
  billsEl.innerHTML = "";
  scene.buyerBills.forEach(b => {
    billsEl.innerHTML += `
      <div class="buyer-cash-tag">💵 Rp${b.toLocaleString()}</div>
    `;
  });
  
  // Clean inputs
  document.getElementById("cashier-change-input").value = "";
}

function resetCashierGameUI() {
  document.getElementById("cashier-intro-screen").style.display = "block";
  document.getElementById("cashier-active-screen").style.display = "none";
  document.getElementById("cashier-result-screen").style.display = "none";
}

function checkCashierAnswer() {
  const inputEl = document.getElementById("cashier-change-input");
  const studentVal = parseInt(inputEl.value);
  const student = getCurrentStudent();
  
  if (isNaN(studentVal)) {
    playErrorSound();
    alert("Masukkan nominal kembalian terlebih dahulu ya!");
    return;
  }
  
  const isCorrect = studentVal === STATE.cashier.change;
  
  document.getElementById("cashier-active-screen").style.display = "none";
  const resultScreen = document.getElementById("cashier-result-screen");
  resultScreen.style.display = "block";
  
  const emoji = document.getElementById("cashier-result-emoji");
  const title = document.getElementById("cashier-result-title");
  const text = document.getElementById("cashier-result-text");
  const xpBox = document.getElementById("cashier-xp-gain");
  
  if (isCorrect) {
    playSuccessSound();
    triggerConfetti();
    
    emoji.textContent = "🎉";
    title.textContent = "Jawaban Benar! 🏆";
    text.textContent = `Hebat! Kembalian yang tepat memang Rp${STATE.cashier.change.toLocaleString()}`;
    xpBox.textContent = `+100 XP`;
    
    // Track in database
    student.simulations.push({
      date: new Date().toISOString().split('T')[0],
      item: STATE.cashier.item,
      price: STATE.cashier.price,
      paid: STATE.cashier.buyerCash,
      change: studentVal,
      isCorrect: true
    });
    
    // Unlock badge
    checkAndUnlockBadge("badge-kasir", "Kasir Cilik", "Menyelesaikan transaksi pembayaran dan menghitung kembalian dengan tepat!");
    
    addXP(100, `berhasil menyelesaikan Kasir Cilik (Kembalian Rp${studentVal} cocok)!`);
  } else {
    playErrorSound();
    
    emoji.textContent = "❌";
    title.textContent = "Aduh, Salah Hitung! 🧠";
    text.textContent = `Kembalian yang dimasukkan Rp${studentVal.toLocaleString()}, seharusnya Rp${STATE.cashier.change.toLocaleString()}.`;
    xpBox.textContent = `+0 XP`;
    
    student.simulations.push({
      date: new Date().toISOString().split('T')[0],
      item: STATE.cashier.item,
      price: STATE.cashier.price,
      paid: STATE.cashier.buyerCash,
      change: studentVal,
      isCorrect: false
    });
    
    addXP(0, `gagal mensimulasikan pembayaran Kasir Cilik (Kembalian salah).`);
  }
  
  saveDB();
}

// 3. Wishlist Upload / Upload Foto simulator
function triggerFileInput() {
  playClickSound();
  document.getElementById("wishlist-file-input").click();
}

function previewUploadedFile(event) {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      const img = document.getElementById("upload-image-element");
      img.src = e.target.result;
      img.style.display = "block";
      document.querySelector("#image-preview-box .preview-placeholder-icon").style.display = "none";
      document.querySelector("#image-preview-box .preview-placeholder-text").style.display = "none";
      
      STATE.selectedPresetImage = e.target.result; // Saves base64 data
    };
    reader.readAsDataURL(file);
  }
}

function renderPresetUploads() {
  const gallery = document.getElementById("preset-gallery");
  gallery.innerHTML = "";
  
  PRESET_ITEMS.forEach((p, idx) => {
    gallery.innerHTML += `
      <div class="preset-item" onclick="selectPresetItem(${idx}, this)">
        <img src="${p.imgUrl}" alt="${p.name}">
      </div>
    `;
  });
}

function selectPresetItem(idx, element) {
  playClickSound();
  
  // Highlight
  document.querySelectorAll(".preset-item").forEach(p => p.classList.remove("selected"));
  element.classList.add("selected");
  
  const item = PRESET_ITEMS[idx];
  
  // Fill inputs
  document.getElementById("wishlist-item-name").value = item.name;
  document.getElementById("wishlist-item-price").value = item.price;
  document.getElementById("wishlist-item-cat").value = item.category;
  
  // Preview
  const img = document.getElementById("upload-image-element");
  img.src = item.imgUrl;
  img.style.display = "block";
  document.querySelector("#image-preview-box .preview-placeholder-icon").style.display = "none";
  document.querySelector("#image-preview-box .preview-placeholder-text").style.display = "none";
  
  STATE.selectedPresetImage = item.imgUrl;
}

function handleWishlistUpload(event) {
  event.preventDefault();
  playCoinSound();
  
  const student = getCurrentStudent();
  const name = document.getElementById("wishlist-item-name").value;
  const price = parseInt(document.getElementById("wishlist-item-price").value);
  const cat = document.getElementById("wishlist-item-cat").value;
  
  if (!STATE.selectedPresetImage) {
    // If no uploader, assign default item image
    STATE.selectedPresetImage = "./IMG-20260519-WA0013.jpg";
  }
  
  const newItem = {
    id: `up-${Date.now()}`,
    date: new Date().toISOString().split('T')[0],
    name: name,
    price: price,
    category: cat,
    imageUrl: STATE.selectedPresetImage,
    status: "Pending" // Guru must approve
  };
  
  student.uploads.unshift(newItem);
  
  addXP(20, `menambahkan target barang Keinginannya '${name}' ke Buku Keinginan!`);
  saveDB();
  
  // Reset Form
  document.getElementById("wishlist-upload-form").reset();
  const img = document.getElementById("upload-image-element");
  img.style.display = "none";
  document.querySelector("#image-preview-box .preview-placeholder-icon").style.display = "block";
  document.querySelector("#image-preview-box .preview-placeholder-text").style.display = "block";
  document.querySelectorAll(".preset-item").forEach(p => p.classList.remove("selected"));
  STATE.selectedPresetImage = "";
  
  renderStudentWishlist();
}

function renderStudentWishlist() {
  const student = getCurrentStudent();
  const grid = document.getElementById("student-wishlist-grid");
  grid.innerHTML = "";
  
  if (student.uploads.length === 0) {
    grid.innerHTML = `<p class="text-center font-bold" style="font-size:10px; color:#94a3b8;">Belum ada barang di keinginanmu.</p>`;
    return;
  }
  
  student.uploads.forEach(up => {
    grid.innerHTML += `
      <div class="wishlist-card">
        <img class="wishlist-card-img" src="${up.imageUrl}" alt="${up.name}">
        <div class="wishlist-card-info">
          <div>
            <h6 class="wishlist-card-name">${up.name}</h6>
            <span class="wishlist-card-price">Rp${up.price.toLocaleString()}</span>
          </div>
          <div class="wishlist-card-meta">
            <span class="wbadge wbadge-${up.category}">${up.category === 'kebutuhan' ? '🎒 Kebutuhan' : '🧸 Keinginan'}</span>
            <span class="wbadge wbadge-${up.status === 'Disetujui' ? 'approved' : 'pending'}">${up.status}</span>
          </div>
        </div>
        <button class="wishlist-card-delete" onclick="deleteWishlistItem('${up.id}')">×</button>
      </div>
    `;
  });
}

function deleteWishlistItem(id) {
  playClickSound();
  const student = getCurrentStudent();
  student.uploads = student.uploads.filter(up => up.id !== id);
  saveDB();
  renderStudentWishlist();
}

/* ==========================================================================
   9. MODULE 3 CORE: KELOLA UANGKU (SAVINGS & LEDGER)
   ========================================================================== */
function renderSavingsGoalUI() {
  const student = getCurrentStudent();
  const empty = document.getElementById("saving-empty-state");
  const active = document.getElementById("saving-active-state");
  
  if (!student.savingsGoal || !student.savingsGoal.title) {
    empty.style.display = "block";
    active.style.display = "none";
    return;
  }
  
  empty.style.display = "none";
  active.style.display = "block";
  
  const g = student.savingsGoal;
  const pct = Math.min(100, Math.round((g.current / g.target) * 100));
  
  document.getElementById("saving-title-label").textContent = `Target: ${g.title}`;
  document.getElementById("saving-current-label").textContent = `Rp${g.current.toLocaleString()}`;
  document.getElementById("saving-target-label").textContent = `Rp${g.target.toLocaleString()}`;
  document.getElementById("saving-progress-fill-element").style.width = `${pct}%`;
  document.getElementById("saving-percentage-label").textContent = `${pct}% Terkumpul`;
  
  // Set Pig icon details
  const pig = document.getElementById("piggy-pig");
  if (pct >= 100) {
    pig.textContent = "👑";
    pig.style.animation = "float-badge 2s ease-in-out infinite alternate";
  } else {
    pig.textContent = "🐷";
    pig.style.animation = "gentle-wobble 4s ease-in-out infinite";
  }
  
  // Update database completion rate
  student.progress.kelolaUang = pct;
}

function feedPiggy() {
  const student = getCurrentStudent();
  const g = student.savingsGoal;
  
  if (g.reached) {
    playSuccessSound();
    triggerConfetti();
    alert(`Celenganmu sudah penuh! Kamu telah mengumpulkan Rp${g.target.toLocaleString()} untuk membeli ${g.title}! 🎉`);
    return;
  }
  
  playCoinSound();
  
  // 1. Spawning flying coin visuals
  const pigBox = document.querySelector(".piggy-visual-box");
  const coin = document.createElement("div");
  coin.className = "falling-coin-anim";
  coin.textContent = "🪙";
  coin.style.left = `${Math.random() * 50 + 25}%`;
  pigBox.appendChild(coin);
  
  // Clean up visual
  setTimeout(() => coin.remove(), 600);
  
  // 2. Increment Celengan
  const feedAmount = 5000;
  g.current += feedAmount;
  
  // Auto deduct saku wallet, or log transaction
  const txId = `tx-${Date.now()}`;
  student.ledger.unshift({
    id: txId,
    date: new Date().toISOString().split('T')[0],
    type: "expense",
    amount: feedAmount,
    description: `Menabung untuk ${g.title}`,
    category: "Tabungan"
  });
  
  // Check if target is achieved
  if (g.current >= g.target) {
    g.current = g.target;
    g.reached = true;
    
    // Unlock Bintang Finansial badge!
    setTimeout(() => {
      checkAndUnlockBadge("badge-hemat", "Bintang Finansial", "Berhasil mencapai target tabungan dan membeli barang impian!");
    }, 400);
  }
  
  // Unlock save first time badge
  checkAndUnlockBadge("badge-celengan", "Penyelamat Uang", "Menabung uang saku pertama kali ke dalam celengan babi!");
  
  addXP(10, `memasukkan Rp5.000 ke dalam celengannya!`);
  saveDB();
  renderSavingsGoalUI();
}

// Custom goals trigger
function showAddGoalModal() {
  playClickSound();
  document.getElementById("goal-title-input").value = "";
  document.getElementById("goal-target-input").value = "";
  document.getElementById("goal-initial-input").value = 0;
  document.getElementById("modal-add-goal").classList.add("active");
}

function submitNewSavingsGoal() {
  const title = document.getElementById("goal-title-input").value;
  const target = parseInt(document.getElementById("goal-target-input").value);
  const initial = parseInt(document.getElementById("goal-initial-input").value) || 0;
  
  if (!title || isNaN(target) || target <= 0) {
    playErrorSound();
    alert("Mohon masukkan nama barang dan harga target tabungan dengan benar.");
    return;
  }
  
  const student = getCurrentStudent();
  student.savingsGoal = {
    title: title,
    target: target,
    current: Math.min(target, initial),
    reached: initial >= target
  };
  
  if (initial > 0) {
    student.ledger.unshift({
      id: `tx-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      type: "expense",
      amount: initial,
      description: `Uang Awal Tabungan ${title}`,
      category: "Tabungan"
    });
  }
  
  closeAllModals();
  playSuccessSound();
  
  addXP(30, `membuat target tabungan celengan baru: ${title} seharga Rp${target.toLocaleString()}`);
  saveDB();
  renderSavingsGoalUI();
}

function cancelSavingsGoal() {
  playClickSound();
  if (confirm("Apakah kamu yakin ingin membatalkan target menabung saat ini? Sisa tabunganmu akan masuk kembali ke saku.")) {
    const student = getCurrentStudent();
    
    // Add savings back to cash wallet by ledger
    const leftover = student.savingsGoal.current;
    if (leftover > 0) {
      student.ledger.unshift({
        id: `tx-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        type: "income",
        amount: leftover,
        description: `Batal menabung ${student.savingsGoal.title}`,
        category: "Tabungan"
      });
    }
    
    student.savingsGoal = null;
    student.progress.kelolaUang = 0;
    
    saveDB();
    renderSavingsGoalUI();
  }
}

// Add saving manually
function showAddSavingModal() {
  playClickSound();
  document.getElementById("saving-amount-input").value = "";
  document.getElementById("modal-add-saving").classList.add("active");
}

function submitAddSaving() {
  const amt = parseInt(document.getElementById("saving-amount-input").value);
  const cat = document.getElementById("saving-source-select").value;
  
  if (isNaN(amt) || amt <= 0) {
    playErrorSound();
    alert("Tolong masukkan nominal uang yang valid.");
    return;
  }
  
  const student = getCurrentStudent();
  const g = student.savingsGoal;
  
  g.current = Math.min(g.target, g.current + amt);
  
  // Log expense (deducting cash to put in pig)
  student.ledger.unshift({
    id: `tx-${Date.now()}`,
    date: new Date().toISOString().split('T')[0],
    type: "expense",
    amount: amt,
    description: `Menabung Celengan (${cat})`,
    category: "Tabungan"
  });
  
  if (g.current >= g.target) {
    g.reached = true;
    checkAndUnlockBadge("badge-hemat", "Bintang Finansial", "Berhasil mencapai target tabungan dan membeli barang impian!");
  }
  
  checkAndUnlockBadge("badge-celengan", "Penyelamat Uang", "Menabung uang saku pertama kali ke dalam celengan babi!");
  
  closeAllModals();
  playSuccessSound();
  triggerConfetti();
  
  addXP(20, `menambahkan tabungan Rp${amt.toLocaleString()} ke celengan babi!`);
  saveDB();
  renderSavingsGoalUI();
}

// LEDGER / JURNAL KAS
function renderStudentLedger() {
  const student = getCurrentStudent();
  const ledgerList = document.getElementById("student-ledger-list");
  ledgerList.innerHTML = "";
  
  // Calculate aggregate cash saku wallet balance
  let totalIncome = 0;
  let totalExpense = 0;
  
  student.ledger.forEach(tx => {
    if (tx.type === "income") {
      totalIncome += tx.amount;
    } else {
      totalExpense += tx.amount;
    }
  });
  
  const netBalance = totalIncome - totalExpense;
  
  document.getElementById("ledger-balance-total").textContent = `Rp${netBalance.toLocaleString()}`;
  document.getElementById("ledger-total-income").textContent = `Rp${totalIncome.toLocaleString()}`;
  document.getElementById("ledger-total-expense").textContent = `Rp${totalExpense.toLocaleString()}`;
  
  if (student.ledger.length === 0) {
    ledgerList.innerHTML = `<p class="text-center font-bold" style="font-size:10px; color:#94a3b8; padding:20px;">Belum ada catatan jurnal uang.</p>`;
    return;
  }
  
  student.ledger.forEach(tx => {
    const isInc = tx.type === "income";
    const ico = tx.category === "Uang Saku" ? "💵" : tx.category === "Hadiah" ? "🎁" : tx.category === "Jajan" ? "🍭" : tx.category === "Tabungan" ? "🐷" : "🛍️";
    
    ledgerList.innerHTML += `
      <div class="ledger-row">
        <div class="ledger-row-icon row-icon-${isInc ? 'in' : 'out'}">${ico}</div>
        <div class="ledger-row-info">
          <div class="ledger-row-desc">${tx.description}</div>
          <div class="ledger-row-meta">
            <span>📅 ${tx.date}</span>
            <span>📂 ${tx.category}</span>
          </div>
        </div>
        <div class="ledger-row-amount amount-${isInc ? 'in' : 'out'}">
          ${isInc ? '+' : '-'} Rp${tx.amount.toLocaleString()}
        </div>
      </div>
    `;
  });
}

function showAddTransactionModal() {
  playClickSound();
  document.getElementById("tx-amount-input").value = "";
  document.getElementById("tx-desc-input").value = "";
  switchTxType("income"); // default
  document.getElementById("modal-add-transaction").classList.add("active");
}

function switchTxType(type) {
  playClickSound();
  STATE.activeTxType = type;
  
  const incEl = document.getElementById("btn-tx-type-income");
  const expEl = document.getElementById("btn-tx-type-expense");
  const catEl = document.getElementById("tx-cat-select");
  
  catEl.innerHTML = "";
  
  if (type === "income") {
    incEl.classList.add("active");
    expEl.classList.remove("active");
    
    catEl.innerHTML += `
      <option value="Uang Saku">Uang Saku Harian 💵</option>
      <option value="Hadiah">Hadiah Membantu Ibu 🎁</option>
      <option value="Lainnya">Lainnya ⭐</option>
    `;
  } else {
    incEl.classList.remove("active");
    expEl.classList.add("active");
    
    catEl.innerHTML += `
      <option value="Jajan">Beli Makanan / Jajan 🍭</option>
      <option value="Alat Tulis">Alat Tulis Sekolah ✏️</option>
      <option value="Mainan">Mainan / Hiburan 🧸</option>
      <option value="Lainnya">Lainnya 🛍️</option>
    `;
  }
}

function submitNewTransaction() {
  const amt = parseInt(document.getElementById("tx-amount-input").value);
  const desc = document.getElementById("tx-desc-input").value;
  const cat = document.getElementById("tx-cat-select").value;
  
  if (isNaN(amt) || amt <= 0 || !desc) {
    playErrorSound();
    alert("Isi seluruh nominal dan deskripsi catatan dengan benar.");
    return;
  }
  
  const student = getCurrentStudent();
  student.ledger.unshift({
    id: `tx-${Date.now()}`,
    date: new Date().toISOString().split('T')[0],
    type: STATE.activeTxType,
    amount: amt,
    description: desc,
    category: cat
  });
  
  closeAllModals();
  playSuccessSound();
  
  const sign = STATE.activeTxType === "income" ? "masuk" : "keluar";
  addXP(15, `menambahkan catatan uang ${sign} Rp${amt.toLocaleString()}: ${desc}`);
  saveDB();
  renderStudentLedger();
}

function closeAllModals() {
  document.querySelectorAll(".modal-overlay").forEach(m => m.classList.remove("active"));
}

/* ==========================================================================
   10. LEMARI LENCANA & PERINGKAT KELAS VIEW RENDERERS
   ========================================================================== */
function renderBadgesRoom() {
  const student = getCurrentStudent();
  const grid = document.getElementById("badges-shelf-grid");
  grid.innerHTML = "";
  
  Object.keys(BADGES_METADATA).forEach(bId => {
    const meta = BADGES_METADATA[bId];
    const has = student.badges.includes(bId);
    
    grid.innerHTML += `
      <div class="badge-shelf-card ${has ? 'unlocked' : 'locked'}">
        <span class="badge-icon-img">${has ? meta.icon : '🔒'}</span>
        <strong class="badge-card-name">${meta.name}</strong>
        <span class="badge-card-desc">${meta.desc}</span>
        <span class="badge-status-dot">${has ? '✅ Unlocked' : '❌ Locked'}</span>
      </div>
    `;
  });
}

function renderLeaderboard() {
  const students = [...getStudents()].sort((a, b) => b.points - a.points);
  
  // 1. Render Top 3 Podium
  const podiumContainer = document.getElementById("leaderboard-podium");
  podiumContainer.innerHTML = "";
  
  // Grab top 3
  const first = students[0];
  const second = students[1];
  const third = students[2];
  
  if (first) {
    podiumContainer.innerHTML += `
      <div class="podium-place podium-1st">
        <div class="podium-avatar">${first.avatar}</div>
        <span class="podium-name">${first.name}</span>
        <span class="podium-xp">${first.points.toLocaleString()} XP</span>
        <div class="podium-pillar">1</div>
      </div>
    `;
  }
  if (second) {
    podiumContainer.innerHTML += `
      <div class="podium-place podium-2nd">
        <div class="podium-avatar">${second.avatar}</div>
        <span class="podium-name">${second.name}</span>
        <span class="podium-xp">${second.points.toLocaleString()} XP</span>
        <div class="podium-pillar">2</div>
      </div>
    `;
  }
  if (third) {
    podiumContainer.innerHTML += `
      <div class="podium-place podium-3rd">
        <div class="podium-avatar">${third.avatar}</div>
        <span class="podium-name">${third.name}</span>
        <span class="podium-xp">${third.points.toLocaleString()} XP</span>
        <div class="podium-pillar">3</div>
      </div>
    `;
  }

  // 2. Render rest of students listing
  const body = document.getElementById("leaderboard-list-body");
  body.innerHTML = "";
  
  students.forEach((s, idx) => {
    const isCurrent = s.id === STATE.currentStudentId;
    body.innerHTML += `
      <div class="leaderboard-item ${isCurrent ? 'current-user' : ''}">
        <span class="litem-rank">${idx + 1}</span>
        <div class="litem-student">
          <span class="litem-avatar">${s.avatar}</span>
          <span class="litem-name">${s.name} ${isCurrent ? '(Kamu)' : ''}</span>
        </div>
        <span class="litem-xp">${s.points.toLocaleString()} XP</span>
      </div>
    `;
  });
}

function renderStudentProfile() {
  const student = getCurrentStudent();
  document.getElementById("profile-avatar-large").textContent = student.avatar;
  document.getElementById("profile-name").textContent = student.name;
  document.getElementById("profile-xp-val").textContent = student.points.toLocaleString();
  document.getElementById("profile-badges-val").textContent = student.badges.length;
  
  // Calculate savings saku
  let balance = 0;
  student.ledger.forEach(tx => {
    if (tx.type === "income") balance += tx.amount;
    else balance -= tx.amount;
  });
  
  document.getElementById("profile-saving-val").textContent = `Rp${balance.toLocaleString()}`;
  
  // Level threshold math
  const nextLvlXP = 1000;
  const pct = Math.min(100, Math.round((student.points / nextLvlXP) * 100));
  document.getElementById("profile-level-fill").style.width = `${pct}%`;
  document.querySelector(".profile-level-progress .lvl-label").textContent = `Ke Level Berikutnya (${student.points}/${nextLvlXP} XP)`;
}

/* ==========================================================================
   11. PORTAL GURU: REAL-TIME ANALYTICS & MONITORING INTERFACES
   ========================================================================== */
function renderGuruPortal() {
  // Switch guru tab visual
  document.querySelectorAll(".guru-content .guru-tab-view").forEach(tb => tb.classList.remove("active"));
  document.querySelectorAll(".guru-sidebar .guru-nav-btn").forEach(btn => btn.classList.remove("active"));
  
  const targetTab = document.getElementById(`guru-tab-${STATE.activeGuruTab}`);
  if (targetTab) targetTab.classList.add("active");
  
  // Highlight active button based on index or metadata
  const btns = document.querySelectorAll(".guru-sidebar .guru-nav-btn");
  const tabMapping = ["overview", "students", "gallery", "analytics", "export"];
  const idx = tabMapping.indexOf(STATE.activeGuruTab);
  if (idx !== -1 && btns[idx]) btns[idx].classList.add("active");
  
  // Populate aggregate metrics
  computeClassStatistics();

  // Populate dynamic sub-views
  if (STATE.activeGuruTab === 'overview') {
    renderGuruActivityFeed();
    drawBarChartSVG();
    drawLineChartSVG();
    drawDonutChartSVG();
  } else if (STATE.activeGuruTab === 'students') {
    renderGuruStudentsTable();
  } else if (STATE.activeGuruTab === 'gallery') {
    renderGuruPhotoGallery();
  } else if (STATE.activeGuruTab === 'analytics') {
    renderGuruSavingsTable();
    renderGuruTransactionsTable();
  } else if (STATE.activeGuruTab === 'export') {
    updatePDFPrintReportData();
  }
}

function switchGuruTab(tabKey) {
  playClickSound();
  STATE.activeGuruTab = tabKey;
  renderGuruPortal();
}

function computeClassStatistics() {
  const students = getStudents();
  
  // Total XP
  const totalXP = students.reduce((sum, s) => sum + s.points, 0);
  document.getElementById("gstat-total-xp").textContent = `${totalXP.toLocaleString()} XP`;
  
  // Average Quiz Score
  let totalQuizScore = 0;
  let quizCount = 0;
  students.forEach(s => {
    s.quizzes.forEach(q => {
      totalQuizScore += q.score;
      quizCount++;
    });
  });
  const avgQuiz = quizCount > 0 ? Math.round(totalQuizScore / quizCount) : 0;
  document.getElementById("gstat-avg-quiz").textContent = `${avgQuiz}% / 100`;
  
  // Total Savings inside Piggy Celengans
  const totalSavings = students.reduce((sum, s) => sum + (s.savingsGoal ? s.savingsGoal.current : 0), 0);
  document.getElementById("gstat-total-savings").textContent = `Rp${totalSavings.toLocaleString()}`;
  
  // Average completion rate of three modules
  let totalComp = 0;
  students.forEach(s => {
    totalComp += (s.progress.kenalUang + s.progress.belanjaPintar + s.progress.kelolaUang) / 3;
  });
  const avgComp = students.length > 0 ? Math.round(totalComp / students.length) : 0;
  document.getElementById("gstat-completion-rate").textContent = `${avgComp}%`;
}

function renderGuruActivityFeed() {
  const feedList = document.getElementById("guru-activity-feed-list");
  feedList.innerHTML = "";
  
  STATE.db.activityLog.forEach(log => {
    const s = getStudents().find(st => st.id === log.studentId) || { avatar: "👦" };
    feedList.innerHTML += `
      <div class="feed-item">
        <div class="feed-avatar">${s.avatar}</div>
        <div class="feed-info">
          <div class="feed-message">${log.message}</div>
          <span class="feed-time">🕓 ${log.time} WIB</span>
        </div>
      </div>
    `;
  });
}

// 1. Dynamic SVG Quiz Scores Bar Chart
function drawBarChartSVG() {
  const container = document.getElementById("svg-chart-bar");
  const students = getStudents();
  
  let innerBars = "";
  const maxScore = 100;
  
  students.forEach((s, idx) => {
    const score = s.quizzes.length > 0 ? s.quizzes[s.quizzes.length - 1].score : 0;
    const height = Math.max(10, (score / maxScore) * 100);
    const xPos = idx * 45 + 25;
    
    innerBars += `
      <g>
        <rect x="${xPos}" y="${120 - height}" width="26" height="${height}" rx="6" fill="#facc15" stroke="#334155" stroke-width="1.5" />
        <text x="${xPos + 13}" y="${135}" font-family="Plus Jakarta Sans" font-size="8" font-weight="700" fill="#64748b" text-anchor="middle">
          ${s.name.split(' ')[0]}
        </text>
        <text x="${xPos + 13}" y="${115 - height}" font-family="Plus Jakarta Sans" font-size="8" font-weight="800" fill="#334155" text-anchor="middle">
          ${score}
        </text>
      </g>
    `;
  });
  
  container.innerHTML = `
    <svg width="100%" height="100%" viewBox="0 0 310 145" xmlns="http://www.w3.org/2000/svg">
      <line x1="15" y1="120" x2="300" y2="120" stroke="#cbd5e1" stroke-width="2" />
      ${innerBars}
    </svg>
  `;
}

// 2. Dynamic SVG Accumulative Savings Line Chart
function drawLineChartSVG() {
  const container = document.getElementById("svg-chart-line");
  const students = getStudents().slice(0, 4); // Graph first 4 students
  
  let linePaths = "";
  const colors = ["#ff914d", "#7ed957", "#5ce1e6", "#cb6ce6"];
  
  students.forEach((s, sIdx) => {
    // Generate simulated savings accumulation coordinates over 6 plot points
    let points = [];
    let cumulative = 0;
    
    // Pick daily incrementals from transaction ledger
    const txs = [...s.ledger].reverse().filter(t => t.category === "Tabungan" || t.description.includes("Celengan"));
    
    for (let i = 0; i < 6; i++) {
      if (txs[i]) {
        cumulative += txs[i].amount;
      } else {
        cumulative += 5000 * i; // mock slope
      }
      
      const x = i * 50 + 25;
      const y = 120 - Math.min(100, (cumulative / 150000) * 100);
      points.push(`${x},${y}`);
    }
    
    const pathD = `M ${points.join(' L ')}`;
    linePaths += `
      <g>
        <path d="${pathD}" fill="none" stroke="${colors[sIdx]}" stroke-width="3" stroke-linecap="round" />
        ${points.map((p, idx) => `
          <circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="4.5" fill="white" stroke="${colors[sIdx]}" stroke-width="2.5" />
        `).join('')}
      </g>
    `;
  });
  
  container.innerHTML = `
    <svg width="100%" height="100%" viewBox="0 0 310 145" xmlns="http://www.w3.org/2000/svg">
      <line x1="15" y1="120" x2="300" y2="120" stroke="#cbd5e1" stroke-width="2" />
      <text x="25" y="135" font-family="Plus Jakarta Sans" font-size="8" font-weight="700" fill="#64748b" text-anchor="middle">Sen</text>
      <text x="75" y="135" font-family="Plus Jakarta Sans" font-size="8" font-weight="700" fill="#64748b" text-anchor="middle">Sel</text>
      <text x="125" y="135" font-family="Plus Jakarta Sans" font-size="8" font-weight="700" fill="#64748b" text-anchor="middle">Rab</text>
      <text x="175" y="135" font-family="Plus Jakarta Sans" font-size="8" font-weight="700" fill="#64748b" text-anchor="middle">Kam</text>
      <text x="225" y="135" font-family="Plus Jakarta Sans" font-size="8" font-weight="700" fill="#64748b" text-anchor="middle">Jum</text>
      <text x="275" y="135" font-family="Plus Jakarta Sans" font-size="8" font-weight="700" fill="#64748b" text-anchor="middle">Sab</text>
      ${linePaths}
    </svg>
  `;
}

// 3. Dynamic SVG Expense Categories Donut Pie Chart
function drawDonutChartSVG() {
  const container = document.getElementById("svg-chart-donut");
  const students = getStudents();
  
  // Aggregate ledger expenses in class
  let jajan = 0;
  let tulis = 0;
  let mainan = 0;
  let tabung = 0;
  
  students.forEach(s => {
    s.ledger.forEach(tx => {
      if (tx.type === "expense") {
        if (tx.category === "Jajan") jajan += tx.amount;
        else if (tx.category === "Alat Tulis") tulis += tx.amount;
        else if (tx.category === "Mainan") mainan += tx.amount;
        else if (tx.category === "Tabungan") tabung += tx.amount;
      }
    });
  });
  
  const grandTotal = jajan + tulis + mainan + tabung;
  if (grandTotal === 0) {
    container.innerHTML = `<p class="text-center" style="font-size:10px; color:#cbd5e1; padding-top:40px;">Belum ada data pengeluaran kelas.</p>`;
    return;
  }
  
  // Math for donut strokes (2*pi*r, r=40 -> 251.2)
  const c = 251.2;
  const pJajan = (jajan / grandTotal);
  const pTulis = (tulis / grandTotal);
  const pMainan = (mainan / grandTotal);
  const pTabung = (tabung / grandTotal);
  
  const strokeJajan = pJajan * c;
  const strokeTulis = pTulis * c;
  const strokeMainan = pMainan * c;
  const strokeTabung = pTabung * c;
  
  const offJajan = 0;
  const offTulis = strokeJajan;
  const offMainan = strokeJajan + strokeTulis;
  const offTabung = strokeJajan + strokeTulis + strokeMainan;
  
  container.innerHTML = `
    <svg width="100%" height="100%" viewBox="0 0 310 145" xmlns="http://www.w3.org/2000/svg">
      <circle cx="90" cy="72" r="40" fill="transparent" stroke="#cbd5e1" stroke-width="14" />
      
      <!-- Jajan (Red) -->
      <circle cx="90" cy="72" r="40" fill="transparent" stroke="#ff5757" stroke-width="14" 
        stroke-dasharray="${strokeJajan} ${c - strokeJajan}" stroke-dashoffset="-${offJajan}" transform="rotate(-90 90 72)" />
      
      <!-- Tulis (Yellow) -->
      <circle cx="90" cy="72" r="40" fill="transparent" stroke="#ffde59" stroke-width="14" 
        stroke-dasharray="${strokeTulis} ${c - strokeTulis}" stroke-dashoffset="-${offTulis}" transform="rotate(-90 90 72)" />
      
      <!-- Mainan (Orange) -->
      <circle cx="90" cy="72" r="40" fill="transparent" stroke="#ff914d" stroke-width="14" 
        stroke-dasharray="${strokeMainan} ${c - strokeMainan}" stroke-dashoffset="-${offMainan}" transform="rotate(-90 90 72)" />
        
      <!-- Tabung (Green) -->
      <circle cx="90" cy="72" r="40" fill="transparent" stroke="#7ed957" stroke-width="14" 
        stroke-dasharray="${strokeTabung} ${c - strokeTabung}" stroke-dashoffset="-${offTabung}" transform="rotate(-90 90 72)" />
      
      <!-- Labels Legend -->
      <g transform="translate(160, 20)">
        <rect x="0" y="5" width="10" height="10" rx="3" fill="#ff5757" />
        <text x="18" y="14" font-family="Plus Jakarta Sans" font-size="9" font-weight="700" fill="#334155">Jajan (${Math.round(pJajan*100)}%)</text>
        
        <rect x="0" y="25" width="10" height="10" rx="3" fill="#ffde59" />
        <text x="18" y="34" font-family="Plus Jakarta Sans" font-size="9" font-weight="700" fill="#334155">Alat Tulis (${Math.round(pTulis*100)}%)</text>
        
        <rect x="0" y="45" width="10" height="10" rx="3" fill="#ff914d" />
        <text x="18" y="54" font-family="Plus Jakarta Sans" font-size="9" font-weight="700" fill="#334155">Mainan (${Math.round(pMainan*100)}%)</text>
        
        <rect x="0" y="65" width="10" height="10" rx="3" fill="#7ed957" />
        <text x="18" y="74" font-family="Plus Jakarta Sans" font-size="9" font-weight="700" fill="#334155">Tabungan (${Math.round(pTabung*100)}%)</text>
      </g>
    </svg>
  `;
}

// 2. Tab 2: Students monitoring Table
function renderGuruStudentsTable() {
  const students = getStudents();
  const body = document.getElementById("guru-students-table-body");
  body.innerHTML = "";
  
  students.forEach(s => {
    const qLen = s.quizzes.length;
    const lastQuiz = qLen > 0 ? `${s.quizzes[qLen - 1].score}%` : "Belum Kuis";
    
    const lastSim = s.simulations.length > 0;
    const cashierVal = lastSim ? (s.simulations[s.simulations.length - 1].isCorrect ? "✅ Ya" : "❌ Tidak") : "Belum Main";
    
    // Build badges thumbnails
    let bList = "";
    s.badges.forEach(bId => {
      const bMeta = BADGES_METADATA[bId];
      if (bMeta) {
        bList += `<span class="tbadge-item" title="${bMeta.name}: ${bMeta.desc}">${bMeta.icon}</span>`;
      }
    });
    
    body.innerHTML += `
      <tr>
        <td>
          <div class="litem-student">
            <span class="litem-avatar">${s.avatar}</span>
            <strong>${s.name}</strong>
          </div>
        </td>
        <td><strong style="color:var(--guru-primary);">${s.points.toLocaleString()} XP</strong></td>
        <td>
          <div class="tprogress-bar-group">
            <div class="tprogress-bar" title="Kenal Uang: ${s.progress.kenalUang}%">
              <div class="tprogress-fill tbg-kenal" style="width:${s.progress.kenalUang}%;"></div>
              <span class="tprogress-percent-tooltip">${s.progress.kenalUang}%</span>
            </div>
            <div class="tprogress-bar" title="Belanja Pintar: ${s.progress.belanjaPintar}%">
              <div class="tprogress-fill tbg-belanja" style="width:${s.progress.belanjaPintar}%;"></div>
              <span class="tprogress-percent-tooltip">${s.progress.belanjaPintar}%</span>
            </div>
            <div class="tprogress-bar" title="Kelola Uangku: ${s.progress.kelolaUang}%">
              <div class="tprogress-fill tbg-kelola" style="width:${s.progress.kelolaUang}%;"></div>
              <span class="tprogress-percent-tooltip">${s.progress.kelolaUang}%</span>
            </div>
          </div>
        </td>
        <td><strong>${lastQuiz}</strong></td>
        <td><strong>${cashierVal}</strong></td>
        <td>
          <div class="tbadge-group">${bList || '<span style="color:#94a3b8; font-size:10px;">Belum Ada</span>'}</div>
        </td>
        <td>
          <button class="btn-action-table" onclick="guruLoginAsStudent('${s.id}')">💻 Beralih Profil</button>
        </td>
      </tr>
    `;
  });
}

function filterStudentsTable() {
  const query = document.getElementById("student-search-input").value.toLowerCase();
  const rows = document.querySelectorAll("#guru-students-table-body tr");
  
  rows.forEach(row => {
    const name = row.querySelector("strong").textContent.toLowerCase();
    if (name.includes(query)) {
      row.style.display = "";
    } else {
      row.style.display = "none";
    }
  });
}

function guruLoginAsStudent(id) {
  STATE.currentStudentId = id;
  
  // Set dropdown indicator select
  const switcher = document.getElementById("student-selector");
  switcher.value = id;
  
  switchRole("siswa");
  goHome();
}

// 3. Tab 3: Upload Photo Gallery Verification
let activeGalleryFilter = "all";

function filterGallery(filterKey) {
  playClickSound();
  activeGalleryFilter = filterKey;
  
  // Highlight
  document.querySelectorAll(".gallery-filters .filter-btn").forEach(btn => btn.classList.remove("active"));
  document.getElementById(`btn-gallery-${filterKey.toLowerCase()}`).classList.add("active");
  
  renderGuruPhotoGallery();
}

function renderGuruPhotoGallery() {
  const students = getStudents();
  const grid = document.getElementById("guru-gallery-grid");
  grid.innerHTML = "";
  
  let allPhotos = [];
  
  // Gather uploads
  students.forEach(s => {
    s.uploads.forEach(up => {
      allPhotos.push({
        student: s,
        upload: up
      });
    });
  });
  
  // Sort chronologically
  allPhotos.sort((a, b) => b.upload.id.localeCompare(a.upload.id));
  
  // Filter counts
  const allCount = allPhotos.length;
  const pendingCount = allPhotos.filter(p => p.upload.status === "Pending").length;
  const approvedCount = allPhotos.filter(p => p.upload.status === "Disetujui").length;
  
  document.getElementById("btn-gallery-all").textContent = `Semua Foto (${allCount})`;
  document.getElementById("btn-gallery-pending").textContent = `Perlu Review (${pendingCount})`;
  document.getElementById("btn-gallery-approved").textContent = `Sudah Disetujui (${approvedCount})`;
  
  // Apply filtering
  if (activeGalleryFilter !== "all") {
    allPhotos = allPhotos.filter(p => p.upload.status === activeGalleryFilter);
  }
  
  if (allPhotos.length === 0) {
    grid.innerHTML = `<div class="card-full text-center" style="grid-column: 1/-1; padding: 40px; color:#94a3b8; font-weight:700;">Tidak ada foto dalam kategori filter ini.</div>`;
    return;
  }
  
  allPhotos.forEach(p => {
    const up = p.upload;
    const std = p.student;
    
    grid.innerHTML += `
      <div class="gallery-card">
        <div class="gallery-card-img-wrap">
          <img class="gallery-card-img" src="${up.imageUrl}" alt="${up.name}">
          <span class="gallery-card-badge gb-${up.status === 'Disetujui' ? 'approved' : 'pending'}">${up.status}</span>
        </div>
        <div class="gallery-card-body">
          <div>
            <div class="gallery-card-stud-info">
              <span class="gallery-card-avatar">${std.avatar}</span>
              <span class="gallery-card-stud-name">${std.name}</span>
            </div>
            <h5 class="gallery-card-title">${up.name}</h5>
            <div class="gallery-card-meta">
              <span class="gallery-card-price">Rp${up.price.toLocaleString()}</span>
              <span class="gallery-card-cat">${up.category === 'kebutuhan' ? '🎒 Kebutuhan' : '🧸 Keinginan'}</span>
            </div>
          </div>
          
          <div class="gallery-card-actions">
            ${up.status === 'Pending' ? `
              <button class="btn-gallery-action btn-approve" onclick="approveUploadedPhoto('${std.id}', '${up.id}')"> Setujui & Beri XP ✔</button>
            ` : `
              <span style="font-size:10px; color:#10b981; font-weight:bold; display:block; text-align:center; width:100%;">Terverifikasi Guru (Reward +150 XP diberikan)</span>
            `}
          </div>
        </div>
      </div>
    `;
  });
}

function approveUploadedPhoto(studentId, uploadId) {
  playCoinSound();
  const student = getStudents().find(s => s.id === studentId);
  const upload = student.uploads.find(up => up.id === uploadId);
  
  upload.status = "Disetujui";
  student.points += 150; // Give big reward XP for teacher approval!
  
  logClassActivity(studentId, `Guru menyetujui rencana belanja '${upload.name}' milik ${student.name}! (+150 XP)`);
  saveDB();
  
  renderGuruPhotoGallery();
}

// 4. Tab 4: Savings goals monitoring Table
function renderGuruSavingsTable() {
  const students = getStudents();
  const body = document.getElementById("guru-savings-table-body");
  body.innerHTML = "";
  
  students.forEach(s => {
    if (!s.savingsGoal || !s.savingsGoal.title) {
      body.innerHTML += `
        <tr>
          <td>
            <div class="litem-student">
              <span class="litem-avatar">${s.avatar}</span>
              <span>${s.name}</span>
            </div>
          </td>
          <td colspan="5" style="color:#94a3b8; font-style:italic; text-align:center;">Belum memiliki target menabung saat ini.</td>
        </tr>
      `;
      return;
    }
    
    const g = s.savingsGoal;
    const pct = Math.min(100, Math.round((g.current / g.target) * 100));
    const status = g.reached ? `<span class="wbadge wbadge-approved">TERCAPAI 🎉</span>` : `<span class="wbadge wbadge-pending">MENABUNG ⏱️</span>`;
    
    body.innerHTML += `
      <tr>
        <td>
          <div class="litem-student">
            <span class="litem-avatar">${s.avatar}</span>
            <strong>${s.name}</strong>
          </div>
        </td>
        <td><strong>${g.title}</strong></td>
        <td>Rp${g.target.toLocaleString()}</td>
        <td><strong>Rp${g.current.toLocaleString()}</strong></td>
        <td>
          <div class="tprogress-bar" style="width:100px;" title="${pct}% Terkumpul">
            <div class="tprogress-fill tbg-kelola" style="width:${pct}%;"></div>
            <span class="tprogress-percent-tooltip" style="color:#334155;">${pct}%</span>
          </div>
        </td>
        <td>${status}</td>
      </tr>
    `;
  });
}

// 5. Consolidated transaction logs
function renderGuruTransactionsTable() {
  const students = getStudents();
  const body = document.getElementById("guru-transactions-table-body");
  body.innerHTML = "";
  
  let allTxs = [];
  students.forEach(s => {
    s.ledger.forEach(tx => {
      allTxs.push({
        student: s,
        tx: tx
      });
    });
  });
  
  // Sort by date/id desc
  allTxs.sort((a, b) => b.tx.date.localeCompare(a.tx.date));
  
  if (allTxs.length === 0) {
    body.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#94a3b8; font-style:italic;">Belum ada riwayat transaksi keuangan kelas.</td></tr>`;
    return;
  }
  
  allTxs.slice(0, 15).forEach(item => {
    const s = item.student;
    const t = item.tx;
    const isInc = t.type === "income";
    
    body.innerHTML += `
      <tr>
        <td>
          <div class="litem-student">
            <span class="litem-avatar">${s.avatar}</span>
            <span>${s.name}</span>
          </div>
        </td>
        <td>${t.date}</td>
        <td><span class="wbadge wbadge-${isInc ? 'approved' : 'keinginan'}">${isInc ? 'Uang Masuk' : 'Uang Keluar'}</span></td>
        <td><strong style="color:${isInc ? '#10b981' : '#ef4444'};">${isInc ? '+' : '-'} Rp${t.amount.toLocaleString()}</strong></td>
        <td>${t.category}</td>
        <td>${t.description}</td>
      </tr>
    `;
  });
}

/* ==========================================================================
   12. CLASSROOM SIMULATOR ENGINE (WOW-FACTOR)
   ========================================================================== */
function startClassroomSimulation() {
  // Periodically triggers mock classroom events every 30 seconds to show Teacher Dashboard is alive in real-time!
  setInterval(() => {
    const students = getStudents();
    const otherStudents = students.filter(s => s.id !== STATE.currentStudentId);
    if (otherStudents.length === 0) return;
    
    // Choose random peer student
    const peer = otherStudents[Math.floor(Math.random() * otherStudents.length)];
    
    // Choose simulated action
    const actions = [
      {
        message: "menyelesaikan Kuis Kenal Uang dengan nilai sempurna 100!",
        run: () => {
          peer.quizzes.push({ date: new Date().toISOString().split('T')[0], score: 100 });
          peer.points += 100;
          if (!peer.badges.includes("badge-rupiah")) peer.badges.push("badge-rupiah");
          peer.progress.kenalUang = 100;
        }
      },
      {
        message: "menabung Rp10.000 ke celengan babi untuk targetnya!",
        run: () => {
          if (peer.savingsGoal) {
            peer.savingsGoal.current = Math.min(peer.savingsGoal.target, peer.savingsGoal.current + 10000);
            if (peer.savingsGoal.current >= peer.savingsGoal.target) peer.savingsGoal.reached = true;
          }
          peer.points += 20;
          peer.ledger.unshift({
            id: `tx-${Date.now()}`,
            date: new Date().toISOString().split('T')[0],
            type: "expense",
            amount: 10000,
            description: "Menabung Celengan Harian",
            category: "Tabungan"
          });
        }
      },
      {
        message: "mengunggah foto barang jajanan 'Camilan Manis' seharga Rp5.000 ke Keinginannya.",
        run: () => {
          peer.uploads.unshift({
            id: `up-${Date.now()}`,
            date: new Date().toISOString().split('T')[0],
            name: "Camilan Manis Cokelat",
            price: 5000,
            category: "keinginan",
            imageUrl: "./IMG-20260519-WA0015.jpg",
            status: "Pending"
          });
          peer.points += 20;
        }
      }
    ];
    
    const chosen = actions[Math.floor(Math.random() * actions.length)];
    chosen.run();
    
    // Log to Class activities
    logClassActivity(peer.id, `${peer.name} ${chosen.message}`);
    
    // Auto Refresh storage and dashboard
    saveDB();
    
  }, 35000); // 35 seconds interval
}

/* ==========================================================================
   13. EXPORTS & REPORTS COMPILATION (PDF & EXCEL GENERATION)
   ========================================================================== */

// 1. Export Data to clean CSV file (Excel)
function exportDataExcel() {
  playCoinSound();
  
  const students = getStudents();
  
  // Create CSV headers
  let csvContent = "\uFEFF"; // UTF-8 BOM so Excel opens with correct encoding
  csvContent += "ID Siswa,Nama Siswa,Total XP (Poin),Progres Kenal Uang (%),Progres Belanja Pintar (%),Progres Kelola Uang (%),Jumlah Lencana,Target Tabungan Barang,Nominal Target (Rp),Akumulasi Tabungan (Rp),Nilai Kuis Terakhir (%)\n";
  
  students.forEach(s => {
    const qLen = s.quizzes.length;
    const lastQuiz = qLen > 0 ? s.quizzes[qLen - 1].score : 0;
    
    const goalTitle = s.savingsGoal ? s.savingsGoal.title.replace(/,/g, ' ') : "Belum Ada";
    const goalTarget = s.savingsGoal ? s.savingsGoal.target : 0;
    const goalCurrent = s.savingsGoal ? s.savingsGoal.current : 0;
    
    csvContent += `"${s.id}","${s.name}",${s.points},${s.progress.kenalUang},${s.progress.belanjaPintar},${s.progress.kelolaUang},${s.badges.length},"${goalTitle}",${goalTarget},${goalCurrent},${lastQuiz}\n`;
  });
  
  // Trigger file download
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  
  link.setAttribute("href", url);
  link.setAttribute("download", `FinKita_Laporan_Kelas_3-A_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  
  link.click();
  document.body.removeChild(link);
}

// 2. Prepare hidden PRINT report and trigger window.print()
function updatePDFPrintReportData() {
  const students = getStudents();
  
  // 1. Set dates
  const curDateEls = document.querySelectorAll(".print-current-date");
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  const formattedDate = new Date().toLocaleDateString('id-ID', options);
  curDateEls.forEach(el => el.textContent = formattedDate);
  
  document.querySelector(".print-total-students").textContent = `${students.length} Siswa`;
  
  // 2. Class aggregates
  const totalXP = students.reduce((sum, s) => sum + s.points, 0);
  document.getElementById("print-val-total-xp").textContent = `${totalXP.toLocaleString()} XP`;
  
  let totalQuiz = 0;
  let qCount = 0;
  students.forEach(s => s.quizzes.forEach(q => { totalQuiz += q.score; qCount++; }));
  const avgQ = qCount > 0 ? Math.round(totalQuiz / qCount) : 0;
  document.getElementById("print-val-avg-quiz").textContent = `${avgQ}% / 100`;
  
  const totalSav = students.reduce((sum, s) => sum + (s.savingsGoal ? s.savingsGoal.current : 0), 0);
  document.getElementById("print-val-total-savings").textContent = `Rp${totalSav.toLocaleString()}`;
  
  let totalComp = 0;
  students.forEach(s => totalComp += (s.progress.kenalUang + s.progress.belanjaPintar + s.progress.kelolaUang) / 3);
  const avgC = Math.round(totalComp / students.length);
  document.getElementById("print-val-completion").textContent = `${avgC}%`;
  
  // 3. Students details table
  const tbody = document.getElementById("print-students-table-body");
  tbody.innerHTML = "";
  
  students.forEach(s => {
    const qLen = s.quizzes.length;
    const lQuiz = qLen > 0 ? `${s.quizzes[qLen - 1].score}%` : "-";
    const goalTitle = s.savingsGoal ? s.savingsGoal.title : "Belum Ada";
    const goalCurrent = s.savingsGoal ? `Rp${s.savingsGoal.current.toLocaleString()}` : "-";
    
    tbody.innerHTML += `
      <tr>
        <td><strong>${s.name}</strong></td>
        <td>${s.points.toLocaleString()} XP</td>
        <td>${s.progress.kenalUang}%</td>
        <td>${s.progress.belanjaPintar}%</td>
        <td>${s.progress.kelolaUang}%</td>
        <td>${lQuiz}</td>
        <td>${goalCurrent}</td>
        <td>${goalTitle}</td>
      </tr>
    `;
  });

  // 4. Uploads review table
  const upTbody = document.getElementById("print-uploads-table-body");
  upTbody.innerHTML = "";
  
  let uploadsList = [];
  students.forEach(s => s.uploads.forEach(up => uploadsList.push({ student: s, up: up })));
  
  if (uploadsList.length === 0) {
    upTbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">Belum ada berkas unggahan foto.</td></tr>`;
  } else {
    uploadsList.forEach(item => {
      upTbody.innerHTML += `
        <tr>
          <td>${item.student.name}</td>
          <td>${item.up.name}</td>
          <td>Rp${item.up.price.toLocaleString()}</td>
          <td>${item.up.category === 'kebutuhan' ? '🎒 Kebutuhan' : '🧸 Keinginan'}</td>
          <td>${item.up.date}</td>
          <td><strong>${item.up.status}</strong></td>
        </tr>
      `;
    });
  }
}

function exportDataPDF() {
  playCoinSound();
  
  // Auto refresh table before printing
  updatePDFPrintReportData();
  
  // Trigger system print dialogue box
  window.print();
}

/* ==========================================================================
   14. MOCK ACADEMIC DATA FEED INTERACTIVITY & SWITCHERS
   ========================================================================== */
function populateStudentSwitcher() {
  const select = document.getElementById("student-selector");
  if (!select) return;
  select.innerHTML = "";
  
  const students = getStudents();
  
  if (students.length === 0) {
    select.innerHTML = `<option value="">Belum ada siswa</option>`;
  } else {
    students.forEach(s => {
      const isSelected = s.id === STATE.currentStudentId ? 'selected' : '';
      select.innerHTML += `
        <option value="${s.id}" ${isSelected}>${s.avatar} &nbsp;${s.name}</option>
      `;
    });
  }
  
  // Listen switcher
  select.onchange = (e) => {
    STATE.currentStudentId = e.target.value;
    playCoinSound();
    
    // If inside student menu, refresh home
    if (STATE.activeRole === "siswa") {
      goHome();
    }
  };
}

// Reset seluruh data kembali ke kosongan
function resetDatabase() {
  if (!confirm("⚠️ Yakin ingin menghapus SEMUA data siswa dan aktivitas? Data tidak bisa dikembalikan!")) return;
  
  localStorage.removeItem("FINKITA_DATABASE");
  STATE.db = JSON.parse(JSON.stringify(window.INITIAL_DATABASE));
  STATE.currentStudentId = null;
  saveDB();
  backToGateway();
}

function setupEventListeners() {
  // Bind close on click overlay
  window.onclick = function(event) {
    if (event.target.classList.contains("modal-overlay")) {
      closeAllModals();
    }
  };
}
