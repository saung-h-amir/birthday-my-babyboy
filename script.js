(() => {
  // === 1. DECORATIONS: BUNTING / RUMBAI & FLOATING BALLOONS ===
  const palette = ["#a855f7", "#fbbf24", "#f43f5e", "#22d3ee", "#34d399", "#c084fc"];

  const buntingLayer = document.getElementById("buntingLayer");
  for (let i = 0; i < 18; i++) {
    const flag = document.createElement("span");
    flag.className = "bunting-flag";
    flag.style.setProperty("--flag-color", palette[i % palette.length]);
    flag.style.setProperty("--flag-speed", `${(2.9 + (i % 5) * 0.32).toFixed(2)}s`);
    flag.style.setProperty("--flag-sway", `${(3.6 + (i % 4) * 0.7).toFixed(1)}deg`);
    flag.style.animationDelay = `${-((i * 0.37) % 3.2).toFixed(2)}s`;
    buntingLayer.appendChild(flag);
  }

  const balloonsLayer = document.getElementById("balloonsLayer");
  for (let i = 0; i < 16; i++) {
    const balloon = document.createElement("span");
    balloon.className = "balloon";
    const scale = 0.68 + (i % 5) * 0.12;
    const duration = 12 + (i % 6) * 2.1 + (i % 2) * 0.9;
    const driftA = ((i % 2 === 0 ? 1 : -1) * (14 + (i % 4) * 7)).toFixed(0);
    const driftB = ((i % 2 === 0 ? -1 : 1) * (12 + ((i + 1) % 4) * 6)).toFixed(0);
    const driftC = ((i % 3 === 0 ? 1 : -1) * (8 + (i % 3) * 5)).toFixed(0);
    balloon.style.left = `${(i * 6.4 + 3) % 94}%`;
    balloon.style.setProperty("--b-color", palette[i % palette.length]);
    balloon.style.setProperty("--b-scale", scale.toFixed(2));
    balloon.style.setProperty("--b-opacity", (0.58 + (i % 4) * 0.1).toFixed(2));
    balloon.style.setProperty("--b-blur", scale < 0.8 ? "0.8px" : "0px");
    balloon.style.setProperty("--b-duration", `${duration.toFixed(1)}s`);
    balloon.style.setProperty("--b-rot", `${(3.2 + (i % 4) * 1.1).toFixed(1)}deg`);
    balloon.style.setProperty("--b-drift-a", `${driftA}px`);
    balloon.style.setProperty("--b-drift-b", `${driftB}px`);
    balloon.style.setProperty("--b-drift-c", `${driftC}px`);
    balloon.style.animationDelay = `${-(i * 1.55).toFixed(2)}s`;
    balloonsLayer.appendChild(balloon);
  }

  // === 2. CONFETTI & FIREWORKS CANVAS (TAP ANYWHERE FOR BURST) ===
  const canvas = document.getElementById("fxCanvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let canvasDpr = 1;
  let lastParticleFrame = performance.now();

  function resizeCanvas() {
    canvasDpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * canvasDpr);
    canvas.height = Math.floor(window.innerHeight * canvasDpr);
    ctx.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function spawnBurst(x, y, count = 48) {
    const shapes = ["ribbon", "rect", "circle", "spark"];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.48;
      const speed = 1.9 + Math.random() * 6.6;
      const shape = shapes[Math.floor(Math.random() * shapes.length)];
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (1.8 + Math.random() * 2.2),
        gravity: shape === "ribbon" ? 0.085 : 0.115,
        drag: shape === "ribbon" ? 0.976 : 0.984,
        size: shape === "spark" ? 3 + Math.random() * 3.5 : 5 + Math.random() * 6.5,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
        life: 0,
        maxLife: 58 + Math.random() * 44,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.18,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.08 + Math.random() * 0.11,
        sway: 0.25 + Math.random() * 0.55,
        shape
      });
    }
  }
  window.spawnBurst = spawnBurst;

  function updateParticles(now) {
    const dt = Math.min((now - lastParticleFrame) / 16.667, 2.2);
    lastParticleFrame = now;

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles = particles.filter((p) => p.life < p.maxLife && p.alpha > 0.015);

    for (const p of particles) {
      p.life += dt;
      p.wobble += p.wobbleSpeed * dt;
      p.vx = p.vx * Math.pow(p.drag, dt) + Math.sin(p.wobble) * p.sway * 0.05 * dt;
      p.vy = Math.min(p.vy * Math.pow(p.drag, dt) + p.gravity * dt, 4.6);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vRot * dt;

      const progress = p.life / p.maxLife;
      p.alpha = progress < 0.65 ? 1 : Math.max(0, 1 - (progress - 0.65) / 0.35);

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (p.shape === "ribbon") {
        const flip = Math.cos(p.wobble);
        ctx.scale(1, Math.max(0.28, Math.abs(flip)));
        ctx.fillRect(-p.size * 0.65, -p.size * 0.24, p.size * 1.3, p.size * 0.48);
      } else if (p.shape === "rect") {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      } else if (p.shape === "spark") {
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size * 0.35, -p.size * 0.35);
        ctx.lineTo(p.size, 0);
        ctx.lineTo(p.size * 0.35, p.size * 0.35);
        ctx.lineTo(0, p.size);
        ctx.lineTo(-p.size * 0.35, p.size * 0.35);
        ctx.lineTo(-p.size, 0);
        ctx.lineTo(-p.size * 0.35, -p.size * 0.35);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.44, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    requestAnimationFrame(updateParticles);
  }
  requestAnimationFrame(updateParticles);

  document.addEventListener("pointerdown", (e) => {
    if (document.body.classList.contains("mode-celebration")) {
      spawnBurst(e.clientX, e.clientY, 22);
    }
  });

  document.getElementById("confettiBurstBtn").addEventListener("click", () => {
    spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.35, 85);
  });

  // === 3. AUDIO CONTROLLER ("HONEYBEE" - OLIVIA RODRIGO) ===
  const bgMusic = document.getElementById("bgMusic");
  const audioDock = document.querySelector(".audio-dock");
  const audioToggleBtn = document.getElementById("audioToggleBtn");
  const audioStatusText = document.getElementById("audioStatusText");
  let isPlaying = false;

  async function playMusic() {
    try {
      await bgMusic.play();
      isPlaying = true;
      audioDock.classList.add("playing");
      audioStatusText.textContent = "Sedang diputar • Level 21 Vibes";
    } catch (_) {
      audioDock.classList.add("playing");
      audioStatusText.textContent = "Pasang assets/honeybee.mp3 buat suara";
    }
  }

  function pauseMusic() {
    bgMusic.pause();
    isPlaying = false;
    audioDock.classList.remove("playing");
    audioStatusText.textContent = "Dijeda • Tap buat putar lagi";
  }

  audioToggleBtn.addEventListener("click", () => {
    if (isPlaying) pauseMusic();
    else playMusic();

  bgMusic.addEventListener("ended", () => {
  bgMusic.currentTime = 0;
  bgMusic.play().catch(() => {});
});
  });

  // === 4. SAFE IMAGE LOADER FOR ALL SLOTS ===
  function mountPhotoSlots() {
    document.querySelectorAll(".photo-frame[data-src]").forEach((frame) => {
      const src = frame.getAttribute("data-src");
      const label = frame.getAttribute("data-label") || "Foto";
      const img = document.createElement("img");
      img.src = src;
      img.alt = `${label} — Joaz & Febi`;
      img.loading = "lazy";
      img.addEventListener("error", () => {
        frame.innerHTML = `<div class="photo-placeholder"><strong>${label}</strong><span>Taruh file di: ${src}</span></div>`;
      });
      frame.appendChild(img);
    });
  }
  mountPhotoSlots();

  // === 5. ACT 1: SHOT CLOCK & DODGING DECLINE BUTTON ===
  const shotClockEl = document.getElementById("shotClock");
  let clockSec = 24.0;
  setInterval(() => {
    clockSec -= 0.1;
    if (clockSec <= 0) clockSec = 24.0;
    shotClockEl.textContent = `${clockSec.toFixed(1)}s`;
  }, 100);

  const dodgeBtn = document.getElementById("dodgeDeclineBtn");
  const dodgeFeedback = document.getElementById("dodgeFeedback");
  const dodgeMessages = [
    "Pelanggaran! Traveling di hari ulang tahun sendiri nggak sah!",
    "Tombol Tolak sudah di-block oleh Febi Rianti 😎",
    "Eits, mau ke mana Sayang? Klik Terima Tantangan aja!",
    "Akses ditolak: umur 21 wajib dirayain!"
  ];
  let dodgeCount = 0;

  function moveDeclineButton() {
    const parent = dodgeBtn.parentElement.getBoundingClientRect();
    const maxX = Math.max(40, parent.width - 140);
    const randX = Math.floor(Math.random() * maxX);
    const randY = Math.floor((Math.random() - 0.5) * 28);
    dodgeBtn.style.position = "relative";
    dodgeBtn.style.left = `${randX}px`;
    dodgeBtn.style.top = `${randY}px`;
    dodgeFeedback.textContent = dodgeMessages[dodgeCount % dodgeMessages.length];
    dodgeCount++;
  }

  dodgeBtn.addEventListener("mouseenter", moveDeclineButton);
  dodgeBtn.addEventListener("click", (e) => {
    e.preventDefault();
    moveDeclineButton();
  });

  // Transition Act 1 -> Act 2
  const act1 = document.getElementById("act1");
  const act2 = document.getElementById("act2");
  document.getElementById("acceptUltimatumBtn").addEventListener("click", () => {
    playMusic();
    spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.4, 45);
    act1.classList.remove("active");
    act2.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // === 6. ACT 2 STAGE 1: FREE THROW MINI-GAME ===
  const throwBtn = document.getElementById("throwBallBtn");
  const powerFill = document.getElementById("powerFill");
  const basketball = document.getElementById("basketball");
  const shotCallout = document.getElementById("shotCallout");
  const rewardStage1 = document.getElementById("rewardStage1");
  const nextAfterStage1Btn = document.getElementById("nextAfterStage1Btn");

  let charging = false;
  let power = 0;
  let direction = 1;
  let chargeRaf = null;
  let chargeLastTime = 0;
  let stage1Cleared = false;

  function stepCharge(now) {
    if (!charging) return;
    const dt = Math.min((now - chargeLastTime) / 20, 2.5);
    chargeLastTime = now;
    power += direction * 3.2 * dt;
    if (power >= 100) { power = 100; direction = -1; }
    if (power <= 0) { power = 0; direction = 1; }
    powerFill.style.width = `${power}%`;
    chargeRaf = requestAnimationFrame(stepCharge);
  }

  function startCharge(e) {
    if (e && e.cancelable) e.preventDefault();
    if (stage1Cleared || charging) return;
    charging = true;
    shotCallout.textContent = "LEPASKAN DI ZONA HIJAU!";
    chargeLastTime = performance.now();
    cancelAnimationFrame(chargeRaf);
    chargeRaf = requestAnimationFrame(stepCharge);
  }

  function releaseShot() {
    if (!charging) return;
    charging = false;
    cancelAnimationFrame(chargeRaf);

    basketball.classList.remove("flying-swish", "flying-miss");
    void basketball.offsetWidth;

    const isSwish = power >= 58 && power <= 82;
    if (isSwish) {
      basketball.classList.add("flying-swish");
      shotCallout.textContent = "🏀 SWISH!! CLUTCH SHOT MASUK!";
      stage1Cleared = true;
      throwBtn.disabled = true;
      spawnBurst(window.innerWidth * 0.72, 220, 55);
      setTimeout(() => {
        rewardStage1.classList.remove("hidden");
        nextAfterStage1Btn.classList.remove("hidden");
      }, 650);
    } else {
      basketball.classList.add("flying-miss");
      shotCallout.textContent = power < 58 ? "Kurang tenaga! Coba lagi!" : "Terlalu keras! Pas di tengah hijau ya!";
      setTimeout(() => {
        power = 0;
        powerFill.style.width = "0%";
        basketball.classList.remove("flying-miss");
      }, 750);
    }
  }

  throwBtn.addEventListener("pointerdown", startCharge);
  window.addEventListener("pointerup", releaseShot);
  window.addEventListener("pointercancel", releaseShot);

  const stage1El = document.getElementById("stage1");
  const stage2El = document.getElementById("stage2");
  const stage3El = document.getElementById("stage3");
  const pill1 = document.getElementById("pillStage1");
  const pill2 = document.getElementById("pillStage2");
  const pill3 = document.getElementById("pillStage3");

  nextAfterStage1Btn.addEventListener("click", () => {
    pill1.classList.remove("active");
    pill1.classList.add("done");
    pill2.classList.add("active");
    stage1El.classList.remove("active");
    stage2El.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // === 7. ACT 2 STAGE 2: CONTRACT & MANDATORY PROMISES ===
  const readinessSlider = document.getElementById("readinessSlider");
  const readinessValue = document.getElementById("readinessValue");
  readinessSlider.addEventListener("input", () => {
    const val = Number(readinessSlider.value);
    const label = val >= 90 ? "MVP Level 21" : val >= 60 ? "Siap Banget" : "Lagi Pemanasan";
    readinessValue.textContent = `${val}% — ${label}`;
  });

  const promiseCheckboxes = Array.from(document.querySelectorAll(".mandatory-promise"));
  const submitPromisesBtn = document.getElementById("submitPromisesBtn");
  const promiseWarning = document.getElementById("promiseWarning");
  const rewardStage2 = document.getElementById("rewardStage2");

  function syncPromises() {
    const checkedCount = promiseCheckboxes.filter((cb) => cb.checked).length;
    const allChecked = checkedCount === promiseCheckboxes.length;
    submitPromisesBtn.disabled = !allChecked;
    if (allChecked) {
      promiseWarning.textContent = "Semua 4 janji sudah kamu centang! Sekarang sahkan kontrakmu.";
      promiseWarning.classList.add("ready");
    } else {
      promiseWarning.textContent = `Eits! Baru ${checkedCount}/${promiseCheckboxes.length} janji dicentang. Harus pilih semuanya biar bisa lanjut!`;
      promiseWarning.classList.remove("ready");
    }
  }

  promiseCheckboxes.forEach((cb) => cb.addEventListener("change", syncPromises));

  submitPromisesBtn.addEventListener("click", () => {
    if (submitPromisesBtn.disabled) return;
    rewardStage2.classList.remove("hidden");
    submitPromisesBtn.disabled = true;
    spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.5, 36);
  });

  document.getElementById("goToStage3Btn").addEventListener("click", () => {
    pill2.classList.remove("active");
    pill2.classList.add("done");
    pill3.classList.add("active");
    stage2El.classList.remove("active");
    stage3El.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // === 8. ACT 2 STAGE 3: 3 IRL QUESTIONS QUIZ ===
  const quizData = [
    {
      q: "1. Kamu paling sering nguap apa kentut?",
      options: ["Nguap", "Kentut", "Sama-sama aja"],
      correct: "Nguap",
      rightMsg: "Bener banget! Paling sering dan paling khas ya nguap!",
      wrongMsg: "Heh, ngaku aja—yang paling sering dan ikonik tetep NGUAP!"
    },
    {
      q: "2. Kamu lebih suka basket atau aku?",
      options: ["Basket", "Aku", "Pilih dua-duanya (tapi tetap utamain kamu)"],
      correct: "Aku",
      rightMsg: "Nah gitu dong! Jawaban paling tepat ya AKU ❤️",
      wrongMsg: "Pelanggaran! Ring basket nggak bisa ngurusin kamu pas sakit—pilih AKU!"
    },
    {
      q: "3. Kita kapan terakhir ke Blok M?",
      options: ["Pas hujan deras", "Pas kita pakai baju merah-merah", "Pas lupa tanggal"],
      correct: "Pas kita pakai baju merah-merah",
      rightMsg: "Ingatan tajam! Terakhir ke Blok M pas kita pakai baju merah-merah!",
      wrongMsg: "Coba ingat lagi deh, Blok M terakhir itu pas kita pakai baju merah-merah!"
    }
  ];

  const quizContainer = document.getElementById("quizContainer");
  const rewardStage3 = document.getElementById("rewardStage3");
  const solvedSet = new Set();

  quizData.forEach((item, idx) => {
    const card = document.createElement("div");
    card.className = "quiz-card";

    const qEl = document.createElement("p");
    qEl.className = "quiz-q";
    qEl.textContent = item.q;

    const optWrap = document.createElement("div");
    optWrap.className = "quiz-options";

    const fbEl = document.createElement("p");
    fbEl.className = "quiz-feedback";

    item.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-opt-btn";
      btn.textContent = opt;
      btn.addEventListener("click", () => {
        if (opt === item.correct) {
          optWrap.querySelectorAll(".quiz-opt-btn").forEach((b) => b.classList.remove("correct"));
          btn.classList.add("correct");
          fbEl.textContent = item.rightMsg;
          solvedSet.add(idx);
          if (solvedSet.size === quizData.length) {
            rewardStage3.classList.remove("hidden");
            spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.45, 50);
          }
        } else {
          fbEl.textContent = item.wrongMsg;
        }
      });
      optWrap.appendChild(btn);
    });

    card.appendChild(qEl);
    card.appendChild(optWrap);
    card.appendChild(fbEl);
    quizContainer.appendChild(card);
  });

  // Unlock Full Celebration Suite (Smooth Opening Transition -> Sequential Flow)
  const celebrationSuite = document.getElementById("celebrationSuite");
  const unlockCelebrationBtn = document.getElementById("unlockCelebrationBtn");
  const unlockOverlay = document.getElementById("celebrationUnlockOverlay");
  const enterCelebrationNowBtn = document.getElementById("enterCelebrationNowBtn");
  const celebrationIntroEl = document.getElementById("celebrationIntro");
  let unlockTimer = null;
  let celebrationOpened = false;

  function finishCelebrationTransition() {
    clearTimeout(unlockTimer);
    if (!unlockOverlay || unlockOverlay.classList.contains("hidden") || unlockOverlay.classList.contains("leaving")) return;
    unlockOverlay.classList.add("leaving");
    unlockOverlay.classList.remove("visible");
    setTimeout(() => {
      unlockOverlay.classList.add("hidden");
      unlockOverlay.classList.remove("leaving");
      if (celebrationIntroEl) {
        celebrationIntroEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.25, 65);
    }, 420);
  }

  if (enterCelebrationNowBtn) {
    enterCelebrationNowBtn.addEventListener("click", finishCelebrationTransition);
  }

  unlockCelebrationBtn.addEventListener("click", () => {
    if (celebrationOpened) {
      if (celebrationIntroEl) celebrationIntroEl.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    celebrationOpened = true;
    unlockCelebrationBtn.disabled = true;

    pill3.classList.remove("active");
    pill3.classList.add("done");
    document.body.classList.remove("mode-lock");
    document.body.classList.add("mode-celebration");

    celebrationSuite.classList.remove("hidden");
    requestAnimationFrame(() => {
      celebrationSuite.classList.add("suite-visible");
    });

    playMusic();
    if (typeof window.playFestiveFireworkSound === "function") {
      window.playFestiveFireworkSound();
    }

    spawnBurst(window.innerWidth * 0.28, window.innerHeight * 0.35, 78);
    spawnBurst(window.innerWidth * 0.72, window.innerHeight * 0.35, 78);
    setTimeout(() => spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.24, 64), 280);

    if (unlockOverlay) {
      unlockOverlay.classList.remove("hidden", "leaving");
      requestAnimationFrame(() => {
        unlockOverlay.classList.add("visible");
      });
      if (celebrationIntroEl) {
        celebrationIntroEl.scrollIntoView({ behavior: "auto", block: "start" });
      }
      unlockTimer = setTimeout(finishCelebrationTransition, 1850);
    } else if (celebrationIntroEl) {
      celebrationIntroEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  // === 9. ACT 5: JD-STYLE SNEAKER DROP (8 SHOES) ===
  const sneakers = [
    { id: 1, name: "Court Dunk Low 'Obsidian Gold'", cat: "court", img: "assets/shoe-1.jpg", note: "Cocok buat melangkah penuh percaya diri di usia 21." },
    { id: 2, name: "Air Clutch High 'Crimson Pulse'", cat: "court", img: "assets/shoe-2.jpg", note: "Energi lapangan yang nge-gas terus." },
    { id: 3, name: "Blok M Runner 'Violet Night'", cat: "daily", img: "assets/shoe-3.jpg", note: "Nyaman buat jalan santai sore di Blok M." },
    { id: 4, name: "Retro Pivot 'Pure Crisp'", cat: "court", img: "assets/shoe-4.jpg", note: "Rapi dan bersih—persis kayak style yang aku suka." },
    { id: 5, name: "Street Tempo 'Shadow Mint'", cat: "daily", img: "assets/shoe-5.jpg", note: "Santai, modern, dan gampang dipaduin." },
    { id: 6, name: "Overtime Max 'Royal Gold'", cat: "court", img: "assets/shoe-6.jpg", note: "Simbol naik level ke Level 21." },
    { id: 7, name: "Es Pisang Ijo Walk 'Emerald'", cat: "daily", img: "assets/shoe-7.jpg", note: "Enak dipakai pas lagi hunting kuliner favorit." },
    { id: 8, name: "MVP Finale 'Electric Noir'", cat: "daily", img: "assets/shoe-8.jpg", note: "Penutup lineup simulasi JD buat Sayangku." }
  ];

  const sneakerGrid = document.getElementById("sneakerGrid");
  const bagCountEl = document.getElementById("bagCount");
  const bagNamesEl = document.getElementById("bagNames");
  const selectedShoes = new Set();

  function updateBagUI() {
    bagCountEl.textContent = String(selectedShoes.size);
    if (selectedShoes.size === 0) {
      bagNamesEl.textContent = "Belum ada sepatu dipilih";
    } else {
      const names = sneakers.filter((s) => selectedShoes.has(s.id)).map((s) => s.name);
      bagNamesEl.textContent = names.join(", ");
    }
  }

  function renderSneakers(filter = "all", animate = true) {
    sneakerGrid.innerHTML = "";
    sneakers
      .filter((s) => filter === "all" || s.cat === filter)
      .forEach((shoe, idx) => {
        const card = document.createElement("article");
        card.className = "sneaker-card";
        if (animate) {
          card.style.animationDelay = `${Math.min(idx * 35, 220)}ms`;
        } else {
          card.style.animation = "none";
        }

        const topWrap = document.createElement("div");
        const tag = document.createElement("span");
        tag.className = "sneaker-tag";
        tag.textContent = shoe.cat === "court" ? "COURT READY" : "DAILY HEAT";

        const frame = document.createElement("div");
        frame.className = "photo-frame";
        frame.style.margin = "8px 0";
        const img = document.createElement("img");
        img.src = shoe.img;
        img.alt = shoe.name;
        img.loading = "lazy";
        img.addEventListener("error", () => {
          frame.innerHTML = `<div class="photo-placeholder"><strong>${shoe.name}</strong><span>Taruh file di: ${shoe.img}</span></div>`;
        });
        frame.appendChild(img);

        const title = document.createElement("h4");
        title.className = "sneaker-title";
        title.textContent = shoe.name;

        const note = document.createElement("p");
        note.className = "sneaker-note";
        note.textContent = shoe.note;

        topWrap.appendChild(tag);
        topWrap.appendChild(frame);
        topWrap.appendChild(title);
        topWrap.appendChild(note);

        const btn = document.createElement("button");
        btn.type = "button";
        const isPicked = selectedShoes.has(shoe.id);
        btn.className = `bag-toggle-btn ${isPicked ? "selected" : ""}`;
        btn.textContent = isPicked ? "✓ Dipilih di Bag" : "+ Add to Bag";
        btn.addEventListener("click", () => {
          if (selectedShoes.has(shoe.id)) selectedShoes.delete(shoe.id);
          else selectedShoes.add(shoe.id);
          const nowPicked = selectedShoes.has(shoe.id);
          btn.classList.toggle("selected", nowPicked);
          btn.textContent = nowPicked ? "✓ Dipilih di Bag" : "+ Add to Bag";
          updateBagUI();
        });

        card.appendChild(topWrap);
        card.appendChild(btn);
        sneakerGrid.appendChild(card);
      });
  }
  renderSneakers("all");

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderSneakers(btn.getAttribute("data-filter"), true);
    });
  });

  // === 10. ACT 6: BIRTHDAY CAKE & MIC BLOW ===
  const candleFlame = document.getElementById("candleFlame");
  const cakeStatus = document.getElementById("cakeStatus");
  const blowCandleBtn = document.getElementById("blowCandleBtn");
  const relightCandleBtn = document.getElementById("relightCandleBtn");
  const micBlowBtn = document.getElementById("micBlowBtn");

  function extinguishCandle() {
    if (!candleFlame.classList.contains("lit")) return;
    candleFlame.classList.remove("lit");
    cakeStatus.textContent = "Wuuush! Lilin mati—semoga semua doa & harapan kamu di umur 21 dikabulin!";
    relightCandleBtn.classList.remove("hidden");
    spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.4, 95);
  }

  blowCandleBtn.addEventListener("click", extinguishCandle);
  candleFlame.addEventListener("click", extinguishCandle);

  relightCandleBtn.addEventListener("click", () => {
    candleFlame.classList.add("lit");
    cakeStatus.textContent = "Lilin dinyalain lagi! Buat satu permohonan lagi, Sayang.";
    relightCandleBtn.classList.add("hidden");
  });

  micBlowBtn.addEventListener("click", async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      extinguishCandle();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const src = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      cakeStatus.textContent = "🎙️ Tiup mic-nya sekarang ya, Sayang...";

      let checks = 0;
      const interval = setInterval(() => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        checks++;
        if (avg > 48 || checks > 55) {
          clearInterval(interval);
          stream.getTracks().forEach((t) => t.stop());
          extinguishCandle();
        }
      }, 90);
    } catch (_) {
      extinguishCandle();
    }
  });

  // === 11. ACT 6: 21 REASONS WHY I LOVE YOU ===
  const reasons21 = [
    "Orangnya rapi—beda banget dari cowok-cowok lain yang sering asal.",
    "Wanginya selalu bikin nyaman dan gampang banget keinget.",
    "Tinggi kamu bikin aku ngerasa aman pas jalan di sampingmu.",
    "Cara kamu berbicara itu punya ciri khas sendiri yang bikin betah dengerin.",
    "Apalagi pas kamu manggil 'sayang'—efeknya langsung bikin luluh.",
    "Kamu jago nge-handle hal-hal yang nggak aku bisa, termasuk urusan tugas kuliah.",
    "Aku suka banget saat kamu ngusahain aku dengan tulus.",
    "Pelukan kamu selalu jadi tempat pulang paling hangat.",
    "Compliment dari kamu sering bikin hariku yang biasa aja jadi cerah.",
    "Validasi dari kamu bikin aku ngerasa cukup dan dihargai.",
    "Kamu pernah jagain aku banget pas kita camping di gunung.",
    "Kamu setia ngurusin aku waktu aku lagi sakit.",
    "Kita punya cerita awal yang berkesan banget sejak 6 November 2025.",
    "Nge-date di Blok M bareng kamu selalu punya rasa yang spesial.",
    "Makan Es Pisang Ijo bareng kamu rasanya selalu double nikmat.",
    "Cara kamu ketawa dan ngobrol bikin waktu jalan nggak kerasa.",
    "Di balik sisi jahil atau tengilmu, ada hati yang peduli.",
    "Kamu punya semangat buat tumbuh dan jadi versi lebih baik.",
    "Tiap momen bersamamu selalu nyisain kenangan yang pengen aku simpan.",
    "Karena ini pertama kalinya aku ngerayain ulang tahun cowok, dan kamu bikin aku ngerasa glad.",
    "Sederhananya: karena kamu adalah Joaz, dan aku sayang kamu."
  ];

  let reasonIndex = 0;
  let reasonSwitchTimer = null;
  const reasonText = document.getElementById("reasonText");
  const reasonCounter = document.getElementById("reasonCounter");

  function renderReason(animate = false) {
    clearTimeout(reasonSwitchTimer);
    if (!animate) {
      reasonText.textContent = `“${reasons21[reasonIndex]}”`;
      reasonCounter.textContent = `Alasan ${reasonIndex + 1} / ${reasons21.length}`;
      return;
    }
    reasonText.classList.add("is-switching");
    reasonSwitchTimer = setTimeout(() => {
      reasonText.textContent = `“${reasons21[reasonIndex]}”`;
      reasonCounter.textContent = `Alasan ${reasonIndex + 1} / ${reasons21.length}`;
      reasonText.classList.remove("is-switching");
    }, 150);
  }
  renderReason(false);

  document.getElementById("prevReasonBtn").addEventListener("click", () => {
    reasonIndex = (reasonIndex - 1 + reasons21.length) % reasons21.length;
    renderReason(true);
  });

  document.getElementById("nextReasonBtn").addEventListener("click", () => {
    reasonIndex = (reasonIndex + 1) % reasons21.length;
    renderReason(true);
  });

  document.getElementById("randomReasonBtn").addEventListener("click", () => {
    reasonIndex = Math.floor(Math.random() * reasons21.length);
    renderReason(true);
  });

  // === 12. SECRET LOCKER & VOUCHERS ===
  document.getElementById("openSecretLockerBtn").addEventListener("click", () => {
    document.getElementById("vouchersPanel").classList.toggle("hidden");
    spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.6, 40);
  });

  document.querySelectorAll(".claim-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.classList.toggle("claimed");
      btn.textContent = btn.classList.contains("claimed") ? "✓ Sudah Diklaim!" : "Klaim Kupon";
    });
  });

  // === 13. FINAL RATING FROM JOAZ ===
  let selectedStar = 0;
  let selectedReaction = "";
  const starBtns = Array.from(document.querySelectorAll(".star-btn"));
  const chipBtns = Array.from(document.querySelectorAll(".chip-btn"));
  const ratingSummary = document.getElementById("ratingSummary");

  function refreshRatingSummary() {
    if (!selectedStar && !selectedReaction) return;
    const starLabel = selectedStar ? `${selectedStar}/5 Bintang` : "Belum pilih bintang";
    const reactLabel = selectedReaction ? ` • "${selectedReaction}"` : "";
    ratingSummary.textContent = `Rating dari Sayang: ${starLabel}${reactLabel} — Makasih udah ngerayain Level 21 bareng Fe!`;
  }

  starBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedStar = Number(btn.getAttribute("data-rating"));
      starBtns.forEach((s) => {
        s.classList.toggle("active", Number(s.getAttribute("data-rating")) <= selectedStar);
      });
      refreshRatingSummary();
      spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.7, 32);
    });
  });

  chipBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      chipBtns.forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      selectedReaction = btn.getAttribute("data-reaction") || "";
      refreshRatingSummary();
    });
  });

  
})();


(() => {
  // === FESTIVE FIREWORK & CONFETTI SOUND (WEB AUDIO API) ===
  let sharedFireworkCtx = null;

  function playFestiveFireworkSound() {
  const baseAudio = document.getElementById("fireworkAudio");
  if (baseAudio && baseAudio.getAttribute("src")) {
    const sfx = baseAudio.cloneNode();
    sfx.volume = 0.65;
    sfx.play().catch(() => {});
    return;
  }

  // Fallback kalau file audio belum tersedia
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const actx = new AudioCtx();

  [0, 0.15, 0.31].forEach((offset, idx) => {
    const start = actx.currentTime + offset;
    const len = Math.floor(actx.sampleRate * 0.22);
    const buf = actx.createBuffer(1, len, actx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (actx.sampleRate * 0.06));
    }
    const src = actx.createBufferSource();
    src.buffer = buf;

    const filter = actx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(950 + idx * 420, start);
    filter.Q.setValueAtTime(1.2, start);

    const gain = actx.createGain();
    gain.gain.setValueAtTime(0.28, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(actx.destination);
    src.start(start);
  });
}
  window.playFestiveFireworkSound = playFestiveFireworkSound;

  function triggerBurstSafe(x = window.innerWidth * 0.5, y = window.innerHeight * 0.4, count = 80) {
    if (typeof window.spawnBurst === "function") {
      window.spawnBurst(x, y, count);
    }
  }

  // === BIG CAKE CANDLE BLOW ===
  const bigFlame = document.getElementById("bigCandleFlame");
  const bigBlowBtn = document.getElementById("bigBlowBtn");
  const bigMicBtn = document.getElementById("bigMicBtn");
  const bigRelightBtn = document.getElementById("bigRelightBtn");
  const bigCakeMessage = document.getElementById("bigCakeMessage");

  function blowBigCakeCandle() {
    if (!bigFlame || !bigFlame.classList.contains("lit")) return;
    bigFlame.classList.remove("lit");
    bigCakeMessage.textContent =
      "🎉 Horeee! Lilin besar Level 21 berhasil ditiup! Semoga semua doa & harapanmu terkabul, Sayangku!";
    bigRelightBtn.classList.remove("hidden");
    playFestiveFireworkSound();
    triggerBurstSafe(window.innerWidth * 0.42, window.innerHeight * 0.35, 105);
    triggerBurstSafe(window.innerWidth * 0.68, window.innerHeight * 0.35, 105);
  }

  if (bigBlowBtn) bigBlowBtn.addEventListener("click", blowBigCakeCandle);
  if (bigFlame) bigFlame.addEventListener("click", blowBigCakeCandle);
  if (bigRelightBtn) {
    bigRelightBtn.addEventListener("click", () => {
      bigFlame.classList.add("lit");
      bigRelightBtn.classList.add("hidden");
      bigCakeMessage.textContent = "Lilin dinyalain lagi! Buat satu permohonan lagi ya, Sayang.";
    });
  }
  if (bigMicBtn) {
    bigMicBtn.addEventListener("click", async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        blowBigCakeCandle();
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const actx = new (window.AudioContext || window.webkitAudioContext)();
        const src = actx.createMediaStreamSource(stream);
        const analyser = actx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        bigCakeMessage.textContent = "🎙️ Tiup mic-nya sekarang ya, Sayang...";
        let checks = 0;
        const iv = setInterval(() => {
          analyser.getByteFrequencyData(data);
          const avg = data.reduce((a, b) => a + b, 0) / data.length;
          checks++;
          if (avg > 48 || checks > 55) {
            clearInterval(iv);
            stream.getTracks().forEach((t) => t.stop());
            blowBigCakeCandle();
          }
        }, 90);
      } catch (_) {
        blowBigCakeCandle();
      }
    });
  }

  // === GAME #01: 3-POINT SHOOTOUT ===
  const g1StartBtn = document.getElementById("g1StartBtn");
  const g1ShootBtn = document.getElementById("g1ShootBtn");
  const g1Marker = document.getElementById("g1Marker");
  const g1Track = g1Marker ? g1Marker.parentElement : null;
  const g1TimerEl = document.getElementById("g1Timer");
  const g1ScoreEl = document.getElementById("g1Score");
  const g1StatusEl = document.getElementById("g1Status");

  let g1Active = false;
  let g1Pos = 0;
  let g1Dir = 1;
  let g1Pts = 0;
  let g1TimeLeft = 12.0;
  let g1MoveRaf = null;
  let g1LastTime = 0;
  let g1ClockIv = null;

  function stepGame1(now) {
    if (!g1Active) return;
    const dt = Math.min((now - g1LastTime) / 20, 2.5);
    g1LastTime = now;
    g1Pos += g1Dir * 2.8 * dt;
    if (g1Pos >= 95) { g1Pos = 95; g1Dir = -1; }
    if (g1Pos <= 0) { g1Pos = 0; g1Dir = 1; }
    g1Marker.style.left = `${g1Pos}%`;
    g1MoveRaf = requestAnimationFrame(stepGame1);
  }

  function stopGame1() {
    g1Active = false;
    cancelAnimationFrame(g1MoveRaf);
    clearInterval(g1ClockIv);
    if (g1ShootBtn) g1ShootBtn.disabled = true;
    if (g1StartBtn) g1StartBtn.disabled = false;
  }

  if (g1StartBtn) {
    g1StartBtn.addEventListener("click", () => {
      stopGame1();
      g1Active = true;
      g1Pts = 0;
      g1TimeLeft = 12.0;
      g1ScoreEl.textContent = "Skor: 0 / 3 PTS";
      g1TimerEl.textContent = "Waktu: 12.0s";
      g1StatusEl.textContent = "Arahkan tembakan pas di zona hijau!";
      g1ShootBtn.disabled = false;
      g1StartBtn.disabled = true;

      g1LastTime = performance.now();
      g1MoveRaf = requestAnimationFrame(stepGame1);

      g1ClockIv = setInterval(() => {
        g1TimeLeft -= 0.1;
        if (g1TimeLeft <= 0) {
          g1TimerEl.textContent = "Waktu: 0.0s";
          stopGame1();
          g1StatusEl.textContent = "Buzzer bunyi! Tenang, aku tetep setia dampingin kamu—klik Mulai Shootout buat coba lagi!";
        } else {
          g1TimerEl.textContent = `Waktu: ${g1TimeLeft.toFixed(1)}s`;
        }
      }, 100);
    });
  }

  if (g1ShootBtn) {
    g1ShootBtn.addEventListener("click", () => {
      if (!g1Active) return;
      if (g1Pos >= 38 && g1Pos <= 58) {
        g1Pts++;
        g1ScoreEl.textContent = `Skor: ${g1Pts} / 3 PTS`;
        if (g1Track) {
          g1Track.classList.add("hit-flash");
          setTimeout(() => g1Track.classList.remove("hit-flash"), 340);
        }
        playFestiveFireworkSound();
        triggerBurstSafe(window.innerWidth * 0.5, 260, 45);
        if (g1Pts >= 3) {
          stopGame1();
          g1StatusEl.textContent = "🏀 3-POINT SHOOTOUT CLEAR! MVP Level 21 emang beda!";
        } else {
          g1StatusEl.textContent = `Mantap! Masuk ${g1Pts}/3—sikat sisanya!`;
        }
      } else {
        g1StatusEl.textContent = "Meleset dikit! Coba lepas pas marker di tengah zona hijau!";
      }
    });
  }

  // === GAME #02: DEFUSE THE DRAMA BOMB ===
  const g2TimerEl = document.getElementById("g2Timer");
  const g2StatusEl = document.getElementById("g2Status");
  const g2ResetBtn = document.getElementById("g2ResetBtn");
  const g2Btns = Array.from(document.querySelectorAll(".bomb-btn"));

  let g2Fuse = 8.0;
  let g2Solved = false;
  let g2Iv = null;

  function startBombTimer() {
    clearInterval(g2Iv);
    g2Fuse = 8.0;
    g2Solved = false;
    g2TimerEl.textContent = "Fuse: 8.0s";
    g2Btns.forEach((b) => {
      b.disabled = false;
      b.classList.remove("safe-win");
    });

    g2Iv = setInterval(() => {
      if (g2Solved) { clearInterval(g2Iv); return; }
      g2Fuse -= 0.1;
      if (g2Fuse <= 0) {
        clearInterval(g2Iv);
        g2TimerEl.textContent = "Fuse: 0.0s";
        g2StatusEl.textContent = "💥 Drama bomb meledak! Klik Reset Bom lalu pilih reaksi yang paling dewasa ya.";
      } else {
        g2TimerEl.textContent = `Fuse: ${g2Fuse.toFixed(1)}s`;
      }
    }, 100);
  }

  g2Btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (g2Solved) return;
      if (btn.getAttribute("data-safe") === "true") {
        g2Solved = true;
        clearInterval(g2Iv);
        btn.classList.add("safe-win");
        g2Btns.forEach((b) => (b.disabled = true));
        g2StatusEl.textContent = "✅ Bom berhasil dijinakin! Komunikasi & bujukan sayang selalu menang lawan kata putus.";
        playFestiveFireworkSound();
        triggerBurstSafe(window.innerWidth * 0.5, window.innerHeight * 0.45, 65);
      } else {
        btn.classList.remove("wrong-shake");
        void btn.offsetWidth;
        btn.classList.add("wrong-shake");
        g2StatusEl.textContent = "❌ Pilihan berisiko drama! Coba opsi yang paling bikin adem hubungan.";
      }
    });
  });

  if (g2ResetBtn) g2ResetBtn.addEventListener("click", startBombTimer);
  startBombTimer();

  // === GAME #03: TAP FRENZY OVERDRIVE ===
  const g3Fill = document.getElementById("g3Fill");
  const g3Percent = document.getElementById("g3Percent");
  const g3TapBtn = document.getElementById("g3TapBtn");
  const g3ResetBtn = document.getElementById("g3ResetBtn");
  const g3Status = document.getElementById("g3Status");
  let g3Val = 0;

  if (g3TapBtn) {
    g3TapBtn.addEventListener("click", (e) => {
      if (g3Val >= 100) return;
      g3Val = Math.min(100, g3Val + 7);
      g3Fill.style.width = `${g3Val}%`;
      g3Percent.textContent = `${g3Val}%`;
      triggerBurstSafe(e.clientX || window.innerWidth * 0.5, e.clientY || window.innerHeight * 0.5, 16);

      if (g3Val >= 100) {
        g3Status.textContent = "⚡ BIRTHDAY OVERDRIVE 100%! Energi Level 21 meledak penuh!";
        playFestiveFireworkSound();
        triggerBurstSafe(window.innerWidth * 0.5, window.innerHeight * 0.35, 100);
      }
    });
  }

  if (g3ResetBtn) {
    g3ResetBtn.addEventListener("click", () => {
      g3Val = 0;
      g3Fill.style.width = "0%";
      g3Percent.textContent = "0%";
      g3Status.textContent = "Gas tap terus sampai 100%!";
    });
  }

  // === GAME #04: STEAL & FAST BREAK (REFLEX TAP) ===
  const g4Arena = document.getElementById("g4Arena");
  const g4BallBtn = document.getElementById("g4BallBtn");
  const g4StartBtn = document.getElementById("g4StartBtn");
  const g4ScoreEl = document.getElementById("g4Score");
  const g4StatusEl = document.getElementById("g4Status");
  const G4_DWELL_MS = 1750;
  let g4Steals = 0;
  let g4MoveTimer = null;
  let g4CatchTimeout = null;
  let g4Catching = false;
  let g4LastPos = { x: -1, y: -1 };

  function moveReflexBall() {
    if (!g4Arena || !g4BallBtn) return;
    const maxW = Math.max(24, g4Arena.clientWidth - 66);
    const maxH = Math.max(24, g4Arena.clientHeight - 66);
    let nextX = Math.floor(12 + Math.random() * (maxW - 12));
    let nextY = Math.floor(12 + Math.random() * (maxH - 12));

    if (g4LastPos.x >= 0) {
      for (let attempt = 0; attempt < 5; attempt++) {
        const dx = nextX - g4LastPos.x;
        const dy = nextY - g4LastPos.y;
        if (Math.hypot(dx, dy) >= 54) break;
        nextX = Math.floor(12 + Math.random() * (maxW - 12));
        nextY = Math.floor(12 + Math.random() * (maxH - 12));
      }
    }

    g4LastPos = { x: nextX, y: nextY };
    g4BallBtn.style.left = `${nextX}px`;
    g4BallBtn.style.top = `${nextY}px`;
  }

  function spawnCatchFloat(x, y, stealsCount) {
    if (!g4Arena) return;
    const tag = document.createElement("span");
    tag.className = "reflex-catch-float";
    tag.textContent = `+1 STEAL! (${stealsCount}/5)`;
    tag.style.left = `${x}px`;
    tag.style.top = `${y}px`;
    g4Arena.appendChild(tag);
    setTimeout(() => tag.remove(), 680);
  }

  if (g4StartBtn) {
    g4StartBtn.addEventListener("click", () => {
      clearInterval(g4MoveTimer);
      clearTimeout(g4CatchTimeout);
      g4Catching = false;
      g4Steals = 0;
      g4LastPos = { x: -1, y: -1 };
      g4ScoreEl.textContent = "Steals: 0 / 5";
      g4StartBtn.classList.add("hidden");
      g4BallBtn.classList.remove("hidden", "caught-pop");
      moveReflexBall();
      g4MoveTimer = setInterval(moveReflexBall, G4_DWELL_MS);
      g4StatusEl.textContent = "Tangkap bolanya 5 kali! (Bola diam ±1,75 detik tiap posisi)";
    });
  }

  if (g4BallBtn) {
    g4BallBtn.addEventListener("click", (e) => {
      if (g4Catching || g4Steals >= 5) return;
      g4Catching = true;
      clearInterval(g4MoveTimer);
      clearTimeout(g4CatchTimeout);

      g4Steals++;
      g4ScoreEl.textContent = `Steals: ${g4Steals} / 5`;
      g4ScoreEl.classList.remove("score-pop");
      void g4ScoreEl.offsetWidth;
      g4ScoreEl.classList.add("score-pop");

      g4BallBtn.classList.add("caught-pop");
      const ballCenterX = g4BallBtn.offsetLeft + g4BallBtn.offsetWidth * 0.5;
      const ballCenterY = g4BallBtn.offsetTop + g4BallBtn.offsetHeight * 0.35;
      spawnCatchFloat(ballCenterX, ballCenterY, g4Steals);

      const rect = g4BallBtn.getBoundingClientRect();
      triggerBurstSafe(
        e.clientX || rect.left + rect.width * 0.5,
        e.clientY || rect.top + rect.height * 0.5,
        28
      );

      if (g4Steals >= 5) {
        g4StatusEl.textContent = "🏀 Fast break sempurna! Refleks kamu kenceng banget, Sayang!";
        playFestiveFireworkSound();
        g4CatchTimeout = setTimeout(() => {
          g4BallBtn.classList.remove("caught-pop");
          g4BallBtn.classList.add("hidden");
          g4StartBtn.classList.remove("hidden");
          g4StartBtn.textContent = "↻ Main Lagi";
          g4Catching = false;
        }, 260);
      } else {
        g4StatusEl.textContent = `🏀 Tertangkap! (${g4Steals}/5) — Ayo kejar bola berikutnya!`;
        g4CatchTimeout = setTimeout(() => {
          g4BallBtn.classList.remove("caught-pop");
          moveReflexBall();
          g4Catching = false;
          g4MoveTimer = setInterval(moveReflexBall, G4_DWELL_MS);
        }, 220);
      }
    });
  }

  // === GAME #05: LOCKER SURPRISE AFEKSI + SUARA KEMBANG API & CONFETTI ===
  const affectionLockers = [
    { code: "LOCKER #01", title: "🤗 Pelukan", desc: "Bonus pelukan hangat penuh sayang buat nenangin kamu." },
    { code: "LOCKER #02", title: "😘 Ciuman Pipi", desc: "Bonus ciuman pipi manis spesial ulang tahun ke-21." },
    { code: "LOCKER #03", title: "🤍 Usapan Dahi", desc: "Bonus usapan lembut di dahi biar pikiranmu adem." },
    { code: "LOCKER #04", title: "💋 Cium Tangan", desc: "Bonus cium tangan penuh rasa sayang dari aku." },
    { code: "LOCKER #05", title: "🤝 Genggaman Tangan", desc: "Bonus genggaman tangan erat—selalu jalan bareng kamu." }
  ];

  const lockerGrid = document.getElementById("lockerGrid");
  const lockerStatusNote = document.getElementById("lockerStatusNote");
  const g5CountEl = document.getElementById("g5Count");
  const openedLockers = new Set();

  if (lockerGrid) {
    affectionLockers.forEach((item, idx) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "locker-tile";
      tile.innerHTML = `
        <span class="locker-code">${item.code}</span>
        <span class="locker-title">🔒 Buka Loker</span>
        <span class="locker-desc">Tap buat denger kembang api &amp; buka kejutannya!</span>
      `;

      tile.addEventListener("click", (e) => {
        playFestiveFireworkSound();
        triggerBurstSafe(e.clientX || window.innerWidth * 0.5, e.clientY || window.innerHeight * 0.4, 75);
        if (!tile.classList.contains("opened")) {
          tile.classList.add("opened");
          tile.innerHTML = `
            <span class="locker-code">${item.code} • UNLOCKED</span>
            <span class="locker-title">${item.title}</span>
            <span class="locker-desc">${item.desc}</span>
          `;
        }
        openedLockers.add(idx);
        if (g5CountEl) g5CountEl.textContent = `${openedLockers.size} / ${affectionLockers.length} Terbuka`;
        lockerStatusNote.textContent = `Terbuka ${openedLockers.size}/${affectionLockers.length} loker — kembang api & confetti meriah buat Joaz!`;
      });

      lockerGrid.appendChild(tile);
    });
  }

  // === GAME #06: HOLD THE SHOT / HYPE OVERCHARGE ===
  const g6HoldBtn = document.getElementById("g6HoldBtn");
  const g6ResetBtn = document.getElementById("g6ResetBtn");
  const g6Fill = document.getElementById("g6Fill");
  const g6ChargeLabel = document.getElementById("g6ChargeLabel");
  const g6Status = document.getElementById("g6Status");

  let g6Charge = 0;
  let g6Holding = false;
  let g6Done = false;
  let g6Raf = null;
  let g6LastTime = 0;

  function stepHoldShot(now) {
    if (!g6Holding || g6Done) return;
    const dt = Math.min((now - g6LastTime) / 30, 2.5);
    g6LastTime = now;
    g6Charge = Math.min(100, g6Charge + 2.4 * dt);
    g6Fill.style.width = `${g6Charge}%`;
    g6ChargeLabel.textContent = `Charge: ${Math.floor(g6Charge)}%`;
    if (g6Charge >= 100) {
      finishHoldShot();
    } else {
      g6Raf = requestAnimationFrame(stepHoldShot);
    }
  }

  function finishHoldShot() {
    if (!g6Holding || g6Done) return;
    g6Holding = false;
    cancelAnimationFrame(g6Raf);

    if (g6Charge >= 75 && g6Charge <= 95) {
      g6Done = true;
      g6Status.textContent = "🔥 PEAK SHOT UNLOCKED! Hype Level 21 meledak tepat sasaran!";
      playFestiveFireworkSound();
      triggerBurstSafe(window.innerWidth * 0.5, window.innerHeight * 0.4, 90);
    } else if (g6Charge > 95) {
      g6Status.textContent = "Overheat dikit! Lepas pas bar di zona hijau (75%–95%) ya!";
    } else {
      g6Status.textContent = "Belum nyampe zona peak (75%–95%)! Tahan lagi dikit!";
    }
  }

  if (g6HoldBtn) {
    g6HoldBtn.addEventListener("pointerdown", (e) => {
      if (e && e.cancelable) e.preventDefault();
      if (g6Done || g6Holding) return;
      g6Holding = true;
      g6Status.textContent = "Terus tahan... tunggu masuk zona hijau (75%–95%)!";
      g6LastTime = performance.now();
      cancelAnimationFrame(g6Raf);
      g6Raf = requestAnimationFrame(stepHoldShot);
    });

    window.addEventListener("pointerup", finishHoldShot);
    window.addEventListener("pointercancel", finishHoldShot);
  }

  if (g6ResetBtn) {
    g6ResetBtn.addEventListener("click", () => {
      cancelAnimationFrame(g6Raf);
      g6Holding = false;
      g6Done = false;
      g6Charge = 0;
      g6Fill.style.width = "0%";
      g6ChargeLabel.textContent = "Charge: 0%";
      g6Status.textContent = "Tekan dan tahan tombolnya sekarang!";
    });
  }

  // === SPECIAL BIRTHDAY VIDEO PLAYER & CODEC FALLBACK ===
  const specialVideo = document.getElementById("specialBirthdayVideo");
  const videoStage = document.getElementById("videoStage");
  const videoPlayPauseBtn = document.getElementById("videoPlayPauseBtn");
  const videoMuteBtn = document.getElementById("videoMuteBtn");
  const videoStatusBadge = document.getElementById("videoStatusBadge");
  const videoFallbackNotice = document.getElementById("videoFallbackNotice");
  const videoFallbackReason = document.getElementById("videoFallbackReason");
  const videoRetryBtn = document.getElementById("videoRetryBtn");

  if (specialVideo) {
    const showVideoFallback = (reasonText) => {
      if (videoFallbackReason && reasonText) {
        videoFallbackReason.textContent = reasonText;
      }
      if (videoFallbackNotice) videoFallbackNotice.classList.remove("hidden");
      if (videoStatusBadge) {
        videoStatusBadge.textContent = "Format tidak didukung";
        videoStatusBadge.classList.add("is-error");
      }
      if (videoPlayPauseBtn) videoPlayPauseBtn.textContent = "▶ Putar Video";
    };

    const hideVideoFallback = () => {
      if (videoFallbackNotice) videoFallbackNotice.classList.add("hidden");
      if (videoStatusBadge) videoStatusBadge.classList.remove("is-error");
    };

    const syncVideoControls = () => {
      if (videoPlayPauseBtn) {
        if (specialVideo.ended) {
          videoPlayPauseBtn.textContent = "↻ Putar Ulang";
        } else if (specialVideo.paused) {
          videoPlayPauseBtn.textContent = "▶ Putar Video";
        } else {
          videoPlayPauseBtn.textContent = "⏸ Jeda Video";
        }
      }
      if (videoMuteBtn) {
        const muted = specialVideo.muted || specialVideo.volume === 0;
        videoMuteBtn.textContent = muted ? "🔇 Suara Mati (Mute)" : "🔊 Suara Nyala";
        videoMuteBtn.setAttribute("aria-pressed", String(muted));
      }
    };

    const handleVideoMediaError = () => {
      const code = specialVideo.error ? specialVideo.error.code : 4;
      const reasonMap = {
        1: "Pemutaran video dibatalkan sebelum selesai dimuat.",
        2: "Terjadi kendala jaringan saat memuat file assets/special-joaz.mp4.",
        3: "File video assets/special-joaz.mp4 gagal di-decode (kemungkinan codec tidak kompatibel di browser ini).",
        4: "Browser ini belum mendukung format/codec video assets/special-joaz.mp4 (misalnya HEVC/H.265 QuickTime) atau file belum tersedia."
      };
      showVideoFallback(reasonMap[code] || reasonMap[4]);
    };

    if (videoPlayPauseBtn) {
      videoPlayPauseBtn.addEventListener("click", async () => {
        if (specialVideo.paused || specialVideo.ended) {
          try {
            await specialVideo.play();
            hideVideoFallback();
            if (videoStatusBadge) videoStatusBadge.textContent = "Sedang diputar";
          } catch (err) {
            if (err && err.name === "NotSupportedError") {
              handleVideoMediaError();
            } else if (videoStatusBadge) {
              videoStatusBadge.textContent = "Klik play di video untuk mulai";
            }
          }
        } else {
          specialVideo.pause();
        }
        syncVideoControls();
      });
    }

    if (videoMuteBtn) {
      videoMuteBtn.addEventListener("click", () => {
        specialVideo.muted = !specialVideo.muted;
        if (!specialVideo.muted && specialVideo.volume === 0) {
          specialVideo.volume = 1;
        }
        syncVideoControls();
      });
    }

    if (videoRetryBtn) {
      videoRetryBtn.addEventListener("click", () => {
        hideVideoFallback();
        if (videoStatusBadge) videoStatusBadge.textContent = "Memuat ulang...";
        specialVideo.load();
      });
    }

    specialVideo.addEventListener("loadedmetadata", () => {
      if (specialVideo.videoWidth === 0 || specialVideo.videoHeight === 0) {
        showVideoFallback(
          "Track video tidak dapat dirender oleh browser ini (umumnya karena codec HEVC/H.265 di dalam MP4 QuickTime belum didukung)."
        );
        return;
      }
      hideVideoFallback();
      if (videoStage) {
        videoStage.classList.toggle("is-portrait", specialVideo.videoHeight > specialVideo.videoWidth);
      }
      if (videoStatusBadge) videoStatusBadge.textContent = "Siap diputar";
      syncVideoControls();
    });

    specialVideo.addEventListener("play", () => {
      if (videoStatusBadge && !videoStatusBadge.classList.contains("is-error")) {
        videoStatusBadge.textContent = "Sedang diputar";
      }
      syncVideoControls();
    });

    specialVideo.addEventListener("pause", () => {
      if (videoStatusBadge && !videoStatusBadge.classList.contains("is-error") && !specialVideo.ended) {
        videoStatusBadge.textContent = "Dijeda";
      }
      syncVideoControls();
    });

    specialVideo.addEventListener("ended", () => {
      if (videoStatusBadge && !videoStatusBadge.classList.contains("is-error")) {
        videoStatusBadge.textContent = "Selesai diputar";
      }
      syncVideoControls();
    });

    specialVideo.addEventListener("volumechange", syncVideoControls);
    specialVideo.addEventListener("error", handleVideoMediaError);

    const sourceEl = specialVideo.querySelector("source");
    if (sourceEl) {
      sourceEl.addEventListener("error", handleVideoMediaError);
    }

    syncVideoControls();
  }

  // === CELEBRATION STICKY NAV ACTIVE SECTION HIGHLIGHT ===
  const celebNavLinks = Array.from(document.querySelectorAll(".celeb-nav-link"));
  const celebSections = Array.from(document.querySelectorAll("#celebrationSuite > section[id]"));
  if (celebNavLinks.length && celebSections.length && "IntersectionObserver" in window) {
    const setActiveNav = (id) => {
      celebNavLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
      });
    };

    const navObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveNav(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35] }
    );

    celebSections.forEach((sec) => navObserver.observe(sec));
  }
})();

// === MINI LOOP CLIP SOUND TOGGLE ===
(() => {
  const loopVid = document.getElementById("birthdayLoopVideo");
  const soundBtn = document.getElementById("toggleLoopSoundBtn");
  if (!loopVid || !soundBtn) return;

  loopVid.play().catch(() => {});

  soundBtn.addEventListener("click", () => {
    loopVid.muted = !loopVid.muted;
    soundBtn.textContent = loopVid.muted ? "🔇 Nyalakan Suara Klip" : "🔊 Matikan Suara Klip";
    if (!loopVid.muted) {
      loopVid.play().catch(() => {});
    }
  });
})();